"use client";

/**
 * GoogleMapsProvider — single APIProvider for the entire app.
 *
 * All Google Maps JS API loading is handled here, eliminating duplicate script
 * injection from @react-google-maps/api and react-google-autocomplete.
 *
 * Required by:
 *  - @vis.gl/react-google-maps components (Map, AdvancedMarker)
 *  - useMapsLibrary("places") hook used in autocomplete components
 */

import { APIProvider } from "@vis.gl/react-google-maps";
import { ReactNode } from "react";

const GOOGLE_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={["places"]}>
      {children}
    </APIProvider>
  );
}
