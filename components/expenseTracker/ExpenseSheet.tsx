"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { expenseCategories } from "@/lib/constants";
import UserDropdown from "@/components/expenseTracker/UserDropdown";
import currencies from "@/lib/currencies.json";
import { useToast } from "@/components/ui/use-toast";

const formSchema = z.object({
  purpose: z.string().min(2, "Please enter at least 2 characters").max(50),
  category: z.union([
    z.literal("commute"),
    z.literal("food"),
    z.literal("shopping"),
    z.literal("gifts"),
    z.literal("accomodations"),
    z.literal("others"),
  ]),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  date: z.date(),
  userId: z.string(),
});

export default function ExpenseSheet({
  planId,
  data,
  edit,
  preferredCurrency,
  onSuccess,
}: {
  planId: string;
  edit?: boolean;
  data?: any;
  preferredCurrency: string;
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      purpose: "",
      amount: 0,
      userId: user?.id ?? "",
      date: new Date(),
    },
  });

  useEffect(() => {
    if (!open) {
      setDateOpen(false);
      // Ensure body pointer-events never remain locked after closing nested portals
      if (typeof document !== "undefined") {
        document.body.style.pointerEvents = "";
      }
    }
  }, [open]);

  useEffect(() => {
    if (user?.id && !edit) {
      form.setValue("userId", user.id);
    }
  }, [user, edit, form]);

  useEffect(() => {
    if (!edit || !data) return;
    form.reset({
      purpose: data.purpose || data.description || "",
      amount: data.amount ?? 0,
      category: data.category || "others",
      userId: data.userId || user?.id || "",
      date: data.date ? new Date(data.date) : new Date(),
    });
  }, [edit, data, user, form]);

  if (edit && !data) return null;

  const currency = preferredCurrency
    ? currencies.find((c) => c.cc.includes(preferredCurrency))?.symbol || preferredCurrency
    : "$";

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user?.id) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/expenses", {
        method: edit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(edit ? { id: data._id } : {}),
          planId,
          userId: values.userId || user.id,
          amount: values.amount,
          category: values.category,
          purpose: values.purpose,
          description: values.purpose,
          currency: preferredCurrency || "USD",
          date: values.date.getTime(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to save expense");
      }

      toast({
        description: edit ? "Expense updated!" : "Expense added!",
      });
      if (!edit) {
        form.reset({
          purpose: "",
          amount: 0,
          category: undefined as any,
          userId: user.id,
          date: new Date(),
        });
      }
      setOpen(false);
      onSuccess?.();
    } catch (e: any) {
      toast({
        title: "Error",
        description: e?.message || "Failed to save expense",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {edit ? (
          <button
            type="button"
            className="hover:underline hover:underline-offset-2 text-forest dark:text-terracotta font-medium cursor-pointer text-left"
          >
            {data?.purpose || data?.description}
          </button>
        ) : (
          <Button
            size="sm"
            variant="default"
            className="bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold"
          >
            Add a New Expense
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-serif text-2xl font-normal text-forest dark:text-ivory">
            {edit ? "Edit Expense" : "Add Expense"}
          </SheetTitle>
          <SheetDescription>
            {edit ? "Update" : "Log"} your expenses during the trip to track your budget.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-6">
            <FormField
              control={form.control}
              name="purpose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>For</FormLabel>
                  <FormControl>
                    <Input placeholder="What did you spend on?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="userId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Who Spent</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value || user?.id}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a User" />
                      </SelectTrigger>
                      <SelectContent>
                        <UserDropdown userId={user?.id || ""} planId={planId} />
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {expenseCategories.map((category) => (
                          <SelectItem value={category.key} key={category.key}>
                            <div className="flex gap-2 items-center">
                              {category.icon}
                              <span>{category.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount ({currency})</FormLabel>
                  <FormControl>
                    <Input type="number" step="any" placeholder={`e.g. 100`} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>On</FormLabel>
                  <Popover open={dateOpen} onOpenChange={setDateOpen} modal={false}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto p-0 z-[60] bg-background pointer-events-auto"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(d) => {
                          if (d) {
                            field.onChange(d);
                            setDateOpen(false);
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              disabled={submitting}
              className="bg-forest hover:bg-forest-hover text-ivory w-full text-xs uppercase tracking-wider font-semibold h-10"
            >
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {edit ? "Update" : "Add"} Expense
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
