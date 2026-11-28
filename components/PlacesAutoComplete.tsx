"use client";
import { Input } from "@/components/ui/input";
import {
  ChangeEvent,
  Dispatch,
  MouseEvent,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Loading } from "@/components/shared/Loading";
import { ControllerRenderProps, UseFormReturn } from "react-hook-form";
import { formSchemaType } from "@/components/NewPlanForm";
import { useMapsLibrary } from "@vis.gl/react-google-maps";

type PlacesAutoCompleteProps = {
  selectedFromList: boolean;
  setSelectedFromList: Dispatch<SetStateAction<boolean>>;
  form: UseFormReturn<formSchemaType, any, any>;
  field: ControllerRenderProps<formSchemaType, "placeName">;
};

// Modern Places API (New): AutocompleteSuggestion replaces deprecated AutocompleteService
const PlacesAutoComplete = ({
  form,
  field,
  selectedFromList,
  setSelectedFromList,
}: PlacesAutoCompleteProps) => {
  const [showResults, setShowResults] = useState(false);
  const [predictions, setPredictions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load the Places library (New) via @vis.gl/react-google-maps
  const placesLib = useMapsLibrary("places");

  // Refresh session token when placesLib becomes available
  useEffect(() => {
    if (!placesLib) return;
    sessionTokenRef.current =
      new placesLib.AutocompleteSessionToken();
  }, [placesLib]);

  const isEnglish = (text: string) => /^[A-Za-z0-9\s,.-]+$/.test(text);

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
            includedPrimaryTypes: ["(regions)"],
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

  const handleSelectItem = (
    e: MouseEvent<HTMLLIElement>,
    description: string
  ) => {
    e.stopPropagation();
    form.clearErrors("placeName");
    setShowResults(false);
    setSelectedFromList(true);
    form.setValue("placeName", description);
    setPredictions([]);
    // Reset session token after selection (session complete)
    if (placesLib) {
      sessionTokenRef.current =
        new placesLib.AutocompleteSessionToken();
    }
  };

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (!value) {
      field.onChange(value);
      setPredictions([]);
      setShowResults(false);
      return;
    }

    if (!isEnglish(value)) {
      form.setError("placeName", {
        message: "This tool supports only English as input as of now.",
        type: "custom",
      });
      return;
    }

    if (selectedFromList) {
      setSelectedFromList(false);
    }

    field.onChange(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value);
      setShowResults(true);
    }, 300);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Input
          type="text"
          placeholder="Search for your destination city..."
          onChange={handleSearch}
          onBlur={() => setShowResults(false)}
          value={field.value}
        />
        {isLoading && (
          <div className="absolute right-3 top-0 h-full flex items-center">
            <Loading className="w-6 h-6" />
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
                  onClick={(e) => handleSelectItem(e, description)}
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

export default PlacesAutoComplete;
