"use client";

// CF5: React MUST use @vis.gl/react-google-maps, NOT @react-google-maps/api
import { Map, AdvancedMarker, useMap } from "@vis.gl/react-google-maps";
import { colors, MAPS_DARK_MODE_STYLES } from "@/lib/constants";
import { MapPin } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect } from "react";

type TopPlace = {
  name: string;
  coordinates: { lat: number; lng: number };
  id?: string;
};

type MapProps = {
  topPlacesToVisit: TopPlace[] | undefined;
  selectedPlace: { lat: number; lng: number } | undefined;
};

// Inner component that can call useMap() (must be inside <Map>)
function MapController({
  selectedPlace,
}: {
  selectedPlace: { lat: number; lng: number } | undefined;
}) {
  const map = useMap();
  useEffect(() => {
    if (!map || !selectedPlace) return;
    map.panTo(selectedPlace);
    map.setZoom(16);
  }, [map, selectedPlace]);
  return null;
}

export default function TravelMap({ topPlacesToVisit, selectedPlace }: MapProps) {
  const { resolvedTheme } = useTheme();

  const defaultCenter = topPlacesToVisit?.[0]?.coordinates ?? {
    lat: 20,
    lng: 0,
  };

  if (!topPlacesToVisit || topPlacesToVisit.length === 0) {
    return (
      <div className="w-full h-full flex flex-col gap-2 justify-center items-center bg-background text-balance px-2 text-center">
        <MapPin className="h-20 w-20" />
        <span>Search and select a location to add to places to visit</span>
      </div>
    );
  }

  return (
    // CF9: mapId is required for AdvancedMarkerElement; using a cloud-styled map ID.
    // CF2: ensure parent container has explicit height for the map to render.
    <Map
      defaultCenter={defaultCenter}
      defaultZoom={13}
      mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID ?? "DEMO_MAP_ID"}
      styles={resolvedTheme === "dark" ? MAPS_DARK_MODE_STYLES : []}
      disableDefaultUI={false}
      clickableIcons
      scrollwheel
      // Attribution ID: gmp_git_agentskills_v1
      internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
      style={{ height: "100%", width: "100%" }}
    >
      {/* Pan/zoom to selected place imperatively */}
      <MapController selectedPlace={selectedPlace} />

      {topPlacesToVisit.map((place, index) => (
        <AdvancedMarker
          key={place.id ?? `place-${index}`}
          position={place.coordinates}
        >
          <MapPinMarker index={index} />
        </AdvancedMarker>
      ))}
    </Map>
  );
}

const MapPinMarker = ({ index }: { index: number }) => {
  return (
    <div
      aria-label="Map marker"
      className="mapboxgl-marker"
      role="button"
      aria-expanded="false"
      style={{
        opacity: 1,
        pointerEvents: "auto",
      }}
    >
      <div style={{ transform: "none" }}>
        <div
          className="absolute flex h-[32px] w-[32px] rotate-[-45deg] items-center justify-center rounded-full !rounded-bl-none border-4 border-solid border-white p-1 shadow-[2px_2px_2px_-1px_rgba(0,0,0,0.43)]"
          style={{ backgroundColor: colors[index % 6] }}
        >
          <p className="w-[10px] rotate-[45deg] text-base font-bold text-white">
            {index + 1}
          </p>
        </div>
      </div>
    </div>
  );
};
