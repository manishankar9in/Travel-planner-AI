"use client";

import { useEffect, useState, useCallback, useRef } from "react";

export interface PlanData {
  _id: string;
  userId: string;
  nameoftheplace: string;
  userPrompt: string;
  abouttheplace: string;
  besttimetovisit: string;
  adventuresactivitiestodo: string[];
  localcuisinerecommendations: string[];
  packingchecklist: string[];
  topplacestovisit: { name: string; coordinates: { lat: number; lng: number } }[];
  itinerary: {
    title: string;
    activities: {
      morning: { itineraryItem: string; briefDescription: string }[];
      afternoon: { itineraryItem: string; briefDescription: string }[];
      evening: { itineraryItem: string; briefDescription: string }[];
    };
  }[];
  imageUrl?: string | null;
  isGeneratedUsingAI: boolean;
  contentGenerationState: {
    imagination: boolean;
    abouttheplace: boolean;
    adventuresactivitiestodo: boolean;
    besttimetovisit: boolean;
    itinerary: boolean;
    localcuisinerecommendations: boolean;
    packingchecklist: boolean;
    topplacestovisit: boolean;
  };
  activityPreferences: string[];
  fromDate?: number;
  toDate?: number;
  companion?: string;
  isPublished: boolean;
  sharedWith: string[];
  isSharedPlan?: boolean;
}

const usePlan = (planId: string, isNewPlan: boolean, isPublic: boolean) => {
  const [plan, setPlan] = useState<PlanData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGenerationTimedOut, setIsGenerationTimedOut] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const isPollingRef = useRef(false);

  const fetchPlan = useCallback(async () => {
    if (!planId) return;
    try {
      const res = await fetch(`/api/plans/${planId}`);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError("Access denied");
        } else {
          setError("Failed to load plan");
        }
        setIsLoading(false);
        return null;
      }
      const data: PlanData = await res.json();
      setPlan(data);
      setIsLoading(false);
      return data;
    } catch (err: any) {
      setError(err?.message || "Failed to load plan");
      setIsLoading(false);
      return null;
    }
  }, [planId]);

  // Initial fetch
  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  // If newly generated using AI and still generating batches, poll every 2.5s up to maxAttempts
  useEffect(() => {
    if (!planId || !plan || !plan.isGeneratedUsingAI || isGenerationTimedOut) return;

    const isGenerating = plan.contentGenerationState
      ? Object.values(plan.contentGenerationState).some((v) => v === false)
      : false;

    if (!isGenerating) return;
    if (isPollingRef.current) return;

    isPollingRef.current = true;
    let attempts = 0;
    const maxAttempts = 15; // 15 * 2.5s = 37.5s max

    const interval = setInterval(async () => {
      attempts++;
      if (attempts >= maxAttempts) {
        clearInterval(interval);
        isPollingRef.current = false;
        setIsGenerationTimedOut(true);
        return;
      }

      try {
        const res = await fetch(`/api/plans/${planId}`);
        if (res.ok) {
          const updated: PlanData = await res.json();
          setPlan(updated);
          const stillGenerating = updated.contentGenerationState
            ? Object.values(updated.contentGenerationState).some((v) => v === false)
            : false;
          if (!stillGenerating) {
            clearInterval(interval);
            isPollingRef.current = false;
          }
        }
      } catch (e) {
        console.error("Polling error:", e);
      }
    }, 2500);

    return () => {
      clearInterval(interval);
      isPollingRef.current = false;
    };
  }, [planId, plan?.isGeneratedUsingAI, isGenerationTimedOut]);

  const retryGeneration = useCallback(async () => {
    if (!planId) return;
    setIsRetrying(true);
    setIsGenerationTimedOut(false);
    try {
      const res = await fetch("/api/plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      if (res.ok) {
        const updated = await res.json();
        setPlan(updated);
      } else {
        await fetchPlan();
      }
    } catch (err) {
      console.error("Retry generation error:", err);
      await fetchPlan();
    } finally {
      setIsRetrying(false);
    }
  }, [planId, fetchPlan]);

  const shouldShowAlert =
    Boolean(plan?.isGeneratedUsingAI) &&
    Boolean(isNewPlan) &&
    Boolean(plan) &&
    !isGenerationTimedOut &&
    Boolean(
      plan?.contentGenerationState &&
      Object.values(plan.contentGenerationState).some((value) => value === false)
    );

  return {
    shouldShowAlert,
    plan,
    isLoading,
    isGenerationTimedOut,
    isRetrying,
    error,
    refetch: fetchPlan,
    retryGeneration,
  };
};

export default usePlan;
