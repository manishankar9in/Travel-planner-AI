"use client";

import usePlan, { PlanData } from "@/hooks/usePlan";
import { useSearchParams } from "next/navigation";
import React, {
  createContext,
  useContext,
  useState,
  Dispatch,
  SetStateAction,
  useEffect,
} from "react";
import AccessDenied from "@/components/plan/AccessDenied";

export type planStateType = {
  imagination: boolean;
  abouttheplace: boolean;
  adventuresactivitiestodo: boolean;
  besttimetovisit: boolean;
  itinerary: boolean;
  localcuisinerecommendations: boolean;
  packingchecklist: boolean;
  topplacestovisit: boolean;
  weather: boolean;
};

type PlanContextType = {
  planState: planStateType;
  setPlanState: Dispatch<SetStateAction<planStateType>>;
  shouldShowAlert: boolean;
  plan: PlanData | null | undefined;
  isLoading: boolean;
  isGenerationTimedOut?: boolean;
  isRetrying?: boolean;
  retryGeneration?: () => Promise<void>;
  error?: string | null;
};

const defaultPlanState: planStateType = {
  imagination: false,
  abouttheplace: false,
  adventuresactivitiestodo: false,
  topplacestovisit: false,
  itinerary: false,
  localcuisinerecommendations: false,
  packingchecklist: false,
  besttimetovisit: false,
  weather: false,
};

const PlanContext = createContext<PlanContextType | undefined>({
  planState: defaultPlanState,
  setPlanState: () => {},
  shouldShowAlert: false,
  plan: undefined,
  isLoading: false,
  isGenerationTimedOut: false,
  isRetrying: false,
  retryGeneration: async () => {},
  error: null,
});

export const usePlanContext = () => {
  const context = useContext(PlanContext);
  if (context === undefined) {
    throw new Error("usePlanContext must be used within a PlanContextProvider");
  }
  return context;
};

const PlanContextProvider = ({
  children,
  planId,
  isPublic,
}: {
  children: React.ReactNode;
  planId: string;
  isPublic: boolean;
}) => {
  const [planState, setPlanState] = useState<planStateType>(defaultPlanState);
  const searchParams = useSearchParams();
  const isNewPlan = Boolean(searchParams.get("isNewPlan"));

  const {
    shouldShowAlert,
    plan,
    isLoading,
    isGenerationTimedOut,
    isRetrying,
    error,
    retryGeneration,
  } = usePlan(planId, isNewPlan, isPublic);

  useEffect(() => {
    if (isLoading || !plan) return;

    setPlanState((state) => ({
      imagination: plan.contentGenerationState?.imagination ?? false,
      abouttheplace: plan.contentGenerationState?.abouttheplace ?? false,
      adventuresactivitiestodo:
        plan.contentGenerationState?.adventuresactivitiestodo ?? false,
      besttimetovisit: plan.contentGenerationState?.besttimetovisit ?? false,
      itinerary: plan.contentGenerationState?.itinerary ?? false,
      localcuisinerecommendations:
        plan.contentGenerationState?.localcuisinerecommendations ?? false,
      packingchecklist: plan.contentGenerationState?.packingchecklist ?? false,
      topplacestovisit: plan.contentGenerationState?.topplacestovisit ?? false,
      weather: state.weather,
    }));
  }, [plan, isLoading]);

  return (
    <PlanContext.Provider
      value={{
        planState,
        shouldShowAlert,
        plan,
        isLoading,
        isGenerationTimedOut,
        isRetrying,
        retryGeneration,
        setPlanState,
        error,
      }}
    >
      {error && !plan ? <AccessDenied /> : children}
    </PlanContext.Provider>
  );
};

export default PlanContextProvider;
