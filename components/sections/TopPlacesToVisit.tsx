"use client";

import TravelMap from "@/components/plan/Map";
import SectionWrapper from "@/components/sections/SectionWrapper";
import { Skeleton } from "@/components/ui/skeleton";
import { colors } from "@/lib/constants";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ExternalLink, MapPin, Star, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { Loading } from "@/components/shared/Loading";
import LocationAutoComplete from "@/components/LocationAutoComplete";
import { MapProvider } from "@/contexts/MapProvider";
import { Button } from "@/components/ui/button";
import { updatePartOfPlan } from "@/lib/planClient";
import { toast } from "@/components/ui/use-toast";
import { v4 as uuidv4 } from "uuid";

type location = {
  lat: number;
  lng: number;
};

type PlaceItem = {
  name: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  address?: string;
  rating?: number;
  userRatingCount?: number;
  mapsUri?: string;
  photoUrl?: string;
  distanceKm?: number;
  isNearby?: boolean;
};

type TopPlacesToVisitProps = {
  topPlacesToVisit: PlaceItem[] | undefined;
  planId: string;
  isLoading: boolean;
  allowEdit: boolean;
};

type TopPlacesWithIdType = (PlaceItem & { id: string })[];

const TopPlacesToVisit = ({
  topPlacesToVisit,
  planId,
  isLoading,
  allowEdit,
}: TopPlacesToVisitProps) => {
  const doesTopPlacesToVisitExist =
    topPlacesToVisit != null && topPlacesToVisit.length > 0;
  const [topPlaces, setTopPlaces] = useState<TopPlacesWithIdType>([]);

  const [selectedPlace, setSelectedPlace] = useState<location | undefined>();
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!doesTopPlacesToVisitExist) {
      setTopPlaces([]);
      return;
    }
    setSelectedPlace(topPlacesToVisit[0].coordinates);
    const mapped = topPlacesToVisit.map((place, index) => ({
      ...place,
      id: `${place.name}-${place.coordinates?.lat ?? 0}-${place.coordinates?.lng ?? 0}-${index}`,
    }));
    setTopPlaces(mapped);
  }, [doesTopPlacesToVisitExist, topPlacesToVisit]);

  const onClickPlace = (
    e: React.MouseEvent<HTMLLIElement>,
    coordinates: location
  ) => {
    e.preventDefault();
    setSelectedPlace(coordinates);
  };

  const addNewPlaceToTopPlaces = (
    lat: number,
    lng: number,
    placeName: string
  ) => {
    setTopPlaces((places) => [
      ...places,
      {
        id: uuidv4(),
        coordinates: { lat, lng },
        name: placeName,
      },
    ]);
  };

  const handleDeletPlace = (id: string) => {
    if (!topPlaces) return;
    setIsDeleting(true);
    const copy = [...topPlaces]
      .filter((place) => place.id !== id)
      .map((place) => ({
        name: place.name,
        coordinates: place.coordinates,
        address: place.address,
        rating: place.rating,
        userRatingCount: place.userRatingCount,
        mapsUri: place.mapsUri,
        distanceKm: place.distanceKm,
        isNearby: place.isNearby,
      }));
    const { dismiss } = toast({
      description: `Deleting the place to visit!`,
    });
    updatePartOfPlan(planId, "topplacestovisit", copy)
      .then(() => {
        dismiss();
        setTopPlaces((places) => {
          if (!places || places.length === 1) return [];
          return places.filter((place) => place.id !== id);
        });
        setIsDeleting(false);
      })
      .catch((e) => {
        console.error(e);
        setIsDeleting(false);
      });
  };

  return (
    <SectionWrapper id="topplacestovisit">
      <h2 className="mb-2 text-lg font-semibold tracking-wide flex items-center">
        <MapPin className="mr-2" /> Top places to visit
      </h2>

      <div className="flex flex-col lg:flex-row bg-ivory/60 dark:bg-background rounded-lg border border-sand/60 dark:border-border/60 overflow-hidden">
        <div className="w-full lg:w-1/2 h-[30rem]">
          {isLoading ? (
            <SkeletonForTopPlacesToVisit />
          ) : (
            <div className="p-2 h-full flex justify-center items-start">
              <ScrollArea className="h-full w-full rounded-md border">
                <ol className="flex-1 flex flex-col gap-2 p-5">
                  {allowEdit && (
                    <li
                      key="addNewPlace"
                      className="dark:bg-muted bg-white font-bold cursor-pointer flex-1 shadow-md"
                    >
                      <LocationAutoComplete
                        planId={planId}
                        addNewPlaceToTopPlaces={addNewPlaceToTopPlaces}
                      />
                    </li>
                  )}
                  <hr className="font-bold text-black" />
                  {topPlaces.length === 0 ? (
                    <li className="p-6 text-center text-muted-foreground flex flex-col items-center gap-2">
                      <span className="font-semibold text-sm">
                        No verified attractions found for this destination.
                      </span>
                      <span className="text-xs">
                        Use the search bar above to search and add verified attractions to your map.
                      </span>
                    </li>
                  ) : (
                    topPlaces.map((place, index) => (
                      <li
                        key={place.id}
                        className="p-4 dark:bg-muted bg-white cursor-pointer flex-1 shadow-md hover:shadow-lg flex justify-between items-start hover:ring-2 hover:ring-blue-300 duration-300 rounded-lg gap-3"
                        onClick={(e) => onClickPlace(e, place.coordinates)}
                      >
                        <div className="flex flex-col gap-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="font-bold text-base"
                              style={{ color: `${colors[index % 6]}` }}
                            >
                              {index + 1}.
                            </span>
                            <span className="font-semibold text-foreground text-sm">
                              {place.name}
                            </span>
                            {place.isNearby && (
                              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                                Nearby (~{place.distanceKm} km)
                              </span>
                            )}
                          </div>

                          {place.rating != null && (
                            <div className="flex items-center gap-1 text-xs text-amber-500 font-medium">
                              <Star className="size-3 fill-amber-400 stroke-amber-400" />
                              <span>{place.rating}★</span>
                              {place.userRatingCount != null && (
                                <span className="text-muted-foreground text-[11px]">
                                  ({place.userRatingCount.toLocaleString()} reviews)
                                </span>
                              )}
                            </div>
                          )}

                          {place.address && (
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {place.address}
                            </p>
                          )}

                          {place.mapsUri && (
                            <a
                              href={place.mapsUri}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline mt-1"
                            >
                              <span>View on Google Maps</span>
                              <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>

                        {allowEdit && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isDeleting}
                            className="border-none hover:scale-110 duration-200 transition-all p-1 h-auto"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeletPlace(place.id);
                            }}
                          >
                            <Trash className="h-4 w-4 text-red-500 dark:text-white" />
                          </Button>
                        )}
                      </li>
                    ))
                  )}
                </ol>
              </ScrollArea>
            </div>
          )}
        </div>
        <div className="w-full lg:w-1/2 p-2 h-[30rem]">
          <MapProvider isLoading={isLoading}>
            <TravelMap
              topPlacesToVisit={topPlaces}
              selectedPlace={selectedPlace ?? undefined}
            />
          </MapProvider>
        </div>
      </div>
    </SectionWrapper>
  );
};

export const SkeletonForTopPlacesToVisit = ({
  isMaps = false,
}: {
  isMaps?: boolean;
}) => {
  return (
    <div className="flex flex-col gap-1 justify-center items-center h-full">
      {isMaps ? (
        <div className="flex gap-2 justify-center items-center">
          <Loading />
          <p className="font-bold text-blue-500">Loading Maps</p>
        </div>
      ) : (
        <>
          <Skeleton className="h-full" />
          <Skeleton className="h-full" />
          <Skeleton className="h-full" />
          <Skeleton className="h-full" />
        </>
      )}
    </div>
  );
};

export default TopPlacesToVisit;
