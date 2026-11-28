"use client";

import {
  AlertForAI,
  AboutThePlace,
  BestTimeToVisit,
  Itinerary,
  ImageSection,
  TopActivities,
  TopPlacesToVisit,
  LocalCuisineRecommendations,
  PackingChecklist,
} from "@/components/sections";

import { usePlanContext } from "../../contexts/PlanContextProvider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Send, Users, X } from "lucide-react";
import Weather from "@/components/sections/Weather";
import PlanMetaData from "@/components/sections/PlanMetaData";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

type PlanProps = {
  planId: string;
  isNewPlan: boolean;
  isPublic: boolean;
};

const Plan = ({ planId }: PlanProps) => {
  const {
    isLoading,
    plan,
    shouldShowAlert,
    isGenerationTimedOut,
    isRetrying,
    retryGeneration,
  } = usePlanContext();
  const [showAlert, setShowAlert] = useState(false);

  const handleCloseAlert = () => {
    setShowAlert(false);
    if (window.localStorage) {
      localStorage.setItem("showPublishAlert", "false");
    }
  };

  useEffect(() => {
    if (window.localStorage) {
      const showPublishAlert =
        localStorage.getItem("showPublishAlert") ?? "true";
      setShowAlert(showPublishAlert === "false" ? false : true);
    }
  }, []);

  const isSectionLoading = (
    field:
      | "imagination"
      | "abouttheplace"
      | "adventuresactivitiestodo"
      | "besttimetovisit"
      | "itinerary"
      | "localcuisinerecommendations"
      | "packingchecklist"
      | "topplacestovisit"
  ) => {
    if (isLoading) return true;
    if (isGenerationTimedOut) return false;
    return !plan?.contentGenerationState?.[field];
  };

  return (
    <section className="h-full flex flex-col gap-5">
      {showAlert && (
        <Alert className="relative">
          <Button
            className="absolute right-1 top-1"
            variant="link"
            onClick={handleCloseAlert}
          >
            <X className="size-4" />
          </Button>
          <Send className="h-4 w-4" />
          <AlertTitle className="font-semibold text-sm">
            Share Your Travel Plans
          </AlertTitle>
          <AlertDescription className="text-xs">
            Help fellow travelers by sharing your travel plans! Your experiences
            could inspire and guide others on their journeys.
          </AlertDescription>
        </Alert>
      )}
      {plan?.isSharedPlan && (
        <Alert>
          <Users className="h-4 w-4" />
          <AlertTitle className="font-semibold">Shared Access!</AlertTitle>
          <AlertDescription>
            You are currently viewing a shared Travel Plan.
          </AlertDescription>
        </Alert>
      )}
      <AlertForAI
        show={shouldShowAlert}
        isTimedOut={isGenerationTimedOut}
        isRetrying={isRetrying}
        onRetry={retryGeneration}
      />
      <PlanMetaData
        allowEdit={true}
        companionId={plan?.companion}
        activityPreferencesIds={plan?.activityPreferences ?? []}
        fromDate={plan?.fromDate ?? undefined}
        toDate={plan?.toDate ?? undefined}
        planId={planId}
        isPublished={plan?.isPublished ?? false}
        isLoading={isLoading}
      />
      <ImageSection
        userPrompt={plan?.userPrompt}
        placeName={plan?.nameoftheplace}
        imageUrl={plan?.imageUrl}
        isLoading={isSectionLoading("imagination")}
      />
      <AboutThePlace
        isLoading={isSectionLoading("abouttheplace")}
        planId={planId}
        content={plan?.abouttheplace}
        allowEdit={true}
      />
      <Weather
        placeName={plan?.nameoftheplace}
        coordinates={plan?.topplacestovisit?.[0]?.coordinates}
      />
      <TopActivities
        activities={plan?.adventuresactivitiestodo}
        planId={planId}
        isLoading={isSectionLoading("adventuresactivitiestodo")}
        allowEdit={true}
      />
      <TopPlacesToVisit
        topPlacesToVisit={plan?.topplacestovisit}
        planId={planId}
        isLoading={isSectionLoading("topplacestovisit")}
        allowEdit={true}
      />
      <Itinerary
        itinerary={plan?.itinerary}
        planId={planId}
        isLoading={isSectionLoading("itinerary")}
        allowEdit={true}
      />
      <LocalCuisineRecommendations
        recommendations={plan?.localcuisinerecommendations}
        isLoading={isSectionLoading("localcuisinerecommendations")}
        planId={planId}
        allowEdit={true}
      />
      <PackingChecklist
        checklist={plan?.packingchecklist}
        isLoading={isSectionLoading("packingchecklist")}
        planId={planId}
        allowEdit={true}
      />
      <BestTimeToVisit
        content={plan?.besttimetovisit}
        planId={planId}
        isLoading={isSectionLoading("besttimetovisit")}
        allowEdit={true}
      />
    </section>
  );
};

export default Plan;
