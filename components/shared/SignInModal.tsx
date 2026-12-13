"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Mail, ArrowLeft, KeyRound } from "lucide-react";
import { SiGooglechrome } from "react-icons/si";

export default function SignInModal({ trigger }: { trigger?: React.ReactNode }) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPasswordForEmail } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (mode === "forgot") {
      if (!email) {
        toast({ title: "Please enter your email", variant: "destructive" });
        return;
      }
      setLoading(true);
      const { error } = await resetPasswordForEmail(email);
      setLoading(false);
      if (error) {
        toast({ title: "Error", description: error, variant: "destructive" });
      } else {
        toast({
          title: "Reset link sent!",
          description: "Check your email inbox to choose a new password.",
        });
        setMode("signin");
      }
      return;
    }

    if (!email || !password) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    const fn = mode === "signin" ? signInWithEmail : signUpWithEmail;
    const { error } = await fn(email, password);
    setLoading(false);
    if (error) {
      toast({ title: "Error", description: error, variant: "destructive" });
    } else {
      toast({
        title: mode === "signin" ? "Signed in!" : "Account created!",
        description: mode === "signup" ? "Check your email to confirm your account." : undefined,
      });
      setOpen(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    await signInWithGoogle();
    setGoogleLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" id="sign-in-btn">
            Sign In
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md border-sand dark:border-border rounded-lg bg-background">
        <DialogHeader>
          <DialogTitle className="text-center font-serif text-2xl font-normal text-forest dark:text-ivory">
            {mode === "signin"
              ? "Welcome Back"
              : mode === "signup"
              ? "Join Roam Boutique"
              : "Reset Password"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          {mode !== "forgot" && (
            <>
              {/* Google */}
              <Button
                variant="outline"
                className="w-full gap-2 border-sand dark:border-border text-xs uppercase tracking-wider font-semibold"
                onClick={handleGoogle}
                disabled={googleLoading}
                id="google-sign-in-btn"
              >
                {googleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SiGooglechrome className="h-4 w-4" />
                )}
                Continue with Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-sand dark:border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground text-[10px] tracking-wider">
                    or
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email" className="text-xs uppercase tracking-wider font-semibold">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-sand dark:border-border rounded-md text-sm"
            />
          </div>

          {mode !== "forgot" && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs uppercase tracking-wider font-semibold">
                  Password
                </Label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-xs text-forest dark:text-terracotta hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleEmailAuth()}
                className="border-sand dark:border-border rounded-md text-sm"
              />
            </div>
          )}

          <Button
            className="w-full gap-2 bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 rounded-md shadow-sm"
            onClick={handleEmailAuth}
            disabled={loading}
            id="email-auth-btn"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === "forgot" ? (
              <KeyRound className="h-4 w-4 text-terracotta" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            {mode === "signin"
              ? "Sign In"
              : mode === "signup"
              ? "Create Account"
              : "Send Reset Link"}
          </Button>

          {mode === "forgot" ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs text-forest dark:text-terracotta hover:underline font-medium uppercase tracking-wider"
                onClick={() => setMode("signin")}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </div>
          ) : (
            <p className="text-center text-xs text-muted-foreground pt-1">
              {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
              <button
                className="underline text-forest dark:text-terracotta font-semibold"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              >
                {mode === "signin" ? "Sign up" : "Sign in"}
              </button>
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
