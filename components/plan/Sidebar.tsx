"use client";

import Link from "next/link";

import Pulse from "@/components/shared/Pulse";
import { Button } from "@/components/ui/button";
import { usePlanContext } from "@/contexts/PlanContextProvider";

import { controlCenterSections, planSections } from "@/lib/constants";
import { LockIcon } from "lucide-react";
import { TooltipContainer } from "@/components/shared/Toolip";
import { useMemo } from "react";

const Sidebar = ({
  planId,
  isMobile = false,
  isPublic,
}: {
  planId: string;
  isMobile?: boolean;
  isPublic: boolean;
}) => {
  const { planState } = usePlanContext();

  const sections = useMemo(() => {
    if (isPublic)
      return planSections.filter((section) => section.isPublic === isPublic);
    else return planSections;
  }, [isPublic]);

  return (
    <aside className="space-y-6 sticky top-[5.25rem] h-fit">
      <div className="space-y-1.5">
        <h2 className="mb-2 px-2.5 font-serif text-lg text-forest dark:text-ivory font-normal tracking-tight">
          Your Plan
        </h2>
        <div className="flex flex-col gap-0.5">
          {sections.map((section) => (
            <Link
              href={`/plans/${planId}/${isPublic ? "community-plan" : "plan"}#${String(section.id)}`}
              key={String(section.id)}
              prefetch={false}
              className="w-full"
            >
              <Button
                aria-label={section.name}
                variant="ghost"
                className="w-full flex justify-start items-center gap-2 whitespace-normal h-auto px-2.5 py-2 text-foreground/80 hover:text-forest dark:hover:text-ivory hover:bg-sand/30 dark:hover:bg-muted text-xs font-medium uppercase tracking-wider rounded-md"
              >
                <span className="shrink-0">{section.icon}</span>
                <span className="text-left font-sans leading-snug">{section.name}</span>
                {!isPublic &&
                  !isMobile &&
                  planState &&
                  !(planState as any)[section.id] && <Pulse />}
              </Button>
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-3 border-t border-sand dark:border-border/60">
        <h2 className="mb-2 px-2.5 font-serif text-lg text-forest dark:text-ivory font-normal tracking-tight">
          Control Center
        </h2>
        <div className="flex flex-col gap-0.5">
          {controlCenterSections.map((link) => {
            if (isPublic)
              return (
                <TooltipContainer
                  key={link.id}
                  text="This section is not available for community shared plans"
                >
                  <div className="flex justify-start items-center gap-2 whitespace-normal px-2.5 py-2 text-muted-foreground dark:text-muted-foreground/50 text-xs uppercase tracking-wider cursor-not-allowed">
                    <span className="shrink-0">{link.icon}</span>
                    <span className="text-left flex-1">{link.title}</span>
                    <LockIcon className="w-3.5 h-3.5 shrink-0" />
                  </div>
                </TooltipContainer>
              );

            return (
              <Link
                href={`/plans/${planId}/${link.id}`}
                key={link.id}
                className="w-full"
              >
                <TooltipContainer text={link.tooltipText}>
                  <Button
                    aria-label={link.id}
                    variant="ghost"
                    className="w-full justify-start items-center gap-2 whitespace-normal h-auto px-2.5 py-2 text-foreground/80 hover:text-forest dark:hover:text-ivory hover:bg-sand/30 dark:hover:bg-muted text-xs font-medium uppercase tracking-wider rounded-md"
                  >
                    <span className="shrink-0">{link.icon}</span>
                    <span className="text-left font-sans leading-snug">{link.title}</span>
                  </Button>
                </TooltipContainer>
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
