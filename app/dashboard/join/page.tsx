"use client";

import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import joinNow from "@/public/join-now.svg";
import { Button } from "@/components/ui/button";

const JoinContent = () => {
  const { user, loading, openAuthModal } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { toast } = useToast();

  const [statusMessage, setStatusMessage] = useState("Joining the Plan...");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      if (token) {
        const nextUrl = `/dashboard/join?token=${encodeURIComponent(token)}`;
        router.replace(`/?signIn=true&next=${encodeURIComponent(nextUrl)}`);
      } else {
        openAuthModal("signin");
      }
      return;
    }

    if (!token) {
      router.replace("/dashboard");
      return;
    }

    let cancelled = false;

    const acceptInvite = async () => {
      try {
        const res = await fetch("/api/invites/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Could not accept invitation.");
        }

        if (cancelled) return;

        setStatusMessage(`Joined ${data.planName || "Travel Plan"}! Redirecting...`);
        toast({
          title: "Joined Plan",
          description: `You now have access to ${data.planName || "this travel plan"}.`,
        });
        router.replace(`/plans/${data.planId}/plan`);
      } catch (err: any) {
        if (cancelled) return;
        setErrorMessage(err?.message || "Failed to join the travel plan.");
      }
    };

    acceptInvite();
    return () => {
      cancelled = true;
    };
  }, [loading, user, token, router, toast, openAuthModal]);

  return (
    <div className="w-full min-h-[75vh] flex flex-1 justify-center items-center px-5 py-12">
      <div className="flex flex-col justify-center items-center gap-5 max-w-md w-full bg-card border border-sand dark:border-border rounded-2xl p-8 shadow-md text-center">
        <Image
          alt="Joining the plan image"
          src={joinNow}
          width={240}
          height={240}
          className="object-contain"
        />
        {errorMessage ? (
          <>
            <h2 className="font-serif text-2xl text-red-600 dark:text-red-400">
              Unable to Join Plan
            </h2>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
            <Button asChild className="bg-forest hover:bg-forest-hover text-ivory">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </>
        ) : (
          <h2 className="font-serif text-xl text-forest dark:text-ivory animate-pulse">
            {statusMessage}
          </h2>
        )}
      </div>
    </div>
  );
};

const Join = () => {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[75vh] flex flex-1 justify-center items-center">
          <h2 className="text-foreground animate-pulse font-serif text-lg">
            Loading invitation...
          </h2>
        </div>
      }
    >
      <JoinContent />
    </Suspense>
  );
};

export default Join;
