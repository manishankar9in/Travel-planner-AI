"use client";

import SectionWrapper from "@/components/sections/SectionWrapper";
import EditList from "@/components/shared/EditList";
import HeaderWithEditIcon from "@/components/shared/HeaderWithEditIcon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { updatePartOfPlan } from "@/lib/planClient";
import { Compass, Plus, Sailboat } from "lucide-react";
import { useEffect, useState } from "react";

type TopActivitiesProps = {
  activities: string[] | undefined;
  planId: string;
  isLoading: boolean;
  allowEdit: boolean;
};

export default function TopActivities({
  activities: initialActivities,
  planId,
  isLoading,
  allowEdit,
}: TopActivitiesProps) {
  const [activities, setActivities] = useState<string[]>(initialActivities ?? []);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (initialActivities !== undefined && Array.isArray(initialActivities)) {
      setActivities(initialActivities);
    }
  }, [initialActivities]);

  const handleToggleEditMode = () => {
    setEditMode(!editMode);
  };

  const updateActivitiesToDo = (updatedArray: string[]) => {
    updatePartOfPlan(planId, "adventuresactivitiestodo", updatedArray).then(() => {
      setActivities(updatedArray);
      handleToggleEditMode();
    });
  };

  const hasData = activities && activities.length > 0;

  return (
    <SectionWrapper id="adventuresactivitiestodo">
      <HeaderWithEditIcon
        shouldShowEditIcon={!editMode && allowEdit}
        handleToggleEditMode={handleToggleEditMode}
        hasData={hasData}
        icon={<Sailboat className="mr-2 h-5 w-5 text-terracotta" />}
        title="Top activities to look for"
        isLoading={isLoading}
      />
      <div className="ml-1 sm:ml-8 mt-2">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-full rounded" />
            ))}
          </div>
        ) : editMode ? (
          <EditList
            arrayData={activities}
            handleToggleEditMode={handleToggleEditMode}
            updateData={updateActivitiesToDo}
          />
        ) : hasData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activities.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-md border border-sand/70 dark:border-border/60 bg-card/60 hover:bg-card transition-all"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-forest/10 dark:bg-forest/25 text-forest dark:text-ivory text-xs font-semibold shrink-0">
                  {idx + 1}
                </span>
                <span className="text-sm text-foreground/90 leading-snug font-sans pt-0.5">
                  {item}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-md border border-dashed border-sand dark:border-border text-center bg-card/50">
            <p className="text-sm text-muted-foreground mb-3 font-sans">
              No top activities listed yet.
            </p>
            {allowEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleEditMode}
                className="text-xs uppercase tracking-wider text-forest dark:text-ivory border-sand hover:bg-sand/30"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5 text-terracotta" />
                Add Activities
              </Button>
            )}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
