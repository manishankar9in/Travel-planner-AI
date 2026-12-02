"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Dispatch, ReactNode, SetStateAction, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import NewPlanForm from "@/components/NewPlanForm";
import { Backpack } from "lucide-react";

export const CreditsDrawerWithDialog = () => {
  return null;
};

export const GeneratePlanDrawerWithDialog = () => {
  const dialogTriggerBtn = (
    <Button
      aria-label="Create Travel Plan"
      className="bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold flex gap-2 justify-center items-center rounded-md px-4 py-2.5 shadow-sm transition-all hover:shadow"
    >
      <Backpack className="h-4 w-4 text-terracotta" />
      <span>New Itinerary</span>
    </Button>
  );
  return (
    <DrawerWithDialog dialogTriggerBtn={dialogTriggerBtn}>
      {({ setOpen }) => (
        <>
          <DialogHeader className="pb-3 border-b border-sand dark:border-border">
            <DialogTitle className="font-serif text-2xl text-forest dark:text-ivory font-normal">
              Plan Your Journey
            </DialogTitle>
            <p className="text-xs text-muted-foreground font-sans">
              Enter destination details and travel preferences to generate a bespoke daily itinerary.
            </p>
          </DialogHeader>
          <div className="pt-2">
            <NewPlanForm closeModal={setOpen} />
          </div>
        </>
      )}
    </DrawerWithDialog>
  );
};

const DrawerWithDialog = ({
  dialogTriggerBtn,
  children,
}: {
  dialogTriggerBtn: ReactNode;
  children:
    | React.ReactNode
    | ((props: {
        setOpen: Dispatch<SetStateAction<boolean>>;
      }) => React.ReactNode);
}) => {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const renderContent = () => {
    if (typeof children === "function") {
      return children({ setOpen });
    }
    return children;
  };

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{dialogTriggerBtn}</DialogTrigger>
        <DialogContent className="max-w-xl">{renderContent()}</DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
      <DrawerTrigger asChild>{dialogTriggerBtn}</DrawerTrigger>
      <DrawerContent className="flex flex-col gap-10 p-5">
        {renderContent()}
      </DrawerContent>
    </Drawer>
  );
};

export default DrawerWithDialog;

