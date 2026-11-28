import {
  internalMutation,
  internalQuery,
  mutation,
  MutationCtx,
  query,
  QueryCtx,
} from "./_generated/server";

import { ConvexError, v } from "convex/values";
import { Doc } from "./_generated/dataModel";

/** Get user by Clerk use id (AKA "subject" on auth)  */
export const getUser = internalQuery({
  args: { subject: v.string() },
  async handler(ctx, args) {
    return await userQuery(ctx, args.subject);
  },
});

/** Create a new Clerk user or update existing Clerk user data. */
export const createUser = internalMutation({
  args: {
    userId: v.string(),
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
  },
  async handler(ctx, { userId, email, firstName, lastName }) {
    const userRecord = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (userRecord === null) {
      await ctx.db.insert("users", {
        userId,
        email,
        firstName,
        lastName,
      });
    } else {
      await ctx.db.patch(userRecord._id, {
        userId,
        firstName: firstName ?? userRecord.firstName,
        lastName: lastName ?? userRecord.lastName,
      });
    }
  },
});

export const reduceUserCreditsByOne = mutation({
  async handler(ctx) {
    // No-op: Payments and credit limits are removed for free travel planning
    return true;
  },
});

export const ensureCurrentUser = mutation({
  async handler(ctx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    let userRecord = await userQuery(ctx, identity.subject);
    if (!userRecord && identity.email) {
      userRecord = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", identity.email!))
        .unique();
    }

    if (!userRecord) {
      const id = await ctx.db.insert("users", {
        userId: identity.subject,
        email: identity.email ?? "",
        firstName:
          identity.givenName ??
          (identity.name ? identity.name.split(" ")[0] : ""),
        lastName:
          identity.familyName ??
          (identity.name ? identity.name.split(" ").slice(1).join(" ") : ""),
      });
      return await ctx.db.get(id);
    } else if (userRecord.userId !== identity.subject) {
      await ctx.db.patch(userRecord._id, { userId: identity.subject });
      return await ctx.db.get(userRecord._id);
    }
    return userRecord;
  },
});

export const updateDisplayNameFromClerk = mutation({
  args: { firstName: v.string(), lastName: v.string(), userId: v.string() },
  async handler(ctx, { firstName, lastName, userId }) {
    if (!userId || !firstName)
      console.log(
        `Not able to update display name from clerk as either firstname of userid is empty`
      );
    const userRecord = await userQuery(ctx, userId);

    if (!userRecord)
      throw new ConvexError("No User found to update display name");
    console.log({ firstName, lastName });
    await ctx.db.patch(userRecord?._id, { firstName, lastName });
  },
});

export const updateDisplayName = mutation({
  args: { firstName: v.string(), lastName: v.string() },
  async handler(ctx, { firstName, lastName }) {
    if (!firstName) throw new ConvexError("First Name is mandatory!");

    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError("Not Authorized to update display name");
    }

    let userRecord = await userQuery(ctx, identity.subject);

    if (!userRecord) {
      // Auto-create user record if not present
      await ctx.db.insert("users", {
        userId: identity.subject,
        email: identity.email ?? "",
        firstName,
        lastName,
      });
      return;
    }
    console.log({ firstName, lastName });
    await ctx.db.patch(userRecord._id, { firstName, lastName });
  },
});

// Helpers

export async function userQuery(ctx: QueryCtx, clerkUserId: string) {
  return await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("userId", clerkUserId))
    .unique();
}

/** The current user, containing user preferences and Clerk user info. */
export const currentUser = query((ctx: QueryCtx) => getCurrentUser(ctx));

async function getCurrentUser(ctx: QueryCtx): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) {
    return null;
  }
  const user = await userQuery(ctx, identity.subject);
  if (user) {
    return user;
  }
  // Return synthetic user from identity if not yet created in DB
  return {
    _id: "synthetic" as any,
    _creationTime: Date.now(),
    userId: identity.subject,
    email: identity.email ?? "",
    firstName:
      identity.givenName ??
      (identity.name ? identity.name.split(" ")[0] : undefined),
    lastName:
      identity.familyName ??
      (identity.name ? identity.name.split(" ").slice(1).join(" ") : undefined),
  };
}
