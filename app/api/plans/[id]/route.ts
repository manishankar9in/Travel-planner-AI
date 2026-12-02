import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";
import { createClient } from "@/lib/supabase/server";
import mongoose from "mongoose";

import { getFallbackPlanData } from "@/lib/openai/fallbackPlan";

// GET /api/plans/[id] — get a single plan
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 });
    }

    let plan = await Plan.findById(params.id).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    // Public plans don't require auth; private ones do
    const isOwner = user && plan.userId === user.id;
    const isShared = user && plan.sharedWith?.includes(user.id);
    const isPublic = plan.isPublished;

    if (!isOwner && !isShared && !isPublic) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Auto-heal plans where travel sections are empty or background generation timed out
    const isGenerating =
      plan.isGeneratedUsingAI &&
      plan.contentGenerationState &&
      Object.values(plan.contentGenerationState).some((v) => v === false);

    const isOlderThan5s =
      plan.createdAt &&
      Date.now() - new Date(plan.createdAt).getTime() > 5000;

    const hasEmptySections =
      !plan.abouttheplace ||
      !plan.besttimetovisit ||
      !plan.adventuresactivitiestodo ||
      plan.adventuresactivitiestodo.length === 0 ||
      !plan.localcuisinerecommendations ||
      plan.localcuisinerecommendations.length === 0 ||
      !plan.packingchecklist ||
      plan.packingchecklist.length === 0;

    if ((isGenerating && isOlderThan5s) || (!isGenerating && hasEmptySections)) {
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

      const healUpdates: Record<string, unknown> = {};
      if (!plan.abouttheplace) healUpdates.abouttheplace = fallback.abouttheplace;
      if (!plan.besttimetovisit) healUpdates.besttimetovisit = fallback.besttimetovisit;
      if (!plan.adventuresactivitiestodo || plan.adventuresactivitiestodo.length === 0)
        healUpdates.adventuresactivitiestodo = fallback.adventuresactivitiestodo;
      if (!plan.localcuisinerecommendations || plan.localcuisinerecommendations.length === 0)
        healUpdates.localcuisinerecommendations = fallback.localcuisinerecommendations;
      if (!plan.packingchecklist || plan.packingchecklist.length === 0)
        healUpdates.packingchecklist = fallback.packingchecklist;
      if (!plan.itinerary || plan.itinerary.length === 0)
        healUpdates.itinerary = fallback.itinerary;
      if (!plan.topplacestovisit || plan.topplacestovisit.length === 0)
        healUpdates.topplacestovisit = fallback.topplacestovisit;

      healUpdates["contentGenerationState.abouttheplace"] = true;
      healUpdates["contentGenerationState.besttimetovisit"] = true;
      healUpdates["contentGenerationState.adventuresactivitiestodo"] = true;
      healUpdates["contentGenerationState.localcuisinerecommendations"] = true;
      healUpdates["contentGenerationState.packingchecklist"] = true;
      healUpdates["contentGenerationState.itinerary"] = true;
      healUpdates["contentGenerationState.topplacestovisit"] = true;
      healUpdates["contentGenerationState.imagination"] = true;

      const healed = await Plan.findByIdAndUpdate(params.id, { $set: healUpdates }, { returnDocument: "after" }).lean();
      if (healed) plan = healed;
    }

    return NextResponse.json({
      ...plan,
      _id: plan._id.toString(),
      isSharedPlan: !isOwner && isShared,
    });
  } catch (error) {
    console.error("[GET /api/plans/[id]]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PATCH /api/plans/[id] — update a plan
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 });
    }

    const plan = await Plan.findById(params.id);
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

    // Validate destination and attractions before publishing
    const isPublishing =
      body.isPublished === true ||
      (body.key === "isPublished" && body.data === true);

    if (isPublishing) {
      const hasDestination =
        typeof plan.nameoftheplace === "string" &&
        plan.nameoftheplace.trim().length > 0;
      const hasAttractions =
        (Array.isArray(plan.topplacestovisit) && plan.topplacestovisit.length > 0) ||
        (Array.isArray(plan.itinerary) && plan.itinerary.length > 0);

      if (!hasDestination || !hasAttractions) {
        return NextResponse.json(
          {
            error:
              "Cannot publish an incomplete travel plan. Please ensure destination and attraction information are available before publishing.",
          },
          { status: 400 }
        );
      }
    }

    let updateQuery: any = { $set: body };
    if (body.newPlace) {
      updateQuery = { $push: { topplacestovisit: body.newPlace } };
    } else if (body.itineraryDay || body.newItineraryDay) {
      updateQuery = { $push: { itinerary: body.itineraryDay || body.newItineraryDay } };
    } else if (body.deleteDay) {
      updateQuery = { $pull: { itinerary: { title: body.deleteDay } } };
    } else if (body.key !== undefined && body.data !== undefined) {
      updateQuery = { $set: { [body.key]: body.data } };
    }

    const updated = await Plan.findByIdAndUpdate(params.id, updateQuery, { returnDocument: "after" }).lean();

    return NextResponse.json({ ...updated, _id: updated!._id.toString() });
  } catch (error) {
    console.error("[PATCH /api/plans/[id]]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/plans/[id] — delete a plan
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    const plan = await Plan.findById(params.id);
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    if (plan.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await Plan.findByIdAndDelete(params.id);

    // Also delete related expenses
    const { Expense } = await import("@/lib/db/models/Expense");
    await Expense.deleteMany({ planId: params.id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/plans/[id]]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
