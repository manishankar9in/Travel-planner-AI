import Banner from "@/components/home/Banner";
import HowItWorks from "@/components/home/HowItWorks";
import PopularDestinations from "@/components/home/PopularDestinations";
import PublicPlans from "@/components/home/PublicPlans";
import Link from "next/link";
import { MapPinIcon, Compass, Sparkles, Shield, Heart } from "lucide-react";

export default function Home() {
  return (
    <div className="w-full flex flex-col items-center">
      {/* 1. Hero Banner */}
      <Banner />

      {/* 2. Destination Inspiration & Popular Spots */}
      <PopularDestinations />

      {/* 3. How It Works: 3 Simple Steps */}
      <HowItWorks />

      {/* 4. Community Trips & Saved Itineraries */}
      <PublicPlans />

      {/* 5. Features Summary & Trust Badges */}
      <section className="w-full py-20 bg-ivory dark:bg-background border-t border-sand dark:border-border/60">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-terracotta text-xs font-semibold uppercase tracking-widest">
              Curated Craftsmanship
            </span>
            <h3 className="font-serif text-3xl md:text-4xl text-forest dark:text-ivory font-normal tracking-tight mt-2">
              Designed for Thoughtful Travelers
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-8 bg-card rounded-md border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-full bg-forest/10 dark:bg-forest/25 text-forest dark:text-ivory flex items-center justify-center mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="font-serif text-xl text-foreground mb-3 font-normal">Smart AI Generation</h4>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                Day-by-day morning, afternoon, and evening recommendations, local cuisine spots, and packing checklists tailored to your style.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-8 bg-card rounded-md border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-full bg-terracotta/10 dark:bg-terracotta/25 text-terracotta flex items-center justify-center mb-5">
                <Compass className="w-6 h-6" />
              </div>
              <h4 className="font-serif text-xl text-foreground mb-3 font-normal">Verified Places & Maps</h4>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                Interactive place verification, real coordinates, live weather forecasts, and integrated Google Maps exploration.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-8 bg-card rounded-md border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-full bg-sand/30 dark:bg-muted text-forest dark:text-terracotta flex items-center justify-center mb-5">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="font-serif text-xl text-foreground mb-3 font-normal">Completely Free & Open</h4>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                No credit card, no hidden subscriptions, and no paywalls. Build, customize, and share your personal travel journals freely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="w-full border-t border-sand dark:border-border/60 py-12 bg-background">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-forest/10 dark:bg-forest/30 flex items-center justify-center text-forest dark:text-ivory">
              <Compass className="h-4 w-4" />
            </div>
            <span className="font-serif text-base tracking-tight text-forest dark:text-ivory">
              Roam<span className="text-terracotta font-sans text-xs uppercase tracking-widest ml-1 font-semibold">Boutique</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 text-xs font-semibold uppercase tracking-wider">
            <Link href="/#how-it-works" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              How it works
            </Link>
            <Link href="/#popular-destinations" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              Destinations
            </Link>
            <Link href="/#public-plans" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              Community Trips
            </Link>
            <Link href="/dashboard" className="hover:text-forest dark:hover:text-terracotta transition-colors">
              Dashboard
            </Link>
          </div>

          <p className="text-xs text-muted-foreground font-sans">
            &copy; {new Date().getFullYear()} Roam Boutique AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
