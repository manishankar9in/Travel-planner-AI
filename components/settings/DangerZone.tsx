import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import DeletePlanButton from "./DeletePlanButtons";

export default function DangerZone({ planId }: { planId: string }) {
  return (
    <article className="bg-card shadow-sm rounded-xl p-6 border border-red-200 dark:border-red-900/50">
      <div className="flex items-center gap-2 border-b border-sand dark:border-border pb-3 mb-3">
        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
        <h2 className="font-serif text-xl text-red-600 dark:text-red-400 font-normal">
          Danger Zone
        </h2>
      </div>

      <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
        You can permanently delete this travel plan and all associated expenses. This action cannot be undone.
      </p>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            className="h-10 px-5 text-xs uppercase tracking-wider font-semibold"
          >
            Delete Travel Plan
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Travel Plan</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete this travel plan? After deletion, it cannot be recovered.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <DeletePlanButton planId={planId} />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
