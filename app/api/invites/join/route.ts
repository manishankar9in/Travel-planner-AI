import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Invite } from "@/lib/db/models/Invite";
import { Plan } from "@/lib/db/models/Plan";
import { createClient } from "@/lib/supabase/server";

// POST /api/invites/join — accept a plan collaboration invite token
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const token = (body?.token as string | undefined)?.trim();
    if (!token) {
      return NextResponse.json({ error: "Invite token is required" }, { status: 400 });
    }

    await connectDB();

    const invite = await Invite.findOne({ token });
    if (!invite) {
      return NextResponse.json(
        { error: "This invitation link is invalid or has been revoked." },
        { status: 404 }
      );
    }

    const plan = await Plan.findById(invite.planId);
    if (!plan) {
      return NextResponse.json({ error: "The invited travel plan no longer exists." }, { status: 404 });
    }

    if (plan.userId === user.id) {
      return NextResponse.json({
        planId: plan._id.toString(),
        planName: plan.nameoftheplace,
        alreadyOwner: true,
      });
    }

    if (invite.status === "accepted" && invite.acceptedBy && invite.acceptedBy !== user.id) {
      return NextResponse.json(
        { error: "This invitation link has already been used by another account." },
        { status: 409 }
      );
    }

    const userName =
      user.user_metadata?.full_name ||
      [user.user_metadata?.first_name, user.user_metadata?.last_name]
        .filter(Boolean)
        .join(" ") ||
      undefined;

    const alreadyShared = plan.sharedWith?.includes(user.id);
    if (!alreadyShared) {
      await Plan.findByIdAndUpdate(plan._id, {
        $addToSet: { sharedWith: user.id },
        $push: {
          sharedAccess: {
            userId: user.id,
            email: user.email || invite.email,
            name: userName,
            joinedAt: new Date(),
          },
        },
      });
    }

    if (invite.status !== "accepted") {
      invite.status = "accepted";
      invite.acceptedBy = user.id;
      invite.acceptedAt = new Date();
      await invite.save();
    }

    return NextResponse.json({
      planId: plan._id.toString(),
      planName: plan.nameoftheplace,
      joined: true,
    });
  } catch (error) {
    console.error("[POST /api/invites/join]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
