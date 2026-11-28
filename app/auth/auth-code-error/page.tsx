"use client";

import Link from "next/link";
import { AlertCircle, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-[85vh] w-full flex items-center justify-center px-4 py-16 bg-background">
      <div className="w-full max-w-md p-8 rounded-lg border border-sand dark:border-border/80 bg-card shadow-lg text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-2xl md:text-3xl text-forest dark:text-ivory font-normal tracking-tight">
            Authentication Link Expired
          </h1>
          <p className="text-xs text-muted-foreground font-sans leading-relaxed">
            The security link you used is invalid or has expired. Password reset links are time-limited for your security.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <Button
            asChild
            className="w-full bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold py-2.5 rounded-md shadow-sm"
          >
            <Link href="/auth/forgot-password" className="flex items-center justify-center gap-2">
              <KeyRound className="w-4 h-4 text-terracotta" />
              Request New Reset Link
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="w-full text-xs uppercase tracking-wider font-semibold border-sand hover:bg-sand/30"
          >
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
