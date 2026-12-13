import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// GET /api/plans — get all plans for logged-in user
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const plans = await Plan.find({
      $or: [{ userId: user.id }, { sharedWith: user.id }],
    })
      .select("_id nameoftheplace imageUrl fromDate toDate userId sharedWith isPublished createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = plans.map((p: any) => ({
      ...p,
      _id: p._id.toString(),
      isSharedPlan: p.userId !== user.id,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("[GET /api/plans]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/plans — create a new plan
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { placeName, noOfDays, activityPreferences, fromDate, toDate, companion, isGeneratedUsingAI } = body;

    if (typeof placeName !== "string" || placeName.trim().length === 0) {
      return NextResponse.json({ error: "Valid placeName is required" }, { status: 400 });
    }

    await connectDB();

    const isAI = !!isGeneratedUsingAI;
    const state = !isAI;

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
      isGeneratedUsingAI: isAI,
      contentGenerationState: {
        imagination: state,
        abouttheplace: state,
        adventuresactivitiestodo: state,
        besttimetovisit: state,
        itinerary: state,
        localcuisinerecommendations: state,
        packingchecklist: state,
        topplacestovisit: state,
      },
      activityPreferences: activityPreferences ?? [],
      fromDate,
      toDate,
      companion,
      isPublished: false,
      sharedWith: [],
    });

    return NextResponse.json({ planId: plan._id.toString() }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/plans]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
