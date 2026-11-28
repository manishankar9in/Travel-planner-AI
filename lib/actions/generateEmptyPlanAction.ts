"use server";

import { formSchemaType } from "@/components/NewPlanForm";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";
import { getServerUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { differenceInDays } from "date-fns";
import { createApi } from "unsplash-js";
import { getFallbackPlanData } from "@/lib/openai/fallbackPlan";

export async function generateEmptyPlanAction(formData: formSchemaType) {
  const user = await getServerUser();
  if (!user) return null;

  const { placeName, activityPreferences, datesOfTravel, companion } = formData;
  const noOfDays = differenceInDays(datesOfTravel.to, datesOfTravel.from) + 1;

  await connectDB();

  let imageUrl: string | null = null;
  try {
    const accessKey = process.env.UNSPLASH_ACCESS_KEY;
    if (accessKey) {
      const unsplash = createApi({ accessKey });
      const cityName = placeName.split(/[,-]/)[0].trim();
      const res = await unsplash.search.getPhotos({ query: cityName, page: 1, perPage: 1 });
      imageUrl = res?.response?.results?.[0]?.urls?.regular ?? null;
    }
  } catch (e) {
    console.warn("Unsplash fetch failed:", e);
  }

  let fallback;
  try {
    fallback = await getFallbackPlanData({
      placeName,
      noOfDays,
      activityPreferences,
      companion,
    });
  } catch (err) {
    console.warn("Fallback plan generation error:", err);
  }

  const plan = await Plan.create({
    userId: user.id,
    nameoftheplace: placeName,
    userPrompt: `${noOfDays} days trip to ${placeName}`,
    abouttheplace: fallback?.abouttheplace ?? "",
    besttimetovisit: fallback?.besttimetovisit ?? "",
    adventuresactivitiestodo: fallback?.adventuresactivitiestodo ?? [],
    localcuisinerecommendations: fallback?.localcuisinerecommendations ?? [],
    packingchecklist: fallback?.packingchecklist ?? [],
    topplacestovisit: fallback?.topplacestovisit ?? [],
    itinerary: fallback?.itinerary ?? [],
    imageUrl,
    isGeneratedUsingAI: false,
    contentGenerationState: {
      imagination: !!imageUrl,
      abouttheplace: true,
      adventuresactivitiestodo: true,
      besttimetovisit: true,
      itinerary: true,
      localcuisinerecommendations: true,
      packingchecklist: true,
      topplacestovisit: true,
    },
    activityPreferences: activityPreferences ?? [],
    fromDate: datesOfTravel.from.getTime(),
    toDate: datesOfTravel.to.getTime(),
    companion,
    isPublished: false,
    sharedWith: [],
  });

  redirect(`/plans/${plan._id.toString()}/plan?isNewPlan=true`);
}