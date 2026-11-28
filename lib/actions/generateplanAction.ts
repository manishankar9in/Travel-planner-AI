"use server";

import { formSchemaType } from "@/components/NewPlanForm";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";
import { getServerUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { differenceInDays } from "date-fns";
import { generatebatch1, generatebatch2, generatebatch3 } from "@/lib/openai";
import { getFallbackPlanData } from "@/lib/openai/fallbackPlan";
import { createApi } from "unsplash-js";

export async function generatePlanAction(formData: formSchemaType) {
  const user = await getServerUser();
  if (!user) return null;

  const { placeName, activityPreferences, datesOfTravel, companion } = formData;
  const noOfDays = differenceInDays(datesOfTravel.to, datesOfTravel.from) + 1;

  await connectDB();

  const plan = await Plan.create({
    userId: user.id,
    nameoftheplace: placeName,
    userPrompt: `${noOfDays} days trip to ${placeName}`,
    abouttheplace: "",
    besttimetovisit: "",
    adventuresactivitiestodo: [],
    localcuisinerecommendations: [],
    packingchecklist: [],
    topplacestovisit: [],
    itinerary: [],
    imageUrl: null,
    isGeneratedUsingAI: true,
    contentGenerationState: {
      imagination: false,
      abouttheplace: false,
      adventuresactivitiestodo: false,
      besttimetovisit: false,
      itinerary: false,
      localcuisinerecommendations: false,
      packingchecklist: false,
      topplacestovisit: false,
    },
    activityPreferences: activityPreferences ?? [],
    fromDate: datesOfTravel.from.getTime(),
    toDate: datesOfTravel.to.getTime(),
    companion,
    isPublished: false,
    sharedWith: [],
  });

  const planId = plan._id.toString();

  // Kick off OpenAI batches in the background
  (async () => {
    try {
      await connectDB();
      const fallback = await getFallbackPlanData({
        placeName,
        noOfDays,
        activityPreferences: plan.activityPreferences,
        companion: plan.companion,
        userPrompt: plan.userPrompt,
      });

      const [batch1, batch2, batch3] = await Promise.allSettled([
        generatebatch1(plan.userPrompt),
        generatebatch2({
          userPrompt: plan.userPrompt,
          activityPreferences: plan.activityPreferences,
          companion: plan.companion,
          fromDate: plan.fromDate,
          toDate: plan.toDate,
        }),
        generatebatch3({
          userPrompt: plan.userPrompt,
          activityPreferences: plan.activityPreferences,
          companion: plan.companion,
          fromDate: plan.fromDate,
          toDate: plan.toDate,
          verifiedAttractions: fallback.topplacestovisit,
        }),
      ]);

      const updates: Record<string, unknown> = {};

      if (batch1.status === "fulfilled" && batch1.value) {
        try {
          const args = batch1.value.choices[0]?.message?.function_call?.arguments;
          const parsed = args ? JSON.parse(args) : null;
          updates.abouttheplace = parsed?.abouttheplace || fallback.abouttheplace;
          updates.besttimetovisit = parsed?.besttimetovisit || fallback.besttimetovisit;
        } catch {
          updates.abouttheplace = fallback.abouttheplace;
          updates.besttimetovisit = fallback.besttimetovisit;
        }
      } else {
        updates.abouttheplace = fallback.abouttheplace;
        updates.besttimetovisit = fallback.besttimetovisit;
      }
      updates["contentGenerationState.abouttheplace"] = true;
      updates["contentGenerationState.besttimetovisit"] = true;

      if (batch2.status === "fulfilled" && batch2.value) {
        try {
          const args = batch2.value.choices[0]?.message?.function_call?.arguments;
          const parsed = args ? JSON.parse(args) : null;
          updates.adventuresactivitiestodo =
            parsed?.adventuresactivitiestodo || fallback.adventuresactivitiestodo;
          updates.localcuisinerecommendations =
            parsed?.localcuisinerecommendations || fallback.localcuisinerecommendations;
          updates.packingchecklist =
            parsed?.packingchecklist || fallback.packingchecklist;
        } catch {
          updates.adventuresactivitiestodo = fallback.adventuresactivitiestodo;
          updates.localcuisinerecommendations = fallback.localcuisinerecommendations;
          updates.packingchecklist = fallback.packingchecklist;
        }
      } else {
        updates.adventuresactivitiestodo = fallback.adventuresactivitiestodo;
        updates.localcuisinerecommendations = fallback.localcuisinerecommendations;
        updates.packingchecklist = fallback.packingchecklist;
      }
      updates["contentGenerationState.adventuresactivitiestodo"] = true;
      updates["contentGenerationState.localcuisinerecommendations"] = true;
      updates["contentGenerationState.packingchecklist"] = true;

      if (batch3.status === "fulfilled" && batch3.value) {
        try {
          const args = batch3.value.choices[0]?.message?.function_call?.arguments;
          const parsed = args ? JSON.parse(args) : null;
          updates.itinerary =
            parsed?.itinerary && parsed.itinerary.length > 0
              ? parsed.itinerary
              : fallback.itinerary;
          updates.topplacestovisit =
            parsed?.topplacestovisit && parsed.topplacestovisit.length > 0
              ? parsed.topplacestovisit
              : fallback.topplacestovisit;
        } catch {
          updates.itinerary = fallback.itinerary;
          updates.topplacestovisit = fallback.topplacestovisit;
        }
      } else {
        updates.itinerary = fallback.itinerary;
        updates.topplacestovisit = fallback.topplacestovisit;
      }
      updates["contentGenerationState.itinerary"] = true;
      updates["contentGenerationState.topplacestovisit"] = true;

      // Unsplash image
      try {
        const accessKey = process.env.UNSPLASH_ACCESS_KEY;
        if (accessKey) {
          const unsplash = createApi({ accessKey });
          const cityName = placeName.split(/[,-]/)[0].trim();
          const res = await unsplash.search.getPhotos({
            query: cityName,
            page: 1,
            perPage: 1,
          });
          const imgUrl = res?.response?.results?.[0]?.urls?.regular;
          if (imgUrl) {
            updates.imageUrl = imgUrl;
          }
        }
      } catch (e) {
        console.warn("Unsplash fetch failed:", e);
      }
      updates["contentGenerationState.imagination"] = true;

      await Plan.findByIdAndUpdate(planId, { $set: updates });
    } catch (e) {
      console.error("AI plan generation error:", e);
      const fallback = await getFallbackPlanData({
        placeName,
        noOfDays,
        activityPreferences: plan.activityPreferences,
        companion: plan.companion,
        userPrompt: plan.userPrompt,
      });

      await Plan.findByIdAndUpdate(planId, {
        $set: {
          abouttheplace: fallback.abouttheplace,
          besttimetovisit: fallback.besttimetovisit,
          adventuresactivitiestodo: fallback.adventuresactivitiestodo,
          localcuisinerecommendations: fallback.localcuisinerecommendations,
          packingchecklist: fallback.packingchecklist,
          topplacestovisit: fallback.topplacestovisit,
          itinerary: fallback.itinerary,
          "contentGenerationState.abouttheplace": true,
          "contentGenerationState.besttimetovisit": true,
          "contentGenerationState.adventuresactivitiestodo": true,
          "contentGenerationState.localcuisinerecommendations": true,
          "contentGenerationState.packingchecklist": true,
          "contentGenerationState.itinerary": true,
          "contentGenerationState.topplacestovisit": true,
          "contentGenerationState.imagination": true,
        },
      });
    }
  })();

  redirect(`/plans/${planId}/plan?isNewPlan=true`);
}
