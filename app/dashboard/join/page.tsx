"use client";

import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import joinNow from "@/public/join-now.svg";

const JoinContent = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { toast } = useToast();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/");
      return;
    }

    if (token) {
      // Direct user to dashboard or plan
      toast({
        title: "Joined Plan",
        description: "Access token processed successfully.",
      });
      router.push("/dashboard");
    } else {
      router.push("/dashboard");
    }
  }, [loading, user, token, router, toast]);

  return (
    <div className="w-full h-full flex flex-1 justify-center items-center">
      <div className="flex flex-col justify-center items-center gap-5 bg-muted rounded-full p-10 shadow-">
        <Image
          alt="Joining the plan image"
          src={joinNow}
          width={300}
          height={300}
          className="bg-contain"
        />
        <h2 className="text-foreground animate-pulse font-bold text-lg">
          Joining the Plan...
        </h2>
      </div>
    </div>
  );
};

const Join = () => {
  return (
    <Suspense
      fallback={
        <div className="w-full h-full flex flex-1 justify-center items-center">
          <h2 className="text-foreground animate-pulse font-bold text-lg">
            Loading...
          </h2>
        </div>
      }
    >
      <JoinContent />
    </Suspense>
  );
};

export default Join;
