import {
  MapPin,
  Sparkles,
  Users,
  Map,
  CloudSun,
  Wallet,
  Backpack,
} from "lucide-react";
import { ReactNode } from "react";

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="py-16 md:py-24 bg-ivory dark:bg-background w-full flex justify-center items-center px-5 sm:px-8 lg:px-12 border-b border-sand dark:border-border/60"
    >
      <div className="flex flex-col gap-14 max-w-7xl mx-auto w-full">
        <div className="flex flex-col gap-2 text-center">
          <span className="text-terracotta text-xs font-semibold uppercase tracking-widest">
            Simple 3-Step Workflow
          </span>
          <h2 className="font-serif text-foreground md:text-4xl text-3xl font-normal tracking-tight">
            From Dream to Departure in Minutes
          </h2>
          <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto font-sans">
            Everything you need to plan, organize, budget, and share a memorable trip.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full items-stretch">
          <StepCard
            stepNumber="01"
            title="Pick Destination & Style"
            description="Choose your city, travel dates, travel companions, and preferred activities like food, culture, or adventure."
            icon={<MapPin className="h-6 w-6 text-forest dark:text-terracotta" />}
          />
          <StepCard
            stepNumber="02"
            title="AI Builds Your Itinerary"
            description="Receive a structured morning, afternoon, and evening schedule alongside verified landmarks, dining spots, and packing tips."
            icon={<Sparkles className="h-6 w-6 text-forest dark:text-terracotta" />}
          />
          <StepCard
            stepNumber="03"
            title="Collaborate & Track Spend"
            description="Fine-tune stops on interactive Google Maps, check live weather, invite travel buddies, and log trip expenses."
            icon={<Users className="h-6 w-6 text-forest dark:text-terracotta" />}
          />
        </div>

        {/* All-in-one Toolkit Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FeaturePill
            icon={<Map className="w-5 h-5 text-terracotta" />}
            title="Interactive Maps"
            subtitle="Pin & explore verified top places"
          />
          <FeaturePill
            icon={<CloudSun className="w-5 h-5 text-forest dark:text-terracotta" />}
            title="Weather Forecast"
            subtitle="Live conditions for your destination"
          />
          <FeaturePill
            icon={<Wallet className="w-5 h-5 text-terracotta" />}
            title="Expense Tracker"
            subtitle="Multi-currency spending insights"
          />
          <FeaturePill
            icon={<Backpack className="w-5 h-5 text-forest dark:text-terracotta" />}
            title="Smart Packing List"
            subtitle="Tailored checklist you can tick off"
          />
        </div>
      </div>
    </section>
  );
};

const StepCard = ({
  stepNumber,
  title,
  icon,
  description,
}: {
  stepNumber: string;
  title: string;
  icon: ReactNode;
  description: string;
}) => {
  return (
    <article className="flex flex-col items-start text-left p-7 rounded-xl bg-card border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between w-full mb-5">
        <div className="bg-sand/50 dark:bg-muted w-12 h-12 rounded-lg flex items-center justify-center border border-sand dark:border-border/60">
          {icon}
        </div>
        <span className="text-xs font-bold tracking-widest text-terracotta bg-terracotta/10 px-3 py-1 rounded-full">
          STEP {stepNumber}
        </span>
      </div>
      <h3 className="font-serif text-xl text-forest dark:text-ivory font-normal mb-2">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed font-sans">{description}</p>
    </article>
  );
};

const FeaturePill = ({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
}) => (
  <div className="flex items-center gap-3.5 p-4 rounded-xl bg-card border border-sand dark:border-border/60">
    <div className="w-10 h-10 rounded-lg bg-ivory dark:bg-muted flex items-center justify-center shrink-0 border border-sand/80 dark:border-border">
      {icon}
    </div>
    <div>
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  </div>
);

export default HowItWorks;
