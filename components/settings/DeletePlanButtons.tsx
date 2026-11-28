"use client";

import { Loading } from "@/components/shared/Loading";
import { AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { deletePlan } from "@/lib/planClient";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeletePlanButtons({ planId }: { planId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const hanleDeletePlan = async () => {
    try {
      setIsDeleting(true);
      const { dismiss } = toast({
        title: "Deleting Plan",
        description: "Your plan is being deleted. Please wait...",
      });
      await deletePlan(planId);
      dismiss();

      router.push("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        variant: "destructive",
        description: error?.message || "Failed to delete plan",
      });
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
      <AlertDialogAction asChild className="destructive">
        <Button
          variant="destructive"
          className="bg-red-500 text-white hover:text-white hover:bg-red-700 flex gap-2 justify-center items-center"
          disabled={isDeleting}
          onClick={hanleDeletePlan}
        >
          {isDeleting && <Loading className="h-4 w-4 text-white" />}
          <span>{isDeleting ? "Deleting..." : "Delete"}</span>
        </Button>
      </AlertDialogAction>
    </>
  );
}
