import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendAccountVerificationEmail } from "@/lib/auth/verification";

// POST /api/auth/send-verification — resends verification email for a newly created unverified user
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const rawNext = typeof body?.next === "string" ? body.next : "/dashboard";

    const result = await sendAccountVerificationEmail({
      email: user.email,
      origin: req.nextUrl.origin,
      nextPath: rawNext,
    });

    return NextResponse.json({
      sent: result.sent,
      sandboxRestricted: Boolean(result.sandboxRestricted),
      googleConfirmed: Boolean(
        user.email_confirmed_at && user.app_metadata?.provider === "google"
      ),
      message: result.message,
    });
  } catch (error: any) {
    console.error("[POST /api/auth/send-verification]", error);
    return NextResponse.json(
      { error: error?.message || "Failed to send verification email." },
      { status: 500 }
    );
  }
}
