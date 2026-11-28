import { v } from "convex/values";
import { mutation, query, QueryCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { getIdentityOrThrow } from "./utils";
import { validatePlanAccess } from "./plan";
import { ConvexError } from "convex/values";

export const createExpense = mutation({
  args: {
    userId: v.string(),
    planId: v.string(),
    amount: v.number(),
    purpose: v.string(),
    category: v.union(
      v.literal("food"),
      v.literal("commute"),
      v.literal("shopping"),
      v.literal("gifts"),
      v.literal("accomodations"),
      v.literal("others")
    ),
    date: v.string(),
  },
  handler: async (ctx, { userId, amount, purpose, category, date, planId }) => {
    const identity = await getIdentityOrThrow(ctx);
    await validatePlanAccess(ctx, planId as Id<"plan">, identity.subject);

    console.log(`${identity.subject} Created Expense for ${userId} | ${planId}`);
    await ctx.db.insert("expenses", {
      planId,
      userId: userId || identity.subject,
      amount,
      purpose,
      category,
      date,
    });
  },
});

export const deleteExpense = mutation({
  args: {
    id: v.id("expenses"),
  },
  handler: async (ctx, { id }) => {
    const identity = await getIdentityOrThrow(ctx);
    const expense = await ctx.db.get(id);
    if (!expense) return;
    await validatePlanAccess(
      ctx,
      expense.planId as Id<"plan">,
      identity.subject
    );

    console.log(`${identity.subject} Deleted Expense for expense ID ${id}`);
    await ctx.db.delete(id);
  },
});

export const updateExpense = mutation({
  args: {
    id: v.id("expenses"),
    amount: v.number(),
    purpose: v.string(),
    category: v.union(
      v.literal("food"),
      v.literal("commute"),
      v.literal("shopping"),
      v.literal("gifts"),
      v.literal("accomodations"),
      v.literal("others")
    ),
    date: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, { id, amount, purpose, category, date, userId }) => {
    const identity = await getIdentityOrThrow(ctx);
    const expense = await ctx.db.get(id);
    if (!expense) throw new ConvexError("Expense not found");
    await validatePlanAccess(
      ctx,
      expense.planId as Id<"plan">,
      identity.subject
    );

    console.log(`${identity.subject} patched Expense for expense id ${id}`);
    await ctx.db.patch(id, { amount, purpose, category, date, userId });
  },
});

export const deleteMultipleExpenses = mutation({
  args: {
    ids: v.array(v.id("expenses")),
  },
  handler: async (ctx, { ids }) => {
    const identity = await getIdentityOrThrow(ctx);
    for (const id of ids) {
      const expense = await ctx.db.get(id);
      if (expense) {
        await validatePlanAccess(
          ctx,
          expense.planId as Id<"plan">,
          identity.subject
        );
        await ctx.db.delete(id);
      }
    }
  },
});

export const getExpenses = query({
  args: {
    planId: v.string(),
  },
  handler: async (ctx, { planId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    await validatePlanAccess(ctx, planId as Id<"plan">, identity.subject);

    const expenses = await ctx.db
      .query("expenses")
      .filter((q) => q.eq(q.field("planId"), planId))
      .order("desc")
      .take(100);

    return Promise.all(
      expenses.map(async (expense) => ({
        ...expense,
        whoSpent: await getName(ctx, expense.userId),
      }))
    );
  },
});

const getName = async (ctx: QueryCtx, userId: string) => {
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("userId", userId))
    .first();
  if (!user) return "Anonymous User";
  return user.firstName
    ? user.firstName + (user.lastName ? ` ${user.lastName}` : "")
    : user.email;
};
