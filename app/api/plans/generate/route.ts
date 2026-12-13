import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";
import { createClient } from "@/lib/supabase/server";
import { generatebatch1, generatebatch2, generatebatch3 } from "@/lib/openai";
import { getFallbackPlanData } from "@/lib/openai/fallbackPlan";
import { createApi } from "unsplash-js";

// POST /api/plans/generate — generate an AI plan
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { planId } = body;

    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return NextResponse.json({ error: "Valid planId required" }, { status: 400 });
    }

    await connectDB();

    const plan = await Plan.findById(planId);
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    if (plan.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const noOfDays =
      plan.fromDate && plan.toDate
        ? Math.round((plan.toDate - plan.fromDate) / (1000 * 60 * 60 * 24)) + 1
        : 3;

    const fallback = await getFallbackPlanData({
      placeName: plan.nameoftheplace,
      noOfDays,
      activityPreferences: plan.activityPreferences,
      companion: plan.companion,
      userPrompt: plan.userPrompt,
    });

    // Run all 3 AI batches in parallel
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

    // Fetch Unsplash image
    try {
      const accessKey = process.env.UNSPLASH_ACCESS_KEY;
      if (accessKey) {
        const unsplash = createApi({ accessKey });
        const cityName = plan.nameoftheplace.split(/[,-]/)[0].trim();
        const res = await unsplash.search.getPhotos({ query: cityName, page: 1, perPage: 1 });
        const imgUrl = res?.response?.results?.[0]?.urls?.regular;
        if (imgUrl) {
          updates.imageUrl = imgUrl;
        }
      }
    } catch (e) {
      console.warn("Unsplash fetch failed:", e);
    }
    updates["contentGenerationState.imagination"] = true;

    const updatedPlan = await Plan.findByIdAndUpdate(
      planId,
      { $set: updates },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({ ...updatedPlan, _id: updatedPlan!._id.toString() });
  } catch (error) {
    console.error("[POST /api/plans/generate]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
