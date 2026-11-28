"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock } from "lucide-react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { supabase, updatePassword } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Check if user has an active session or recovery session
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setHasSession(true);
      }
      setCheckingSession(false);
    };

    checkUser();

    // Also listen for password recovery events from hash fragment
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setHasSession(true);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await updatePassword(password);
    setLoading(false);

    if (updateError) {
      setError(updateError);
    } else {
      setIsSuccess(true);
    }
  };

  return (
    <div className="min-h-[85vh] w-full flex items-center justify-center px-4 py-16 bg-background">
      <div className="w-full max-w-md p-8 rounded-lg border border-sand dark:border-border/80 bg-card shadow-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-forest/10 dark:bg-forest/20 text-forest dark:text-ivory flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-6 h-6 text-terracotta" />
          </div>
          <h1 className="font-serif text-3xl text-forest dark:text-ivory font-normal tracking-tight">
            Create New Password
          </h1>
          <p className="text-xs text-muted-foreground font-sans mt-2">
            Choose a strong, memorable password to secure your travel account.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-400 rounded-md border border-red-200 dark:border-red-900/50">
            {error}
          </div>
        )}

        {isSuccess ? (
          <div className="text-center space-y-5 py-4">
            <div className="w-14 h-14 rounded-full bg-forest/10 dark:bg-emerald-950/40 text-forest dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-xl text-forest dark:text-ivory font-normal">
                Password Updated!
              </h2>
              <p className="text-xs text-muted-foreground font-sans max-w-xs mx-auto">
                Your new password is now active. You can continue planning your journeys.
              </p>
            </div>
            <Button
              onClick={() => router.push("/dashboard")}
              className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 rounded-md shadow-sm"
            >
              Go to Dashboard
            </Button>
          </div>
        ) : checkingSession ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-forest" />
            <p className="text-xs text-muted-foreground">Verifying security token...</p>
          </div>
        ) : !hasSession ? (
          <div className="text-center space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Your password reset link is invalid or has expired. Please request a new one.
            </p>
            <Link
              href="/auth/forgot-password"
              className="inline-block w-full text-center px-4 py-2.5 rounded-md bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold shadow-sm transition-all"
            >
              Request New Reset Link
            </Link>
            <div>
              <Link
                href="/"
                className="text-xs text-forest dark:text-terracotta hover:underline font-medium uppercase tracking-wider"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-password"
                className="text-xs uppercase tracking-wider font-semibold"
              >
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  autoFocus
                  className="border-sand dark:border-border rounded-md text-sm pl-9 pr-10"
                />
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="confirm-new-password"
                className="text-xs uppercase tracking-wider font-semibold"
              >
                Confirm New Password
              </Label>
              <div className="relative">
                <Input
                  id="confirm-new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="border-sand dark:border-border rounded-md text-sm pl-9"
                />
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 rounded-md shadow-sm transition-all"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating Password...
                </>
              ) : (
                "Save New Password"
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
