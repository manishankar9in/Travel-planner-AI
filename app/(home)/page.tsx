import { Suspense } from "react";
import Banner from "@/components/home/Banner";
import HowItWorks from "@/components/home/HowItWorks";
import PopularDestinations from "@/components/home/PopularDestinations";
import PublicPlans from "@/components/home/PublicPlans";
import GeneratePlanButton from "@/components/GeneratePlanButton";
import Link from "next/link";
import { Compass, Sparkles, Shield, Users } from "lucide-react";

function PublicPlansSkeleton() {
  return (
    <section className="py-16 md:py-24 bg-background w-full px-5 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="h-3 w-32 bg-sand/70 dark:bg-muted rounded mx-auto animate-pulse" />
          <div className="h-8 w-64 bg-sand/70 dark:bg-muted rounded mx-auto animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[270px] rounded-xl bg-sand/50 dark:bg-muted/60 animate-pulse"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="w-full flex flex-col items-center">
      {/* 1. Interactive Hero Banner */}
      <Banner />

      {/* 2. Destination Inspiration with Category Filter */}
      <PopularDestinations />

      {/* 3. How It Works & Built-in Toolkit */}
      <HowItWorks />

      {/* 4. Streamed Community Trips (non-blocking) */}
      <Suspense fallback={<PublicPlansSkeleton />}>
        <PublicPlans />
      </Suspense>

      {/* 5. Why Travelers Love It */}
      <section className="w-full py-16 md:py-20 bg-ivory dark:bg-background border-t border-sand dark:border-border/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="text-center mb-12">
            <span className="text-terracotta text-xs font-semibold uppercase tracking-widest">
              Built for Every Traveler
            </span>
            <h2 className="font-serif text-3xl md:text-4xl text-forest dark:text-ivory font-normal tracking-tight mt-2">
              Why Travelers Choose Travel Planner AI
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-start p-8 bg-card rounded-xl border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-forest/10 dark:bg-forest/25 text-forest dark:text-terracotta flex items-center justify-center mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground mb-2 font-normal">
                Tailored AI Schedules
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                Balanced morning, afternoon, and evening activities with local dishes and packing checklists customized for solo, couple, family, or group trips.
              </p>
            </div>

            <div className="flex flex-col items-start p-8 bg-card rounded-xl border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-terracotta/15 text-terracotta flex items-center justify-center mb-5">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground mb-2 font-normal">
                Real-Time Collaboration
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                Invite friends via email, co-edit itineraries, add custom stops on Google Maps, and keep shared expenses organized in any currency.
              </p>
            </div>

            <div className="flex flex-col items-start p-8 bg-card rounded-xl border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-forest/10 dark:bg-muted text-forest dark:text-terracotta flex items-center justify-center mb-5">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-foreground mb-2 font-normal">
                Free, Fast & Transparent
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                No hidden paywalls or locked itineraries. Create, customize, publish, and revisit your personal travel diary anytime.
              </p>
            </div>
          </div>

          {/* Closing CTA Banner */}
          <div className="mt-14 rounded-2xl bg-forest text-ivory p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
            <div className="space-y-2 text-center md:text-left">
              <span className="text-xs uppercase tracking-widest font-semibold text-terracotta">
                Ready for Takeoff
              </span>
              <h3 className="font-serif text-2xl md:text-3xl font-normal">
                Your next great journey starts with one click.
              </h3>
              <p className="text-sm text-ivory/80 max-w-lg">
                Create your personalized trip plan in seconds and share it with everyone coming along.
              </p>
            </div>
            <div className="shrink-0 bg-ivory rounded-lg p-1 shadow-md">
              <GeneratePlanButton />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="w-full border-t border-sand dark:border-border/60 py-10 bg-background">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-forest flex items-center justify-center text-terracotta">
              <Compass className="h-4 w-4" />
            </div>
            <span className="font-serif text-base tracking-tight text-forest dark:text-ivory">
              Travel Planner{" "}
              <span className="text-terracotta font-sans text-xs uppercase tracking-widest ml-1 font-semibold">
                AI
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 text-xs font-semibold uppercase tracking-wider">
            <Link href="/#popular-destinations" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              Destinations
            </Link>
            <Link href="/#how-it-works" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              How it works
            </Link>
            <Link href="/community-plans" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              Community Trips
            </Link>
            <Link href="/dashboard" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              Dashboard
            </Link>
          </div>

          <p className="text-xs text-muted-foreground font-sans">
            &copy; {new Date().getFullYear()} Travel Planner AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
