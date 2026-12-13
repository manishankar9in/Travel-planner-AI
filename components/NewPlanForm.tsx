"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAuth } from "@/contexts/AuthContext";
import { Dispatch, SetStateAction, useState, useTransition } from "react";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2, MessageSquarePlus, Wand2 } from "lucide-react";
import { generatePlanAction } from "@/lib/actions/generateplanAction";
import PlacesAutoComplete from "@/components/PlacesAutoComplete";

import { generateEmptyPlanAction } from "@/lib/actions/generateEmptyPlanAction";
import { useToast } from "@/components/ui/use-toast";
import CompanionControl from "@/components/plan/CompanionControl";
import ActivityPreferences from "@/components/plan/ActivityPreferences";
import DateRangeSelector from "@/components/common/DateRangeSelector";

const formSchema = z.object({
  placeName: z
    .string({ required_error: "Please select a place" })
    .min(3, "Place name should be at least 3 character long"),
  datesOfTravel: z
    .object({
      from: z.date(),
      to: z.date(),
    })
    .refine((data) => data.to >= data.from, {
      message: "End date cannot be before start date",
      path: ["to"], // Associates the error with the 'to' field
    }),
  activityPreferences: z.array(z.string()),
  companion: z.optional(z.string()),
});

export type formSchemaType = z.infer<typeof formSchema>;

const NewPlanForm = ({
  closeModal,
}: {
  closeModal: Dispatch<SetStateAction<boolean>>;
}) => {
  const { isAuthenticated } = useAuth();
  const [pendingEmptyPlan, startTransactionEmptyPlan] = useTransition();
  const [pendingAIPlan, startTransactionAiPlan] = useTransition();

  const [selectedFromList, setSelectedFromList] = useState(false);

  const { toast } = useToast();

  const form = useForm<formSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      activityPreferences: [],
      companion: undefined,
      placeName: "",
      datesOfTravel: {
        from: undefined,
        to: undefined,
      },
    },
  });

  if (!isAuthenticated) return null;

  async function onSubmitEmptyPlan(values: z.infer<typeof formSchema>) {
    if (!values.placeName || values.placeName.trim().length < 3) {
      form.setError("placeName", {
        message: "Please enter a valid destination city",
        type: "custom",
      });
      return;
    }

    startTransactionEmptyPlan(() => {
      void (async () => {
        const planId = await generateEmptyPlanAction(values);
        closeModal(false);
        if (planId === null) {
          toast({
            title: "Error",
            description: "Error received from server action",
          });
          console.log({ planId });
        }
      })();
    });
  }

  async function onSubmitAIPlan(values: z.infer<typeof formSchema>) {
    if (!values.placeName || values.placeName.trim().length < 3) {
      form.setError("placeName", {
        message: "Please enter a valid destination city",
        type: "custom",
      });
      return;
    }

    startTransactionAiPlan(() => {
      void (async () => {
        const planId = await generatePlanAction(values);
        closeModal(false);
        if (planId === null) {
          console.log("Error received from server action");
          toast({
            title: "Error",
            description: "Error received from server action",
          });
        }
      })();
    });
  }

  return (
    <Form {...form}>
      <form className="space-y-4">
        <FormField
          control={form.control}
          name="placeName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Search for your destination city</FormLabel>
              <FormControl>
                <PlacesAutoComplete
                  field={field}
                  form={form}
                  selectedFromList={selectedFromList}
                  setSelectedFromList={setSelectedFromList}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="datesOfTravel"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Select Dates</FormLabel>
              <DateRangeSelector
                value={field.value}
                onChange={field.onChange}
                forGeneratePlan={true}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="activityPreferences"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Select the kind of activities you want to do
                <span className="font-medium ml-1">(Optional)</span>
              </FormLabel>
              <FormControl>
                <ActivityPreferences
                  values={field.value}
                  onChange={(e) => field.onChange(e)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="companion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Who are you travelling with
                <span className="font-medium ml-1">(Optional)</span>
              </FormLabel>
              <FormControl>
                <CompanionControl
                  value={field.value}
                  onChange={(id: string) => field.onChange(id)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="w-full flex flex-col sm:flex-row justify-between gap-3 pt-3 border-t border-sand dark:border-border">
          <Button
            type="button"
            onClick={form.handleSubmit(onSubmitEmptyPlan)}
            aria-label="Create Empty Travel Plan"
            disabled={
              pendingEmptyPlan || pendingAIPlan || !form.formState.isValid
            }
            variant="outline"
            className="border-sand dark:border-border hover:bg-sand/30 text-charcoal dark:text-ivory text-xs font-semibold uppercase tracking-wider h-11 w-full rounded-md"
          >
            {pendingEmptyPlan ? (
              <div className="flex gap-2 justify-center items-center">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                <span>Preparing Plan...</span>
              </div>
            ) : (
              <div className="flex gap-2 justify-center items-center">
                <MessageSquarePlus className="h-4 w-4 text-terracotta" />
                <span>Create Manual Plan</span>
              </div>
            )}
          </Button>

          <Button
            type="button"
            onClick={form.handleSubmit(onSubmitAIPlan)}
            aria-label="Generate AI Itinerary"
            disabled={
              pendingAIPlan || pendingEmptyPlan || !form.formState.isValid
            }
            className="bg-forest hover:bg-forest-hover text-ivory text-xs font-semibold uppercase tracking-wider h-11 w-full rounded-md shadow-sm transition-all"
          >
            {pendingAIPlan ? (
              <div className="flex gap-2 justify-center items-center">
                <Loader2 className="h-4 w-4 animate-spin text-ivory" />
                <span>Crafting Itinerary...</span>
              </div>
            ) : (
              <div className="flex gap-2 justify-center items-center">
                <Wand2 className="h-4 w-4 text-terracotta" />
                <span>Generate Curated Itinerary</span>
              </div>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default NewPlanForm;
