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
import { Coins } from "lucide-react";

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
    if (!planId) return;
    setIsSending(true);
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
    <article className="bg-card shadow-sm rounded-xl p-6 border border-sand dark:border-border">
      <div className="flex items-center gap-2 border-b border-sand dark:border-border pb-3 mb-3">
        <Coins className="w-4 h-4 text-terracotta shrink-0" />
        <h2 className="font-serif text-xl text-forest dark:text-ivory font-normal">
          Preferred Currency
        </h2>
      </div>

      <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
        Select the default currency used across your expense tracker for this trip.
      </p>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full flex flex-col sm:flex-row gap-3 sm:items-center"
        >
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem className="w-full sm:w-64">
                <FormControl>
                  <Select
                    disabled={isSending}
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                  >
                    <SelectTrigger className="w-full h-10 border-sand dark:border-border">
                      <SelectValue placeholder="Select a currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Currencies</SelectLabel>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.cc} value={currency.cc}>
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
            className="h-10 px-6 bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold"
          >
            {isSending && <Loading className="h-4 w-4 mr-2 text-ivory" />}
            Save
          </Button>
        </form>
      </Form>
    </article>
  );
};

export default CurrencySelector;
