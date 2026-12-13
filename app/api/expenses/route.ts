import mongoose from "mongoose";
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
    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return NextResponse.json({ error: "Valid planId required" }, { status: 400 });
    }

    await connectDB();

    const plan = await Plan.findById(planId).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const expenses = await Expense.find({ planId }).sort({ date: -1 }).lean();
    const accessMap = new Map<string, string>();
    for (const entry of plan.sharedAccess ?? []) {
      accessMap.set(entry.userId, entry.name || entry.email || entry.userId);
    }
    accessMap.set(user.id, user.user_metadata?.full_name || user.email || "You");

    return NextResponse.json(
      expenses.map((e) => ({
        ...e,
        _id: e._id.toString(),
        whoSpent: accessMap.get(e.userId) || "Collaborator",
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
    const { planId, category, amount, currency, description, purpose, date, userId: spentByUserId } = body;

    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return NextResponse.json({ error: "Valid planId required" }, { status: 400 });
    }
    if (typeof category !== "string" || !category.trim()) {
      return NextResponse.json({ error: "Valid category required" }, { status: 400 });
    }
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
      return NextResponse.json({ error: "Valid non-negative amount required" }, { status: 400 });
    }

    await connectDB();

    const plan = await Plan.findById(planId).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const validSpenderId =
      spentByUserId &&
      (spentByUserId === plan.userId || plan.sharedWith?.includes(spentByUserId))
        ? spentByUserId
        : user.id;

    const expense = await Expense.create({
      planId,
      userId: validSpenderId,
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

// PATCH /api/expenses — update an existing expense
export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { id, planId, category, amount, currency, description, purpose, date, userId: spentByUserId } = body;
    if (
      !id ||
      !planId ||
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(planId)
    ) {
      return NextResponse.json({ error: "Valid id and planId required" }, { status: 400 });
    }
    if (typeof category !== "string" || !category.trim()) {
      return NextResponse.json({ error: "Valid category required" }, { status: 400 });
    }
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
      return NextResponse.json({ error: "Valid non-negative amount required" }, { status: 400 });
    }

    await connectDB();

    const plan = await Plan.findById(planId).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const validSpenderId =
      spentByUserId &&
      (spentByUserId === plan.userId || plan.sharedWith?.includes(spentByUserId))
        ? spentByUserId
        : user.id;

    const updated = await Expense.findOneAndUpdate(
      { _id: id, planId },
      {
        $set: {
          userId: validSpenderId,
          category: category.trim(),
          amount,
          currency: currency ?? "USD",
          description: description || purpose || "",
          date: date ?? Date.now(),
        },
      },
      { returnDocument: "after" }
    ).lean();

    if (!updated) return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    return NextResponse.json({ ...updated, _id: updated._id.toString() });
  } catch (error) {
    console.error("[PATCH /api/expenses]", error);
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
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Valid expense id required" }, { status: 400 });
    }

    await connectDB();

    const expense = await Expense.findById(id).lean();
    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    const plan = await Plan.findById(expense.planId).lean();
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const hasAccess = plan.userId === user.id || plan.sharedWith?.includes(user.id);
    if (!hasAccess) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await Expense.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/expenses]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
