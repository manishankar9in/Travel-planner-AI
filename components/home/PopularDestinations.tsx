"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Compass, Calendar, DollarSign, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export interface Destination {
  id: string;
  name: string;
  country: string;
  category: "Culture" | "Nature" | "Food & Art" | "Alpine";
  image: string;
  description: string;
  tag: string;
  bestTime: string;
  estDailyBudget: string;
}

export const POPULAR_DESTINATIONS: Destination[] = [
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
    description:
      "Ultra-modern skyscrapers meet historic temples, incredible street food, and vibrant districts.",
    tag: "Culture & Tech",
    bestTime: "March - May & Oct - Nov",
    estDailyBudget: "$120 - $200 / day",
  },
  {
    id: "paris",
    name: "Paris",
    country: "France",
    category: "Food & Art",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    description:
      "Iconic art, romantic boulevards, world-class bakeries, and timeless Parisian architecture.",
    tag: "Romance & Art",
    bestTime: "April - June & Sept - Oct",
    estDailyBudget: "$150 - $250 / day",
  },
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    category: "Nature",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    description:
      "Lush emerald rice terraces, serene spiritual sanctuaries, coastal surfing, and sunset beaches.",
    tag: "Relaxation & Nature",
    bestTime: "May - September",
    estDailyBudget: "$60 - $120 / day",
  },
  {
    id: "rome",
    name: "Rome",
    country: "Italy",
    category: "Food & Art",
    image:
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    description:
      "Ancient amphitheaters, cobblestone piazzas, rich culinary legacy, and breathtaking history.",
    tag: "History & Food",
    bestTime: "October - April",
    estDailyBudget: "$110 - $190 / day",
  },
  {
    id: "swiss-alps",
    name: "Interlaken & Alps",
    country: "Switzerland",
    category: "Alpine",
    image:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80",
    description:
      "Pristine turquoise lakes, snow-capped alpine peaks, scenic railways, and world-class hiking.",
    tag: "Alpine Adventure",
    bestTime: "June - August & Dec - Mar",
    estDailyBudget: "$180 - $300 / day",
  },
  {
    id: "barcelona",
    name: "Barcelona",
    country: "Spain",
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80",
    description:
      "Gaudí's surreal architectural marvels, lively tapas markets, Mediterranean breeze, and vibrant beaches.",
    tag: "Architecture & Coast",
    bestTime: "May - June & Sept - Oct",
    estDailyBudget: "$100 - $170 / day",
  },
];

const CATEGORIES = ["All", "Culture", "Food & Art", "Nature", "Alpine"] as const;

const PopularDestinations = () => {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const { openSignInPopupOrDirect, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const visibleDestinations = useMemo(() => {
    if (selectedCategory === "All") return POPULAR_DESTINATIONS;
    return POPULAR_DESTINATIONS.filter((d) => d.category === selectedCategory);
  }, [selectedCategory]);

  const handlePlanClick = () => {
    if (isLoading) return;
    if (!isAuthenticated) {
      openSignInPopupOrDirect();
      return;
    }
    router.push("/dashboard");
  };

  return (
    <section
      id="popular-destinations"
      className="w-full py-16 md:py-24 bg-background border-b border-sand dark:border-border/60"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-terracotta font-semibold text-xs uppercase tracking-widest mb-2">
              <Compass className="w-4 h-4" />
              <span>Destination Inspiration</span>
            </div>
            <h2 className="font-serif text-3xl md:text-4xl text-forest dark:text-ivory font-normal tracking-tight">
              Destinations Worth Discovering
            </h2>
            <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-xl font-sans">
              Explore top destinations by travel style and generate a customized multi-day plan with budget estimates.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase border transition-colors cursor-pointer",
                  selectedCategory === category
                    ? "bg-forest text-ivory border-forest shadow-sm"
                    : "bg-card text-charcoal/80 dark:text-ivory/80 border-sand dark:border-border hover:border-terracotta"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleDestinations.map((dest) => (
            <div
              key={dest.id}
              className="group relative flex flex-col rounded-xl overflow-hidden border border-sand dark:border-border/60 bg-card shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="relative h-52 w-full overflow-hidden">
                <Image
                  src={dest.image}
                  alt={`${dest.name}, ${dest.country}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-transparent" />
                <span className="absolute top-3 right-3 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-ivory/90 dark:bg-card/90 text-forest dark:text-terracotta border border-sand/60">
                  {dest.tag}
                </span>
                <div className="absolute bottom-3 left-4 text-ivory">
                  <h3 className="font-serif text-2xl font-normal leading-tight">
                    {dest.name}
                  </h3>
                  <p className="text-xs text-ivory/75 font-sans tracking-wider">{dest.country}</p>
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                  {dest.description}
                </p>

                <div className="space-y-1.5 text-xs text-muted-foreground/90 border-t border-sand dark:border-border/60 pt-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-terracotta shrink-0" />
                    <span>
                      Best time: <strong className="text-foreground font-medium">{dest.bestTime}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-forest dark:text-terracotta shrink-0" />
                    <span>
                      Est. budget: <strong className="text-foreground font-medium">{dest.estDailyBudget}</strong>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePlanClick}
                  className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-ivory bg-forest hover:bg-forest-hover transition-colors shadow-sm cursor-pointer"
                >
                  <span>Plan Trip to {dest.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-terracotta" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularDestinations;
