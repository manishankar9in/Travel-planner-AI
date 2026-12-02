"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Loader2,
  MailCheck,
  Send,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifiedParam = searchParams.get("verified") === "true";
  const sentParam = searchParams.get("sent") === "1";
  const sandboxParam = searchParams.get("sandbox") === "1";
  const provider = searchParams.get("provider");
  const nextPath = searchParams.get("next") || "/dashboard";
  const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";

  const {
    user,
    isLoading,
    sendEmailVerificationLink,
    confirmGoogleAccountVerification,
    openAuthModal,
  } = useAuth();

  const [sending, setSending] = useState(false);
  const [confirmingGoogle, setConfirmingGoogle] = useState(false);
  const [cooldown, setCooldown] = useState(sentParam ? 60 : 0);
  const [sentMessage, setSentMessage] = useState<string | null>(
    sentParam
      ? "We automatically sent a verification link to your email address. Please check your inbox and click the link to verify your account."
      : null
  );
  const [canConfirmGoogleDirectly, setCanConfirmGoogleDirectly] = useState(sandboxParam);
  const [verifiedLocally, setVerifiedLocally] = useState(false);
  const [error, setError] = useState<string | null>(
    sandboxParam
      ? "Email delivery is in sandbox mode for this recipient. Since Google already confirmed your email, you can confirm verification directly below."
      : null
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const isAccountVerified =
    verifiedLocally ||
    verifiedParam ||
    Boolean(user?.user_metadata?.account_verified) ||
    (Boolean(user?.email_confirmed_at) && user?.app_metadata?.provider !== "google");

  // Only allow this page for newly arriving verification callbacks or unverified new Google sign-ins
  useEffect(() => {
    if (isLoading) return;
    if (user && isAccountVerified && !verifiedParam && !verifiedLocally) {
      router.replace(safeNext);
    }
  }, [isLoading, user, isAccountVerified, verifiedParam, verifiedLocally, router, safeNext]);

  const handleResend = async () => {
    if (!user?.email || cooldown > 0) return;
    setSending(true);
    setError(null);
    setSentMessage(null);

    const result = await sendEmailVerificationLink(user.email, safeNext);
    setSending(false);

    if (result.sent) {
      setSentMessage(
        `Verification link sent to ${user.email}. Please check your inbox and spam folder.`
      );
      setCooldown(60);
    } else if (result.sandboxRestricted && result.googleConfirmed) {
      setCanConfirmGoogleDirectly(true);
      setError(
        result.error ||
          "Email delivery is restricted in Resend test mode. Confirm your Google-verified email below."
      );
    } else {
      setError(result.error || "Could not send verification email.");
    }
  };

  const handleConfirmGoogle = async () => {
    setConfirmingGoogle(true);
    setError(null);
    const { error: confirmErr } = await confirmGoogleAccountVerification();
    setConfirmingGoogle(false);
    if (confirmErr) {
      setError(confirmErr);
    } else {
      setVerifiedLocally(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[80vh] w-full flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-forest" />
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] w-full flex items-center justify-center px-4 py-14 bg-background">
      <div className="w-full max-w-md p-8 rounded-2xl border border-sand dark:border-border bg-card shadow-lg text-center space-y-6">
        {isAccountVerified ? (
          <>
            <div className="w-16 h-16 rounded-full bg-forest/10 dark:bg-emerald-950/40 text-forest dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h1 className="font-serif text-3xl text-forest dark:text-ivory font-normal">
                Account Verified
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {user?.email
                  ? `Your email (${user.email}) is verified and your account is ready.`
                  : "Your email has been verified. You can now access your travel plans."}
              </p>
            </div>
            <Button
              onClick={() => router.push(safeNext)}
              className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 h-11 rounded-lg shadow-sm flex items-center justify-center gap-2"
            >
              <span>Continue to Dashboard</span>
              <ArrowRight className="w-4 h-4 text-terracotta" />
            </Button>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center mx-auto">
              <MailCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand/60 dark:bg-muted text-forest dark:text-terracotta text-[11px] font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                {provider === "google" ? "Welcome — Verify New Account" : "Email Verification"}
              </span>
              <h1 className="font-serif text-3xl text-forest dark:text-ivory font-normal">
                Verify Your Email
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {user?.email
                  ? `We sent a verification link to ${user.email} to confirm your new account.`
                  : "Sign in or create a new account to verify your email address."}
              </p>
            </div>

            {error && (
              <div className="p-3 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-200 dark:border-amber-900/50 text-left">
                {error}
              </div>
            )}

            {sentMessage && (
              <div className="p-3 text-xs font-medium text-forest dark:text-emerald-400 bg-forest/10 dark:bg-emerald-950/40 rounded-lg border border-forest/20 dark:border-emerald-900/50 text-left">
                {sentMessage}
              </div>
            )}

            <div className="space-y-3 pt-1">
              {user ? (
                <>
                  {canConfirmGoogleDirectly && (
                    <Button
                      type="button"
                      disabled={confirmingGoogle}
                      onClick={handleConfirmGoogle}
                      className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold h-11 rounded-lg shadow-sm"
                    >
                      {confirmingGoogle ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 mr-2 text-terracotta" />
                      )}
                      Confirm Google-Verified Email
                    </Button>
                  )}

                  <Button
                    type="button"
                    disabled={sending || cooldown > 0}
                    onClick={handleResend}
                    variant={canConfirmGoogleDirectly ? "outline" : "default"}
                    className={
                      canConfirmGoogleDirectly
                        ? "w-full text-xs uppercase tracking-wider font-semibold h-10 border-sand dark:border-border"
                        : "w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold h-11 rounded-lg shadow-sm flex items-center justify-center gap-2"
                    }
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 text-terracotta" />
                    )}
                    <span>
                      {cooldown > 0
                        ? `Resend available in ${cooldown}s`
                        : "Resend Verification Email"}
                    </span>
                  </Button>

                  <Button
                    asChild
                    variant="ghost"
                    className="w-full text-xs uppercase tracking-wider font-semibold h-10"
                  >
                    <Link href={safeNext}>Continue to Dashboard</Link>
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold h-11 rounded-lg"
                >
                  Sign In
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] w-full flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-forest" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
