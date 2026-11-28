"use client";

import { Button } from "@/components/ui/button";
import { TrashIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { deleteDayInItinerary } from "@/lib/planClient";

type ItineraryDayHeaderProps = {
  title: string;
  planId: string;
  allowEdit: boolean;
};

export default function ItineraryDayHeader({
  title,
  planId,
  allowEdit,
}: ItineraryDayHeaderProps) {
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteDayInItinerary(planId, title);
      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex justify-between mb-2 text-lg font-bold leading-2 text-foreground">
      <span>{title}</span>
      {allowEdit && (
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="p-1 rounded-full bg-background/50 hover:bg-muted"
            >
              <TrashIcon className="h-4 w-4 text-red-500 dark:text-foreground dark:hover:text-red-500 hover:scale-105 transition-all duration-300" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the day from your
                Itinerary.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
