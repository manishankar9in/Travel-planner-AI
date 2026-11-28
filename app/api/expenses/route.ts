import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Expense } from "@/lib/db/models/Expense";
import { Plan } from "@/lib/db/models/Plan";
import { createClient } from "@/lib/supabase/server";

// GET /api/expenses?planId=xxx
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const planId = req.nextUrl.searchParams.get("planId");
    if (!planId) return NextResponse.json({ error: "planId required" }, { status: 400 });

    await connectDB();

    const plan = await Plan.findById(planId).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const expenses = await Expense.find({ planId }).sort({ date: -1 }).lean();
    return NextResponse.json(
      expenses.map((e) => ({
        ...e,
        _id: e._id.toString(),
        whoSpent: user.user_metadata?.full_name || user.email || "You",
      }))
    );
  } catch (error) {
    console.error("[GET /api/expenses]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/expenses — add a new expense
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { planId, category, amount, currency, description, purpose, date } = body;

    await connectDB();

    const plan = await Plan.findById(planId).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const expense = await Expense.create({
      planId,
      userId: user.id,
      category,
      amount,
      currency: currency ?? "USD",
      description: description || purpose || "",
      date: date ?? Date.now(),
    });

    return NextResponse.json({ ...expense.toObject(), _id: expense._id.toString() }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/expenses]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/expenses?id=xxx
export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    await connectDB();
    await Expense.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/expenses]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
