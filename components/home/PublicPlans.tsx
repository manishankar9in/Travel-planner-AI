import PlanCard from "@/components/dashboard/PlanCard";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";

const getCachedPublicPlans = unstable_cache(
  async () => {
    await connectDB();
    const rawPlans = await Plan.find({ isPublished: true })
      .select("_id nameoftheplace imageUrl fromDate toDate isPublished createdAt")
      .limit(8)
      .sort({ createdAt: -1 })
      .lean();
    return rawPlans.map((p: any) => ({ ...p, _id: p._id.toString() }));
  },
  ["home-public-plans"],
  { revalidate: 60 }
);

export default async function PublicPlans() {
  let plans: any[] = [];

  try {
    plans = await getCachedPublicPlans();
  } catch (e: any) {
    // Only log concise warning so offline/transient DNS doesn't spam stack traces
    console.warn("PublicPlans unavailable:", e?.code || e?.message || e);
    plans = [];
  }

  return (
    <section
      id="public-plans"
      className="py-16 md:py-24 bg-background w-full flex justify-center items-center px-5 sm:px-8 lg:px-12"
    >
      <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">
        <div className="text-center space-y-3">
          <span className="text-terracotta text-xs font-semibold uppercase tracking-widest">
            Community Adventures
          </span>
          <h2 className="font-serif text-3xl md:text-4xl text-forest dark:text-ivory font-normal tracking-tight">
            Explore Community Trips
          </h2>
          <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto font-sans">
            Browse real itineraries published by fellow travelers for instant route inspiration.
          </p>
        </div>

        {plans && plans.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-2">
            {plans.map((plan) => (
              <PlanCard key={plan._id} plan={plan} isPublic />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 rounded-xl border border-dashed border-sand dark:border-border/60 bg-card/50 text-center max-w-md mx-auto my-6">
            <p className="text-muted-foreground text-sm mb-5 font-sans">
              No community trips published yet. Be the first adventurer to share an AI-crafted itinerary!
            </p>
            <Link
              href="/dashboard"
              className="px-5 py-2.5 rounded-lg bg-forest hover:bg-forest-hover text-ivory text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
            >
              Plan Your Trip
            </Link>
          </div>
        )}

        <div className="flex justify-center pt-4">
          <Link
            href="/community-plans"
            className="inline-flex gap-2 justify-center items-center px-5 py-2.5 rounded-lg border border-sand dark:border-border text-xs font-semibold uppercase tracking-wider text-forest dark:text-terracotta hover:bg-sand/30 dark:hover:bg-muted transition-colors"
          >
            <span>View All Community Itineraries</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
