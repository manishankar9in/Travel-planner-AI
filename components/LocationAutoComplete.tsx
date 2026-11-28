"use client";
import { Input } from "@/components/ui/input";
import { ChangeEvent, MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Loading } from "@/components/shared/Loading";
import { addPlaceToVisit } from "@/lib/planClient";
import { Search } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useMapsLibrary } from "@vis.gl/react-google-maps";

type LocationAutoCompletePropType = {
  planId: string;
  addNewPlaceToTopPlaces: (lat: number, lng: number, placeName: string) => void;
};

// Modern Places API (New): AutocompleteSuggestion + Place.fetchFields replace
// deprecated PlacesService / AutocompleteService (disabled March 1, 2025)
const LocationAutoComplete = ({
  planId,
  addNewPlaceToTopPlaces,
}: LocationAutoCompletePropType) => {
  const [showResults, setShowResults] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [predictions, setPredictions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load the Places library (New) via @vis.gl/react-google-maps
  const placesLib = useMapsLibrary("places");

  // Create a fresh session token when placesLib loads
  useEffect(() => {
    if (!placesLib) return;
    sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
  }, [placesLib]);

  const fetchSuggestions = useCallback(
    async (input: string) => {
      if (!placesLib || !input) {
        setPredictions([]);
        return;
      }
      setIsLoading(true);
      try {
        // AutocompleteSuggestion.fetchAutocompleteSuggestions — Places API (New)
        const { suggestions } =
          await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input,
            sessionToken: sessionTokenRef.current ?? undefined,
          });
        setPredictions(suggestions);
      } catch (err) {
        console.error("Autocomplete fetch error:", err);
        setPredictions([]);
      } finally {
        setIsLoading(false);
      }
    },
    [placesLib]
  );

  const handleSelectItem = async (
    e: MouseEvent<HTMLLIElement>,
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    e.stopPropagation();
    setShowResults(false);
    setIsSaving(true);

    const { dismiss } = toast({ description: "Adding the selected place!" });

    try {
      // Place.fetchFields — Places API (New) replacement for PlacesService.getDetails
      const place = suggestion.placePrediction?.toPlace();
      if (!place) throw new Error("No place reference");

      await place.fetchFields({
        fields: ["location", "displayName"],
      });

      const lat = place.location?.lat();
      const lng = place.location?.lng();
      const name = place.displayName;

      if (lat == null || lng == null || !name) {
        throw new Error("Incomplete place details");
      }

      await addPlaceToVisit(planId, name, lat, lng);
      setSearchQuery("");
      addNewPlaceToTopPlaces(lat, lng, name);
    } catch (err) {
      console.error("Place details error:", err);
      toast({ description: "Failed to add place. Please try again." });
    } finally {
      setIsSaving(false);
      dismiss();
      setPredictions([]);
      // Reset session token after selection completes
      if (placesLib) {
        sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
      }
    }
  };

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchSuggestions(value);
        setShowResults(true);
      }, 300);
    } else {
      setPredictions([]);
      setShowResults(false);
    }
  };

  return (
    <div className="relative">
      <div className="relative ">
        <Input
          disabled={isSaving}
          type="text"
          className="font-light h-12"
          placeholder="Search new location"
          onChange={handleSearch}
          value={searchQuery}
          onBlur={() => setShowResults(false)}
        />
        {isLoading ? (
          <div className="absolute right-3 top-0 h-full flex items-center">
            <Loading className="w-6 h-6" />
          </div>
        ) : (
          <div className="absolute right-3 top-0 h-full flex items-center">
            <Search className="w-4 h-4" />
          </div>
        )}
      </div>
      {showResults && predictions.length > 0 && (
        <div
          className="absolute w-full
        mt-2 shadow-md rounded-xl p-1 bg-background max-h-80 overflow-auto
        z-50"
          onMouseDown={(e) => e.preventDefault()}
        >
          <ul
            className="w-full flex flex-col gap-2"
            onMouseDown={(e) => e.preventDefault()}
          >
            {predictions.map((item) => {
              const description =
                item.placePrediction?.text?.text ?? "";
              const placeId = item.placePrediction?.placeId ?? "";
              return (
                <li
                  className="cursor-pointer
                border-b 
                flex justify-between items-center
                hover:bg-muted hover:rounded-lg
                px-1 py-2 text-sm"
                  onClick={(e) => handleSelectItem(e, item)}
                  key={placeId}
                >
                  {description}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LocationAutoComplete;
