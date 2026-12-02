"use client";
import PlanContextProvider from "@/contexts/PlanContextProvider";
import Sidebar from "@/components/plan/Sidebar";
import { ReactNode } from "react";

const PlanLayoutContent = ({
  planId,
  children,
  isPublic,
}: {
  planId: string;
  children: ReactNode;
  isPublic: boolean;
}) => {
  return (
    <PlanContextProvider planId={planId} isPublic={isPublic}>
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-6 min-h-[calc(100svh-4.5rem)] bg-background">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8 items-start">
          <div className="hidden md:block md:col-span-1 border-r border-sand dark:border-border/60 pr-4">
            <Sidebar planId={planId} isPublic={isPublic} />
          </div>
          <div className="md:col-span-4 min-w-0 w-full">{children}</div>
        </div>
      </div>
    </PlanContextProvider>
  );
};

export default PlanLayoutContent;
