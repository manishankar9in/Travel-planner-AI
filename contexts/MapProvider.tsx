"use client";

/**
 * MapProvider — lightweight loading gate for the map section.
 *
 * Google Maps API loading is now handled once by GoogleMapsProvider
 * (APIProvider from @vis.gl/react-google-maps) in the root layout.
 * This component simply shows a skeleton while the script loads or
 * while the plan data is being fetched.
 */

import { SkeletonForTopPlacesToVisit } from "@/components/sections/TopPlacesToVisit";
import { useApiIsLoaded } from "@vis.gl/react-google-maps";
import { ReactNode } from "react";

export function MapProvider({
  children,
  isLoading,
}: {
  children: ReactNode;
  isLoading: boolean;
}) {
  // useApiIsLoaded reflects the state of APIProvider at the root layout level
  const scriptLoaded = useApiIsLoaded();

  if (!scriptLoaded || isLoading) return <SkeletonForTopPlacesToVisit isMaps />;

  return <>{children}</>;
}
