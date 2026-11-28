"use client";

import { useEffect, useState } from "react";
import { z } from "zod";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Loading } from "@/components/shared/Loading";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import currencies from "@/lib/currencies.json";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { updatePartOfPlan } from "@/lib/planClient";

const formSchema = z.object({
  currency: z
    .string()
    .min(1, { message: "You will have to pick a preferred currency." }),
});

const CurrencySelector = ({ planId }: { planId: string }) => {
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currency: "USD",
    },
  });

  useEffect(() => {
    if (!planId) return;
    fetch(`/api/plans/${planId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.preferredCurrency) {
          form.setValue("currency", data.preferredCurrency);
        }
      })
      .catch((e) => console.error(e));
  }, [planId, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSending(true);

    if (!planId) return;
    try {
      await updatePartOfPlan(planId, "preferredCurrency", values.currency);
      toast({
        description: "Your preferred currency has been saved!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update currency",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <article className="bg-background shadow-sm rounded-lg p-4 border-2 border-border">
      <h2 className="border-b-2 border-b-border pb-2 mb-2 font-bold font-md">
        Preferred Currency
      </h2>

      <h3 className="text-neutral-500 dark:text-neutral-400 mb-4 flex text-sm sm:text-base">
        Select your preferred currency for this plan which can be used in
        expenses section.
      </h3>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full flex gap-3 justify-start items-center"
        >
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Select
                    disabled={isSending}
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select a currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Currencies</SelectLabel>
                        {currencies.map((currency) => (
                          <SelectItem
                            key={currency.cc}
                            value={currency.cc}
                          >
                            {currency.cc} - {currency.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            disabled={isSending}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSending && <Loading className="h-4 w-4 mr-2 text-white" />}
            Save
          </Button>
        </form>
      </Form>
    </article>
  );
};

export default CurrencySelector;
