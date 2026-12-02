"use client";

import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User, SupabaseClient } from "@supabase/supabase-js";
import { AuthModal } from "@/components/auth/AuthModal";

export type AuthTabType = "signin" | "signup" | "forgot" | "verify";

interface AuthContextType {
  user: User | null;
  supabase: SupabaseClient;
  isLoading: boolean;
  loading: boolean;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  nextPath: string;
  openAuthModal: (tab?: AuthTabType) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signUpWithEmail: (
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsVerification?: boolean }>;
  resendVerificationEmail: (
    email: string,
    next?: string
  ) => Promise<{ error: string | null }>;
  sendEmailVerificationLink: (
    email: string,
    next?: string
  ) => Promise<{
    error: string | null;
    sent?: boolean;
    sandboxRestricted?: boolean;
    googleConfirmed?: boolean;
  }>;
  confirmGoogleAccountVerification: () => Promise<{ error: string | null }>;
  resetPasswordForEmail: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function AuthQueryListener({
  onTriggerSignIn,
  onSetNext,
}: {
  onTriggerSignIn: () => void;
  onSetNext: (next: string) => void;
}) {
  const searchParams = useSearchParams();
  const signInParam = searchParams.get("signIn");
  const nextParam = searchParams.get("next");

  useEffect(() => {
    if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
      onSetNext(nextParam);
    }
    if (signInParam === "true") {
      onTriggerSignIn();
    }
  }, [signInParam, nextParam, onTriggerSignIn, onSetNext]);

  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthTabType>("signin");
  const [nextPath, setNextPath] = useState<string>("/dashboard");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => {
      setUser(data?.user ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const openAuthModal = (tab: AuthTabType = "signin") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const triggerSignInFromQuery = useMemo(
    () => () => {
      setAuthModalTab("signin");
      setIsAuthModalOpen(true);
    },
    []
  );

  const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`,
        queryParams: {
          prompt: "select_account",
        },
      },
    });
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUpWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?verify=1&next=${encodeURIComponent(
          safeNext
        )}`,
      },
    });
    const needsVerification = Boolean(!error && data?.user && !data?.session);
    return { error: error?.message ?? null, needsVerification };
  };

  const resendVerificationEmail = async (email: string, next = safeNext) => {
    const targetNext = next.startsWith("/") ? next : "/dashboard";
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?verify=1&next=${encodeURIComponent(
          targetNext
        )}`,
      },
    });
    if (error) {
      const msg = error.message || "";
      if (error.status === 429 || msg.toLowerCase().includes("rate") || msg.toLowerCase().includes("seconds")) {
        return {
          error:
            "A verification email was recently sent. Please wait 60 seconds and check your inbox or spam folder.",
        };
      }
      return { error: msg };
    }
    return { error: null };
  };

  const sendEmailVerificationLink = async (_email: string, next = safeNext) => {
    const targetNext = next.startsWith("/") ? next : "/dashboard";
    try {
      const res = await fetch("/api/auth/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ next: targetNext }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data?.error || "Failed to send verification link." };
      }
      return {
        error: data?.sent ? null : data?.message || null,
        sent: Boolean(data?.sent),
        sandboxRestricted: Boolean(data?.sandboxRestricted),
        googleConfirmed: Boolean(data?.googleConfirmed),
      };
    } catch (err: any) {
      return { error: err?.message || "Failed to send verification link." };
    }
  };

  const confirmGoogleAccountVerification = async () => {
    const { error } = await supabase.auth.updateUser({
      data: { account_verified: true },
    });
    return { error: error?.message ?? null };
  };

  const resetPasswordForEmail = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
    });
    return { error: error?.message ?? null };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        supabase,
        isLoading,
        loading: isLoading,
        isAuthenticated: !isLoading && !!user,
        isAuthModalOpen,
        nextPath: safeNext,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        sendEmailVerificationLink,
        confirmGoogleAccountVerification,
        resetPasswordForEmail,
        updatePassword,
        signOut,
      }}
    >
      <Suspense fallback={null}>
        <AuthQueryListener
          onTriggerSignIn={triggerSignInFromQuery}
          onSetNext={setNextPath}
        />
      </Suspense>
      {children}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        defaultTab={authModalTab}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
