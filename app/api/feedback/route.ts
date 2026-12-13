import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Feedback } from "@/lib/db/models/Feedback";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const body = await req.json();
    const { label, message } = body;

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    await connectDB();

    const feedback = await Feedback.create({
      userId: user?.id || "anonymous",
      label: label || "other",
      message,
    });

    return NextResponse.json({ success: true, id: feedback._id.toString() });
  } catch (error) {
    console.error("[POST /api/feedback]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
