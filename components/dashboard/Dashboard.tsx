"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { NoPlans } from "@/components/dashboard/NoPlans";
import PlanCard from "@/components/dashboard/PlanCard";
import { GeneratePlanDrawerWithDialog } from "@/components/shared/DrawerWithDialogGeneric";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function Dashboard() {
  const [plans, setPlans] = useState<any[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchPlanText, setSearchPlanText] = useState("");
  const [filteredPlans, setFilteredPlans] = useState<any[] | null>(null);

  useEffect(() => {
    fetch("/api/plans")
      .then((res) => {
        if (res.status === 401) return [];
        if (!res.ok) throw new Error("Failed to fetch plans");
        return res.json();
      })
      .then((data) => {
        setPlans(Array.isArray(data) ? data : []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Dashboard plans fetch error:", err);
        setPlans([]);
        setIsLoading(false);
      });
  }, []);

  const finalPlans = filteredPlans ?? plans;

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchPlanText(value);
    if (!plans || !plans.length) {
      return;
    }

    if (!value) {
      setFilteredPlans(null);
      return;
    }

    const filteredResults = plans.filter((plan) => {
      return plan.nameoftheplace?.toLowerCase().includes(value.toLowerCase());
    });

    setFilteredPlans(filteredResults);
  };

  return (
    <section className="bg-background w-full h-full flex-1 flex flex-col min-h-screen">
      {/* Editorial Dashboard Header */}
      <div className="border-b border-sand dark:border-border/60 bg-background/95 backdrop-blur-sm sticky top-0 z-20 px-5 sm:px-8 lg:px-12 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-forest dark:text-ivory font-normal tracking-tight">
              My Travel Diary
            </h1>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              Personal itineraries, verified places, and customized pacing.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="searchPlan"
                name="searchPlan"
                onChange={handleSearch}
                value={searchPlanText}
                placeholder="Filter trips by city..."
                type="search"
                className="w-full pl-9 pr-3 py-1.5 h-9 rounded-md border-sand dark:border-border bg-card text-xs focus-visible:ring-forest"
                disabled={!plans || !plans.length}
              />
            </div>

            <GeneratePlanDrawerWithDialog />
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-8 flex-1">
        {isLoading ? (
          <NoPlans isLoading={true} />
        ) : !finalPlans || finalPlans.length === 0 ? (
          <NoPlans isLoading={false} />
        ) : (
          <div>
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-sand dark:border-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Showing {finalPlans.length} {finalPlans.length === 1 ? "Journey" : "Journeys"}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {finalPlans.map((plan) => (
                <PlanCard key={plan._id} plan={plan} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
