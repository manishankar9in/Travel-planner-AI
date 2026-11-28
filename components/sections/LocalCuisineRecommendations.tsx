"use client";

import SectionWrapper from "@/components/sections/SectionWrapper";
import EditList from "@/components/shared/EditList";
import HeaderWithEditIcon from "@/components/shared/HeaderWithEditIcon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Utensils, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { updatePartOfPlan } from "@/lib/planClient";

type LocalCuisineRecommendationsProps = {
  recommendations: string[] | undefined;
  planId: string;
  isLoading: boolean;
  allowEdit: boolean;
};

export default function LocalCuisineRecommendations({
  recommendations: initialRecommendations,
  isLoading,
  planId,
  allowEdit,
}: LocalCuisineRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<string[]>(
    initialRecommendations ?? []
  );
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (initialRecommendations !== undefined && Array.isArray(initialRecommendations)) {
      setRecommendations(initialRecommendations);
    }
  }, [initialRecommendations]);

  const handleToggleEditMode = () => {
    setEditMode(!editMode);
  };

  const updateLocalCuisines = (updatedArray: string[]) => {
    updatePartOfPlan(planId, "localcuisinerecommendations", updatedArray).then(() => {
      setRecommendations(updatedArray);
      handleToggleEditMode();
    });
  };

  const hasData = recommendations && recommendations.length > 0;

  return (
    <SectionWrapper id="localcuisinerecommendations">
      <HeaderWithEditIcon
        shouldShowEditIcon={!editMode && allowEdit}
        handleToggleEditMode={handleToggleEditMode}
        hasData={hasData}
        icon={<Utensils className="mr-2 h-5 w-5 text-terracotta" />}
        title="Local Cuisine Recommendations"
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
            arrayData={recommendations}
            handleToggleEditMode={handleToggleEditMode}
            updateData={updateLocalCuisines}
          />
        ) : hasData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendations.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-md border border-sand/70 dark:border-border/60 bg-card/60 hover:bg-card transition-all"
              >
                <div className="w-6 h-6 rounded-full bg-terracotta/10 dark:bg-terracotta/20 text-terracotta flex items-center justify-center shrink-0 mt-0.5">
                  <Utensils className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm text-foreground/90 leading-snug font-sans">
                  {item}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-md border border-dashed border-sand dark:border-border text-center bg-card/50">
            <p className="text-sm text-muted-foreground mb-3 font-sans">
              No local cuisine recommendations added yet.
            </p>
            {allowEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleEditMode}
                className="text-xs uppercase tracking-wider text-forest dark:text-ivory border-sand hover:bg-sand/30"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5 text-terracotta" />
                Add Food Specialties
              </Button>
            )}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
