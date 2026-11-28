"use client";

import { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface SignInButtonProps {
  children?: ReactNode;
  mode?: string;
  afterSignInUrl?: string;
  className?: string;
}

export function SignInButton({ children, className }: SignInButtonProps) {
  const { openAuthModal } = useAuth();

  if (children) {
    return (
      <span onClick={() => openAuthModal()} className={className}>
        {children}
      </span>
    );
  }

  return (
    <button
      onClick={() => openAuthModal()}
      className={
        className ||
        "px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory bg-forest hover:bg-forest-hover rounded-md transition-all shadow-sm"
      }
    >
      Sign In
    </button>
  );
}

export default SignInButton;
