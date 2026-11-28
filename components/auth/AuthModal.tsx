"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, AuthTabType } from "@/contexts/AuthContext";
import { ArrowLeft, KeyRound, Loader2, Mail } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: AuthTabType;
}

export function AuthModal({ isOpen, onClose, defaultTab = "signin" }: AuthModalProps) {
  const router = useRouter();
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, resetPasswordForEmail } = useAuth();

  const [activeTab, setActiveTab] = useState<AuthTabType>(defaultTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab, isOpen]);

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccessMessage(null);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
      onClose();
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    const { error: signInError } = await signInWithEmail(email, password);
    setLoading(false);

    if (signInError) {
      setError(signInError);
    } else {
      onClose();
      resetForm();
      router.push("/dashboard");
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    const { error: signUpError } = await signUpWithEmail(email, password);
    setLoading(false);

    if (signUpError) {
      setError(signUpError);
    } else {
      setSuccessMessage(
        "Account created! Please check your email to confirm your account, or sign in now."
      );
      setActiveTab("signin");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email) {
      setError("Please enter your email address");
      return;
    }

    setLoading(true);
    const { error: resetError } = await resetPasswordForEmail(email);
    setLoading(false);

    if (resetError) {
      setError(resetError);
    } else {
      setSuccessMessage(
        "Password reset instructions have been sent to your email! Please check your inbox and spam folder."
      );
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || "Failed to sign in with Google");
      setGoogleLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[440px] p-6 rounded-lg bg-background border border-sand dark:border-border shadow-2xl">
        <DialogHeader className="text-center sm:text-center pb-2">
          <DialogTitle className="font-serif text-2xl md:text-3xl font-normal text-forest dark:text-ivory tracking-tight">
            {activeTab === "forgot" ? "Reset Password" : "Roam Boutique"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground font-sans mt-1">
            {activeTab === "forgot"
              ? "Enter your email address and we will send you a link to reset your password."
              : "Sign in to plan, customize, and save your curated travel itineraries."}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-400 rounded-md border border-red-200 dark:border-red-900/50">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="p-3 text-xs font-medium text-forest dark:text-emerald-400 bg-forest/10 dark:bg-emerald-950/40 rounded-md border border-forest/20 dark:border-emerald-900/50">
            {successMessage}
          </div>
        )}

        {activeTab === "forgot" ? (
          /* Forgot Password View */
          <form onSubmit={handleForgotPassword} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email" className="text-xs uppercase tracking-wider font-semibold">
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
                  Sending Link...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 mr-2 text-terracotta" />
                  Send Password Reset Link
                </>
              )}
            </Button>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setSuccessMessage(null);
                  setActiveTab("signin");
                }}
                className="inline-flex items-center gap-1.5 text-xs text-forest dark:text-ivory hover:underline font-medium uppercase tracking-wider"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-terracotta" />
                Back to Sign In
              </button>
            </div>
          </form>
        ) : (
          /* Sign In & Sign Up Views */
          <>
            {/* Google OAuth Button */}
            <Button
              type="button"
              variant="outline"
              className="w-full flex items-center justify-center gap-2 py-5 text-xs font-semibold uppercase tracking-wider border-sand dark:border-border rounded-md hover:bg-sand/30 dark:hover:bg-muted/60 transition-colors shadow-sm"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </Button>

            <div className="relative flex items-center my-2">
              <div className="flex-grow border-t border-sand dark:border-border" />
              <span className="flex-shrink mx-3 text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">
                Or with email
              </span>
              <div className="flex-grow border-t border-sand dark:border-border" />
            </div>

            <Tabs
              value={activeTab}
              onValueChange={(val) => {
                setError(null);
                setSuccessMessage(null);
                setActiveTab(val as any);
              }}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-4 bg-sand/30 dark:bg-muted p-1 rounded-md">
                <TabsTrigger
                  value="signin"
                  className="text-xs uppercase tracking-wider font-semibold rounded data-[state=active]:bg-background data-[state=active]:text-forest dark:data-[state=active]:text-ivory shadow-none"
                >
                  Sign In
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="text-xs uppercase tracking-wider font-semibold rounded data-[state=active]:bg-background data-[state=active]:text-forest dark:data-[state=active]:text-ivory shadow-none"
                >
                  Sign Up
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-email" className="text-xs uppercase tracking-wider font-semibold">
                      Email
                    </Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      required
                      className="border-sand dark:border-border rounded-md text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="signin-password" className="text-xs uppercase tracking-wider font-semibold">
                        Password
                      </Label>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setSuccessMessage(null);
                          setActiveTab("forgot");
                        }}
                        className="text-xs text-forest dark:text-terracotta hover:underline font-medium"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      required
                      className="border-sand dark:border-border rounded-md text-sm"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 rounded-md shadow-sm transition-all"
                    disabled={loading}
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Sign In
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email" className="text-xs uppercase tracking-wider font-semibold">
                      Email
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      required
                      className="border-sand dark:border-border rounded-md text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password" className="text-xs uppercase tracking-wider font-semibold">
                      Password
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      required
                      className="border-sand dark:border-border rounded-md text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="signup-confirm-password" className="text-xs uppercase tracking-wider font-semibold">
                      Confirm Password
                    </Label>
                    <Input
                      id="signup-confirm-password"
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={loading}
                      required
                      className="border-sand dark:border-border rounded-md text-sm"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 rounded-md shadow-sm transition-all"
                    disabled={loading}
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AuthModal;
