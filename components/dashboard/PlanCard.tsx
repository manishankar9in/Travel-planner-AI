import navigationSvg from "@/public/card-navigation.svg";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { CalendarDaysIcon } from "lucide-react";
import { TooltipContainer } from "@/components/shared/Toolip";
import { getFormattedDateRange } from "@/lib/utils";

export type PlanCardProps = {
  plan: {
    _id: string;
    nameoftheplace: string;
    imageUrl?: string | null;
    fromDate?: number;
    toDate?: number;
    isSharedPlan?: boolean;
    [key: string]: any;
  };
  isPublic?: boolean;
};

const PlanCard = ({ plan, isPublic = false }: PlanCardProps) => {
  return (
    <Link
      role="article"
      href={
        isPublic
          ? `/plans/${plan._id}/community-plan`
          : `/plans/${plan._id}/plan`
      }
      className="flex justify-center items-center w-full"
    >
      <Card
        className="w-full h-[270px] rounded-md cursor-pointer overflow-hidden group/card border border-sand dark:border-border/60 bg-card hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
      >
        <CardContent className="w-full p-0 flex flex-col h-full overflow-hidden relative">
          <div className="relative h-full w-full">
            <Image
              role="figure"
              alt={plan.nameoftheplace}
              src={plan.imageUrl ?? navigationSvg}
              fill={true}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover w-full group-hover/card:scale-105 transition-transform duration-500 ease-out"
              priority={plan.imageUrl ? false : true}
            />
            {plan.isSharedPlan && (
              <TooltipContainer text="This plan has been shared with you">
                <div className="absolute right-2.5 top-2.5 bg-forest text-ivory text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded shadow">
                  Shared
                </div>
              </TooltipContainer>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-transparent p-4 text-ivory">
              <div className="space-y-1">
                <h3 className="font-serif text-xl tracking-tight leading-tight text-ivory">
                  {plan.nameoftheplace}
                </h3>
                {plan.fromDate && plan.toDate ? (
                  <div className="flex items-center gap-1.5 text-xs text-ivory/80 font-sans">
                    <CalendarDaysIcon className="h-3.5 w-3.5 text-terracotta" />
                    <span>
                      {getFormattedDateRange(
                        new Date(plan.fromDate),
                        new Date(plan.toDate),
                        "PP"
                      )}
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] text-ivory/70 uppercase tracking-wider font-sans">
                    Curated Itinerary
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default PlanCard;
