import {
  fetchDestinationProfile,
  generateVerifiedItinerary,
  VerifiedPlace,
} from "@/lib/places/verifiedPlaces";

export interface FallbackPlanParams {
  placeName: string;
  noOfDays?: number;
  activityPreferences?: string[];
  companion?: string;
  userPrompt?: string;
  verifiedAttractions?: VerifiedPlace[];
}

/**
 * Generates verified, authentic travel data grounded in real places and actual geographical data.
 * NEVER invents fake places or creates generic repeating itineraries.
 */
export async function getFallbackPlanData({
  placeName,
  noOfDays = 3,
  activityPreferences = [],
  companion,
  verifiedAttractions,
}: FallbackPlanParams) {
  const days = Math.max(1, Math.min(Number(noOfDays) || 3, 14));

  // Fetch verified profile and attractions
  const profile = await fetchDestinationProfile(placeName);
  const attractions =
    verifiedAttractions && verifiedAttractions.length > 0
      ? verifiedAttractions
      : profile.verifiedAttractions;

  const itinerary = generateVerifiedItinerary({
    placeName,
    noOfDays: days,
    attractions,
    companion,
    activityPreferences,
  });

  return {
    abouttheplace: profile.abouttheplace,
    besttimetovisit: profile.besttimetovisit,
    adventuresactivitiestodo: profile.adventuresactivitiestodo,
    localcuisinerecommendations: profile.localcuisinerecommendations,
    packingchecklist: profile.packingchecklist,
    topplacestovisit: attractions,
    itinerary,
  };
}
