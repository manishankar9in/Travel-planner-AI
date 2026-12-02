"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Compass,
  Sparkles,
  MapPin,
  ArrowRight,
  Calendar,
  Sun,
  Utensils,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HERO_PREVIEWS = [
  {
    id: "kyoto",
    city: "Kyoto, Japan",
    days: "5 Days",
    budget: "$140/day",
    weather: "18°C Crisp Autumn",
    image:
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80",
    highlights: [
      { time: "Morning", title: "Fushimi Inari Shrine at dawn" },
      { time: "Afternoon", title: "Nishiki Market street food walk" },
      { time: "Evening", title: "Gion lantern-lit alley stroll" },
    ],
  },
  {
    id: "bali",
    city: "Ubud & Bali",
    days: "6 Days",
    budget: "$85/day",
    weather: "28°C Sunny Breeze",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80",
    highlights: [
      { time: "Morning", title: "Tegallalang rice terrace sunrise" },
      { time: "Afternoon", title: "Tirta Empul water temple visit" },
      { time: "Evening", title: "Jimbaran Bay seafood dinner" },
    ],
  },
  {
    id: "alps",
    city: "Interlaken, Alps",
    days: "4 Days",
    budget: "$210/day",
    weather: "12°C Alpine Clear",
    image:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80",
    highlights: [
      { time: "Morning", title: "Scenic cogwheel train to Lauterbrunnen" },
      { time: "Afternoon", title: "Lake Brienz turquoise boat cruise" },
      { time: "Evening", title: "Swiss fondue & mountain chalet" },
    ],
  },
];

const QUICK_CHIPS = ["Tokyo", "Paris", "Bali", "Rome", "Swiss Alps", "Barcelona"];

const Banner = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [destinationInput, setDestinationInput] = useState("");
  const { openSignInPopupOrDirect, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const current = HERO_PREVIEWS[activeIndex];

  const handlePlanLaunch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading) return;
    if (!isAuthenticated) {
      openSignInPopupOrDirect();
      return;
    }
    router.push("/dashboard");
  };

  return (
    <section className="relative w-full overflow-hidden bg-background border-b border-sand dark:border-border/60 py-12 md:py-20">
      {/* Subtle static ambient backdrop (no heavy blur animations) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-terracotta/10 dark:bg-terracotta/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-forest/5 dark:bg-forest/15"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Copy + Interactive Quick Launcher */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sand/70 dark:bg-card border border-sand dark:border-border text-forest dark:text-ivory text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-terracotta" />
              <span>Smart AI Trip Planner &bull; 100% Free</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-forest dark:text-ivory font-normal tracking-tight leading-[1.08]">
              Plan unforgettable trips{" "}
              <span className="italic text-terracotta">in seconds</span>, not weeks.
            </h1>

            <p className="text-base sm:text-lg text-charcoal/80 dark:text-ivory/80 font-sans max-w-xl leading-relaxed">
              Get a complete day-by-day itinerary with verified landmarks, interactive maps,
              local food picks, weather forecasts, and a shared expense tracker—all in one place.
            </p>

            {/* Interactive Destination Quick-Start Bar */}
            <form
              onSubmit={handlePlanLaunch}
              className="w-full max-w-xl flex flex-col sm:flex-row gap-2.5 p-2 rounded-xl bg-card border border-sand dark:border-border shadow-md"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
                <MapPin className="w-4 h-4 text-terracotta shrink-0" />
                <input
                  type="text"
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  placeholder="Where would you like to go? (e.g. Tokyo, Paris)"
                  aria-label="Destination idea"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                className="px-6 py-3 h-auto bg-forest hover:bg-forest-hover text-ivory font-semibold text-xs tracking-wider uppercase rounded-lg shadow-sm transition-colors cursor-pointer shrink-0 flex items-center gap-2"
              >
                <span>{isAuthenticated ? "Open Dashboard" : "Plan My Trip"}</span>
                <ArrowRight className="w-3.5 h-3.5 text-terracotta" />
              </Button>
            </form>

            {/* Quick Destination Chips + Secondary Link */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground font-medium mr-1">Popular:</span>
              {QUICK_CHIPS.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setDestinationInput(city)}
                  className={cn(
                    "px-3 py-1 rounded-full border transition-colors cursor-pointer font-medium",
                    destinationInput === city
                      ? "bg-forest text-ivory border-forest"
                      : "bg-card/80 text-charcoal/80 dark:text-ivory/80 border-sand dark:border-border hover:border-terracotta"
                  )}
                >
                  {city}
                </button>
              ))}
              <Link
                href="/community-plans"
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest dark:text-terracotta hover:underline underline-offset-4 py-1"
              >
                <span>Browse Community Trips</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Key Value Highlights */}
            <div className="pt-4 border-t border-sand dark:border-border/60 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest dark:text-terracotta shrink-0" />
                <span className="text-xs font-medium text-foreground">Verified Places</span>
              </div>
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-terracotta shrink-0" />
                <span className="text-xs font-medium text-foreground">Live Weather</span>
              </div>
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-forest dark:text-terracotta shrink-0" />
                <span className="text-xs font-medium text-foreground">Local Cuisine</span>
              </div>
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-terracotta shrink-0" />
                <span className="text-xs font-medium text-foreground">Expense Tracker</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Live Itinerary Preview Card */}
          <div className="lg:col-span-5">
            <div className="mx-auto w-full max-w-md rounded-xl overflow-hidden border border-sand dark:border-border bg-card shadow-xl">
              {/* Destination Switcher Tabs */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-ivory dark:bg-muted/40 border-b border-sand dark:border-border">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-terracotta" />
                  Live Trip Preview
                </span>
                <div className="flex gap-1">
                  {HERO_PREVIEWS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer",
                        activeIndex === idx
                          ? "bg-forest text-ivory"
                          : "text-muted-foreground hover:text-foreground hover:bg-sand/50 dark:hover:bg-muted"
                      )}
                    >
                      {item.id === "alps" ? "Alps" : item.id.charAt(0).toUpperCase() + item.id.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Header */}
              <div className="relative h-56 w-full overflow-hidden">
                <Image
                  src={current.image}
                  alt={current.city}
                  fill
                  priority
                  className="object-cover transition-transform duration-500"
                  sizes="(max-width: 1024px) 100vw, 420px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-ivory">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-semibold text-terracotta">
                      {current.days} &bull; {current.budget}
                    </span>
                    <h2 className="font-serif text-2xl font-normal leading-tight">
                      {current.city}
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-charcoal/70 border border-white/15 text-[11px] font-medium">
                    {current.weather}
                  </span>
                </div>
              </div>

              {/* Day 1 Sample Schedule */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold uppercase tracking-wider text-forest dark:text-terracotta flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Day 1 Sample Schedule
                  </span>
                  <span>AI Curated</span>
                </div>
                <div className="space-y-2">
                  {current.highlights.map((h) => (
                    <div
                      key={h.time}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-ivory/70 dark:bg-muted/40 border border-sand/70 dark:border-border/60"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta w-16 shrink-0">
                        {h.time}
                      </span>
                      <span className="text-xs font-medium text-foreground truncate">
                        {h.title}
                      </span>
                    </div>
                  ))}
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
