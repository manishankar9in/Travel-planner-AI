import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";

export const dynamic = "force-dynamic";

// GET /api/plans/public — fetch publicly published plans (no auth needed)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const companion = searchParams.get("companion");
    const rawLimit = parseInt(searchParams.get("limit") || "12", 10);
    const limit = Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 12, 1), 50);

    await connectDB();

    const query: Record<string, any> = { isPublished: true };
    if (companion) {
      query.companion = companion;
    }

    const plans = await Plan.find(query)
      .select("_id nameoftheplace imageUrl fromDate toDate companion isPublished createdAt")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(
      plans.map((p) => ({
        ...p,
        _id: p._id.toString(),
        isSharedPlan: false,
      }))
    );
  } catch (error) {
    console.error("[GET /api/plans/public]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
