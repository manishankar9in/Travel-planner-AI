import { cn } from "@/lib/utils";
import { Compass, Loader2 } from "lucide-react";
import { GeneratePlanDrawerWithDialog } from "@/components/shared/DrawerWithDialogGeneric";

export function NoPlans({ isLoading }: { isLoading: boolean }) {
  return (
    <div className="w-full min-h-[360px] py-16 flex justify-center items-center">
      <div
        className={cn(
          "flex flex-col justify-center items-center max-w-md mx-auto text-center p-8 rounded-lg border border-dashed border-sand dark:border-border/80 bg-background/50",
          {
            "animate-pulse": isLoading,
          }
        )}
      >
        <div className="w-16 h-16 rounded-full bg-sand/50 dark:bg-card flex items-center justify-center mb-4">
          {isLoading ? (
            <Loader2 className="h-8 w-8 text-forest animate-spin" />
          ) : (
            <Compass className="h-8 w-8 text-forest dark:text-terracotta" />
          )}
        </div>
        <h3 className="font-serif text-2xl text-forest dark:text-ivory font-normal mb-2">
          {isLoading ? "Retrieving Travel Records" : "No Itineraries Yet"}
        </h3>
        <p className="text-xs text-muted-foreground max-w-sm mb-6 leading-relaxed">
          {isLoading
            ? "Gathering your curated travel routes and itineraries from the database..."
            : "Begin your travel diary. Craft a bespoke, day-by-day itinerary tailored to your exact dates and pacing."}
        </p>
        {!isLoading && (
          <div className="flex justify-center">
            <GeneratePlanDrawerWithDialog />
          </div>
        )}
      </div>
    </div>
  );
}
