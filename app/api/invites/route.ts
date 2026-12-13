import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { Resend } from "resend";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";
import { Invite } from "@/lib/db/models/Invite";
import { createClient } from "@/lib/supabase/server";
import { escapeHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

// GET /api/invites?planId=xxx — list pending invites and collaborators with access
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const planId = req.nextUrl.searchParams.get("planId");
    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return NextResponse.json({ error: "Valid planId is required" }, { status: 400 });
    }

    await connectDB();
    const plan = await Plan.findById(planId).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    const isOwner = plan.userId === user.id;
    const isShared = plan.sharedWith?.includes(user.id);
    if (!isOwner && !isShared) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const origin = req.nextUrl.origin;

    const pendingDocs = await Invite.find({ planId, status: "pending" })
      .sort({ createdAt: -1 })
      .lean();

    const acceptedDocs = await Invite.find({ planId, status: "accepted" })
      .sort({ acceptedAt: -1, updatedAt: -1 })
      .lean();

    const sharedAccessMap = new Map<
      string,
      { userId: string; email?: string; name?: string; joinedAt?: Date }
    >();

    for (const item of plan.sharedAccess ?? []) {
      sharedAccessMap.set(item.userId, item);
    }

    for (const acc of acceptedDocs) {
      if (acc.acceptedBy && !sharedAccessMap.has(acc.acceptedBy)) {
        sharedAccessMap.set(acc.acceptedBy, {
          userId: acc.acceptedBy,
          email: acc.email,
          joinedAt: acc.acceptedAt ?? acc.updatedAt,
        });
      }
    }

    for (const uid of plan.sharedWith ?? []) {
      if (!sharedAccessMap.has(uid)) {
        sharedAccessMap.set(uid, { userId: uid });
      }
    }

    return NextResponse.json({
      isOwner,
      pendingInvites: pendingDocs.map((inv: any) => ({
        _id: inv._id.toString(),
        email: inv.email,
        token: inv.token,
        inviteLink: `${origin}/dashboard/join?token=${inv.token}`,
        createdAt: inv.createdAt,
      })),
      accessRecords: Array.from(sharedAccessMap.values()),
    });
  } catch (error) {
    console.error("[GET /api/invites]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/invites — create an invite token & send email if Resend is configured
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const planId = body?.planId as string;
    const rawEmail = (body?.email as string | undefined)?.trim().toLowerCase();

    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return NextResponse.json({ error: "Valid planId is required" }, { status: 400 });
    }
    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json({ error: "Valid email address is required" }, { status: 400 });
    }
    if (user.email && user.email.toLowerCase() === rawEmail) {
      return NextResponse.json(
        { error: "You cannot invite yourself to join this plan" },
        { status: 400 }
      );
    }

    await connectDB();
    const plan = await Plan.findById(planId);
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    if (plan.userId !== user.id) {
      return NextResponse.json(
        { error: "Only the plan owner can invite collaborators" },
        { status: 403 }
      );
    }

    const alreadyCollaborator = (plan.sharedAccess ?? []).some(
      (entry: any) => entry.email?.toLowerCase() === rawEmail
    );
    if (alreadyCollaborator) {
      return NextResponse.json(
        { error: "This user already has access to this plan" },
        { status: 409 }
      );
    }

    const existingPending = await Invite.findOne({
      planId,
      email: rawEmail,
      status: "pending",
    });

    const origin = req.nextUrl.origin;
    let invite = existingPending;

    if (!invite) {
      const token = crypto.randomBytes(24).toString("hex");
      invite = await Invite.create({
        planId,
        email: rawEmail,
        token,
        invitedBy: user.id,
        invitedByEmail: user.email,
        status: "pending",
      });
    }

    const inviteLink = `${origin}/dashboard/join?token=${invite.token}`;
    let emailSent = false;
    let emailError: string | null = null;

    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const fromAddress =
          process.env.RESEND_FROM_EMAIL || "Travel Planner AI <onboarding@resend.dev>";

        const safeInviter = escapeHtml(user.email || "A fellow traveler");
        const safePlaceName = escapeHtml(plan.nameoftheplace);
        const safeInviteLink = escapeHtml(inviteLink);

        const { error: resendErr } = await resend.emails.send({
          from: fromAddress,
          to: rawEmail,
          subject: `You're invited to collaborate on "${plan.nameoftheplace}"`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e7e3d9; border-radius: 10px; background: #faf8f5; color: #292d29;">
              <h2 style="color: #294b3b; margin-top: 0;">You've been invited to collaborate!</h2>
              <p style="font-size: 14px; line-height: 1.6;">
                <strong>${safeInviter}</strong> invited you to collaborate on the travel plan
                <strong>${safePlaceName}</strong>.
              </p>
              <p style="margin: 24px 0;">
                <a href="${safeInviteLink}" style="display: inline-block; padding: 12px 22px; background: #294b3b; color: #f7f5ef; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 13px;">
                  Join Travel Plan
                </a>
              </p>
              <p style="font-size: 12px; color: #666a64; word-break: break-all;">
                Or copy this link into your browser:<br />${safeInviteLink}
              </p>
            </div>
          `,
        });

        if (resendErr) {
          emailError = resendErr.message || "Email delivery skipped by provider";
        } else {
          emailSent = true;
        }
      } catch (e: any) {
        emailError = e?.message || "Email delivery failed";
      }
    } else {
      emailError = "Email service key not configured";
    }

    return NextResponse.json(
      {
        invite: {
          _id: invite._id.toString(),
          email: invite.email,
          token: invite.token,
          inviteLink,
          createdAt: invite.createdAt,
        },
        inviteLink,
        emailSent,
        emailError,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/invites]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/invites?inviteId=xxx OR ?planId=xxx&userId=xxx
export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const inviteId = req.nextUrl.searchParams.get("inviteId");
    const planId = req.nextUrl.searchParams.get("planId");
    const targetUserId = req.nextUrl.searchParams.get("userId");

    await connectDB();

    if (inviteId) {
      if (!mongoose.Types.ObjectId.isValid(inviteId)) {
        return NextResponse.json({ error: "Invalid inviteId" }, { status: 400 });
      }
      const invite = await Invite.findById(inviteId);
      if (!invite) return NextResponse.json({ error: "Invite not found" }, { status: 404 });

      const plan = await Plan.findById(invite.planId);
      if (!plan || plan.userId !== user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      await Invite.findByIdAndDelete(inviteId);
      return NextResponse.json({ success: true });
    }

    if (planId && targetUserId) {
      if (!mongoose.Types.ObjectId.isValid(planId)) {
        return NextResponse.json({ error: "Invalid planId" }, { status: 400 });
      }
      const plan = await Plan.findById(planId);
      if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

      if (plan.userId !== user.id && targetUserId !== user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      await Plan.findByIdAndUpdate(planId, {
        $pull: {
          sharedWith: targetUserId,
          sharedAccess: { userId: targetUserId },
        },
      });
      await Invite.deleteMany({ planId, acceptedBy: targetUserId });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "inviteId or planId+userId required" }, { status: 400 });
  } catch (error) {
    console.error("[DELETE /api/invites]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
