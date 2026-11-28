"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSignIcon } from "lucide-react";
import { ReactNode, useMemo } from "react";
import { expenseCategories } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ExpenseMetrics = ({
  expenses,
  preferredCurrency,
}: {
  preferredCurrency: string;
  expenses: any[];
}) => {
  if (!expenses || expenses.length === 0) return null;

  const totalExpenses = useMemo(
    () => expenses.reduce((total, expense) => total + (expense.amount || 0), 0),
    [expenses]
  );

  const highestExpense = expenses.reduce((prev, curr) => {
    if ((prev.amount || 0) > (curr.amount || 0)) return prev;
    else return curr;
  }, expenses[0]);

  const categoryCounts: { [key: string]: number } = {
    food: 0,
    commute: 0,
    shopping: 0,
    gifts: 0,
    accomodations: 0,
    others: 0,
  };

  const mostCommonCategory = expenses.reduce((acc, expense) => {
    const cat = expense.category || "others";
    acc[cat] = (acc[cat] || 0) + (expense.amount || 0);
    return acc;
  }, categoryCounts);

  type CategoryKey = keyof typeof mostCommonCategory;

  const topCategory = (Object.keys(mostCommonCategory) as CategoryKey[]).reduce((a, b) =>
    mostCommonCategory[a] > mostCommonCategory[b] ? a : b
  );

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: preferredCurrency || "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
    [preferredCurrency]
  );

  return (
    <div className="grid gap-4 md:grid-cols-3 my-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatter.format(totalExpenses)}</div>
          <p className="text-xs text-muted-foreground mt-1">Across all logged expenses</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Highest Single Expense</CardTitle>
          <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatter.format(highestExpense?.amount || 0)}
          </div>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {highestExpense?.description || highestExpense?.purpose || "N/A"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Top Category</CardTitle>
          <div className="h-4 w-4 text-muted-foreground">
            {expenseCategories.find((c) => c.key === topCategory)?.icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold capitalize">{String(topCategory)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {formatter.format(mostCommonCategory[topCategory] || 0)} spent
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExpenseMetrics;
