import { Lightbulb, LogIn, PlaneTakeoff } from "lucide-react";
import { ReactNode } from "react";

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="py-16 md:py-24 bg-ivory dark:bg-background w-full flex justify-center items-center px-5 md:px-8 border-y border-sand dark:border-border/60"
    >
      <div className="flex flex-col gap-12 max-w-6xl mx-auto w-full">
        <div className="flex flex-col gap-2 text-center">
          <span className="text-terracotta text-xs font-semibold uppercase tracking-widest">
            Simple 3-Step Process
          </span>
          <h2 className="font-serif text-foreground md:text-4xl text-2xl font-normal tracking-tight">
            Craft Your Ideal Journey
          </h2>
          <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto font-sans">
            From your travel dream to a personalised, day-by-day itinerary in seconds.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 w-full items-start justify-center">
          <Item
            stepNumber="01"
            text="Choose Destination & Dates"
            description="Enter where you want to go, your travel dates, companion, and travel style."
            icon={<Lightbulb className="h-7 w-7 text-forest dark:text-terracotta" />}
          />
          <Item
            stepNumber="02"
            text="AI Generates Your Plan"
            description="Our AI constructs morning, afternoon, and evening plans, verified top spots, and packing tips."
            icon={<PlaneTakeoff className="h-7 w-7 text-forest dark:text-terracotta" />}
          />
          <Item
            stepNumber="03"
            text="Customise & Track Budget"
            description="Add places, view interactive maps, record expenses, and invite friends to collaborate."
            icon={<LogIn className="h-7 w-7 text-forest dark:text-terracotta" />}
          />
        </div>
      </div>
    </section>
  );
};

const Item = ({
  stepNumber,
  text,
  icon,
  description,
}: {
  stepNumber: string;
  text: string;
  icon: ReactNode;
  description: string;
}) => {
  return (
    <article className="flex flex-col items-center text-center p-6 rounded-md bg-card border border-sand dark:border-border/60 shadow-sm hover:shadow-md transition-shadow relative group">
      <div className="relative mb-5">
        <div className="bg-sand/50 dark:bg-muted w-16 h-16 rounded-md items-center flex justify-center border border-sand dark:border-border/60">
          {icon}
        </div>
        <span className="absolute -top-2.5 -right-2.5 bg-forest text-ivory text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center shadow tracking-wider">
          {stepNumber}
        </span>
      </div>
      <h3 className="font-serif text-lg text-forest dark:text-ivory font-normal mb-2">{text}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed font-sans">{description}</p>
    </article>
  );
};

export default HowItWorks;
