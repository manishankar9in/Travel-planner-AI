import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sendAccountVerificationEmail } from "@/lib/auth/verification";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/dashboard";
  }
  return rawNext;
}

// GET /auth/callback — handles Supabase OAuth, signup confirmation, OTP & recovery callbacks
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const verifyFlag = searchParams.get("verify") === "1";
  const next = getSafeNextPath(searchParams.get("next"));

  const supabase = await createClient();
  let authSucceeded = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) authSucceeded = true;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) authSucceeded = true;
  }

  if (authSucceeded) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Mark explicit email verification when arriving from a verification link
    if (
      user &&
      (verifyFlag || type === "signup" || type === "email" || type === "magiclink")
    ) {
      await supabase.auth.updateUser({
        data: { account_verified: true },
      });
      return NextResponse.redirect(
        `${origin}/auth/verify-email?verified=true&next=${encodeURIComponent(next)}`
      );
    }

    // Automatically send a verification link ONLY when a brand-new user signs in with Google
    if (
      user &&
      user.email &&
      user.app_metadata?.provider === "google" &&
      !user.user_metadata?.account_verified
    ) {
      const createdAtMs = user.created_at ? new Date(user.created_at).getTime() : 0;
      const isNewUser = createdAtMs > 0 && Date.now() - createdAtMs < 1000 * 60 * 5;
      if (isNewUser) {
        const result = await sendAccountVerificationEmail({
          email: user.email,
          origin,
          nextPath: next,
        });
        const statusParam = result.sent ? "sent=1" : "sandbox=1";
        return NextResponse.redirect(
          `${origin}/auth/verify-email?provider=google&${statusParam}&next=${encodeURIComponent(
            next
          )}`
        );
      }
    }

    return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
