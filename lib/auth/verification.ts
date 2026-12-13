import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { Resend } from "resend";
import { escapeHtml } from "@/lib/utils";

export interface SendVerificationResult {
  sent: boolean;
  sandboxRestricted?: boolean;
  message?: string;
}

/**
 * Generates a Supabase verification link via Admin API and sends it with Resend.
 */
export async function sendAccountVerificationEmail({
  email,
  origin,
  nextPath = "/dashboard",
}: {
  email: string;
  origin: string;
  nextPath?: string;
}): Promise<SendVerificationResult> {
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return {
      sent: false,
      sandboxRestricted: true,
      message: "Server authentication configuration is incomplete.",
    };
  }

  const supabaseAdmin = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: linkData, error: linkError } =
    await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: {
        redirectTo: `${origin}/auth/callback?verify=1&next=${encodeURIComponent(safeNext)}`,
      },
    });

  if (linkError || !linkData?.properties?.hashed_token) {
    return {
      sent: false,
      message: linkError?.message || "Failed to generate verification link.",
    };
  }

  const verifyUrl = `${origin}/auth/callback?token_hash=${encodeURIComponent(
    linkData.properties.hashed_token
  )}&type=magiclink&verify=1&next=${encodeURIComponent(safeNext)}`;

  if (!process.env.RESEND_API_KEY) {
    return {
      sent: false,
      sandboxRestricted: true,
      message: "Email service is not configured.",
    };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "Travel Planner AI <onboarding@resend.dev>";

  const safeEmail = escapeHtml(email);
  const safeVerifyUrl = escapeHtml(verifyUrl);

  const { error: resendErr } = await resend.emails.send({
    from: fromAddress,
    to: email,
    subject: "Verify your Travel Planner AI email address",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e7e3d9; border-radius: 10px; background: #faf8f5; color: #292d29;">
        <h2 style="color: #294b3b; margin-top: 0;">Verify Your Email Address</h2>
        <p style="font-size: 14px; line-height: 1.6;">
          Welcome to Travel Planner AI! Click the button below to verify <strong>${safeEmail}</strong> and activate your account.
        </p>
        <p style="margin: 24px 0;">
          <a href="${safeVerifyUrl}" style="display: inline-block; padding: 12px 22px; background: #294b3b; color: #f7f5ef; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 13px;">
            Verify My Account
          </a>
        </p>
        <p style="font-size: 12px; color: #666a64; word-break: break-all;">
          Or copy this verification link into your browser:<br />${safeVerifyUrl}
        </p>
      </div>
    `,
  });

  if (resendErr) {
    return {
      sent: false,
      sandboxRestricted: true,
      message: resendErr.message || "Email delivery is restricted in Resend test mode.",
    };
  }

  return { sent: true };
}
