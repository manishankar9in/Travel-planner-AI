"use client";

import GeneratePlanButton from "@/components/GeneratePlanButton";
import Link from "next/link";
import Image from "next/image";
import { Compass, Sparkles, MapPin, ArrowRight } from "lucide-react";
import { GeneratePlanDrawerWithDialog } from "@/components/shared/DrawerWithDialogGeneric";

const Banner = () => {
  return (
    <section className="w-full bg-background border-b border-sand dark:border-border/60 py-12 md:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Editorial Headline & Copy */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/60 dark:bg-card border border-sand dark:border-border text-forest dark:text-ivory text-xs font-semibold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5 text-terracotta" />
              <span>Boutique Travel Intelligence</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-forest dark:text-ivory font-normal tracking-tight leading-[1.12]">
              Curated journeys, <br className="hidden sm:inline" />
              <span className="italic font-normal text-terracotta">thoughtfully</span> paced.
            </h1>

            <p className="text-base sm:text-lg text-charcoal/80 dark:text-ivory/80 font-sans max-w-xl leading-relaxed">
              Move beyond generic lists. Receive tailored multi-day itineraries grounded in verified local places, regional food traditions, and realistic daily schedules.
            </p>

            {/* Quick Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <GeneratePlanButton />
              <Link
                href="/community-plans"
                className="px-5 py-3 h-auto text-xs uppercase tracking-wider font-semibold text-forest dark:text-ivory bg-transparent hover:bg-sand/40 border border-sand dark:border-border rounded-md transition-all flex items-center gap-2"
              >
                <span>Browse Itineraries</span>
                <ArrowRight className="w-3.5 h-3.5 text-terracotta" />
              </Link>
            </div>

            {/* Editorial Feature Checklist */}
            <div className="pt-4 border-t border-sand dark:border-border/60 grid grid-cols-2 sm:grid-cols-3 gap-4 w-full">
              <div className="space-y-0.5">
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Places</span>
                <p className="text-xs font-medium text-forest dark:text-ivory">Google Verified</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Weather</span>
                <p className="text-xs font-medium text-forest dark:text-ivory">Real-Time Forecasts</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Itinerary</span>
                <p className="text-xs font-medium text-forest dark:text-ivory">Morning to Evening</p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Visual Composition */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto w-full max-w-md">
              {/* Primary Photo Card */}
              <div className="relative h-[380px] sm:h-[440px] w-full rounded-lg overflow-hidden border border-sand dark:border-border/60 shadow-xl bg-card">
                <Image
                  src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=85"
                  alt="Kyoto Japan"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
                
                {/* Floating Editorial Note Card */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-md bg-ivory/95 dark:bg-card/95 backdrop-blur-md border border-sand/80 dark:border-border shadow-md">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest font-semibold text-terracotta">
                        Featured Itinerary
                      </span>
                      <h4 className="font-serif text-lg text-forest dark:text-ivory font-normal">
                        Autumn in Kyoto & Arashiyama
                      </h4>
                      <p className="text-xs text-charcoal/70 dark:text-ivory/70 mt-0.5">
                        5 Days &bull; Cultural Heritage & Culinary Trails
                      </p>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded bg-sand/60 dark:bg-muted text-forest dark:text-ivory">
                      Bespoke
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Banner;
