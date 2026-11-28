"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const { resetPasswordForEmail, openAuthModal } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    const { error: resetError } = await resetPasswordForEmail(email);
    setLoading(false);

    if (resetError) {
      setError(resetError);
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
            Forgot Password
          </h1>
          <p className="text-xs text-muted-foreground font-sans mt-2">
            Enter your email and we will send you secure instructions to reset your password.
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
                Check Your Inbox
              </h2>
              <p className="text-xs text-muted-foreground font-sans max-w-xs mx-auto">
                We sent a password reset link to <strong className="text-foreground">{email}</strong>. Please check your inbox and spam folder.
              </p>
            </div>
            <div className="pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsSuccess(false);
                  setEmail("");
                }}
                className="w-full text-xs uppercase tracking-wider font-semibold border-sand hover:bg-sand/30"
              >
                Send Another Link
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label
                htmlFor="forgot-email"
                className="text-xs uppercase tracking-wider font-semibold"
              >
                Account Email
              </Label>
              <div className="relative">
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                  autoFocus
                  className="border-sand dark:border-border rounded-md text-sm pl-9"
                />
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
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
                  Sending Reset Link...
                </>
              ) : (
                "Send Password Reset Link"
              )}
            </Button>
          </form>
        )}

        <div className="flex justify-center pt-6 mt-6 border-t border-sand dark:border-border">
          <button
            type="button"
            onClick={() => openAuthModal("signin")}
            className="inline-flex items-center gap-1.5 text-xs text-forest dark:text-ivory hover:underline font-medium uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-terracotta" />
            Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
