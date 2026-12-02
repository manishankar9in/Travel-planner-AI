"use client";

import { useCallback, useEffect, useState } from "react";
import DataTable from "@/components/expenseTracker/DataTable";
import LoadingComponent from "@/app/plans/[planId]/(private)/expense-tracker/loading";
import ExpenseSheet from "@/components/expenseTracker/ExpenseSheet";
import ExpenseMetrics from "@/components/expenseTracker/ExpenseMetrics";

const ExpenseSection = ({ planId }: { planId: string }) => {
  const [data, setData] = useState<any[] | null>(null);
  const [preferredCurrency, setPreferredCurrency] = useState<string>("USD");

  const loadData = useCallback(async () => {
    try {
      const [expRes, planRes] = await Promise.all([
        fetch(`/api/expenses?planId=${planId}`),
        fetch(`/api/plans/${planId}`),
      ]);

      if (expRes.ok) {
        const expData = await expRes.json();
        setData(Array.isArray(expData) ? expData : []);
      } else {
        setData([]);
      }

      if (planRes.ok) {
        const planData = await planRes.json();
        const cur =
          planData?.preferredCurrency || planData?.userPreferences?.currency;
        if (cur) setPreferredCurrency(cur);
      }
    } catch (e) {
      console.error("Failed to fetch expenses or plan:", e);
      setData([]);
    }
  }, [planId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!data) return <LoadingComponent />;

  if (data.length === 0) {
    return (
      <div
        className="flex flex-col justify-center items-center gap-3
                      border border-sand dark:border-border rounded-xl w-full p-8 sm:p-12
                      bg-card shadow-sm font-sans text-center"
      >
        <p className="font-serif text-xl md:text-2xl text-forest dark:text-ivory">
          You haven&apos;t added any expenses yet!
        </p>
        <p className="px-4 max-w-xl text-sm text-center text-muted-foreground">
          Effortlessly track your expenses and stay on budget.
        </p>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          data-name="Layer 1"
          className="w-64 h-64 sm:w-80 sm:h-80 max-w-full py-6"
          viewBox="0 0 598.11121 535.11426"
        >
          <path
            d="M304.29593,302.51687a4.59436,4.59436,0,0,0-3.18166,5.65638l76.71619,273.97819a4.59431,4.59431,0,0,0,5.65637,3.1816l282.81481-79.19052a4.59437,4.59437,0,0,0,3.18162-5.65631L592.76707,226.508a4.59434,4.59434,0,0,0-5.65633-3.18168Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#e6e6e6"
          />
          <path
            d="M387.04091,572.39573l269.50474-75.46358L583.55634,236.26384,314.0516,311.72742Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#fff"
          />
          <path
            d="M349.68366,346.53414c-1.79809.50348-2.53942,3.49029-1.65249,6.6578s3.07152,5.335,4.86961,4.83156L475.8179,323.60568c1.79808-.50348,2.53941-3.4903,1.65248-6.6578s-3.07151-5.335-4.8696-4.83156Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#e6e6e6"
          />
          <path
            d="M359.58247,381.886c-1.79808.50348-2.53941,3.49029-1.65248,6.6578s3.07151,5.335,4.8696,4.83156l122.91712-34.41782c1.79809-.50348,2.53942-3.49029,1.65249-6.6578s-3.07152-5.335-4.86961-4.83156Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#e6e6e6"
          />
          <path
            d="M369.36719,416.83036c-1.79809.50348-2.53942,3.49026-1.65249,6.6578s3.07152,5.335,4.86961,4.83156L495.50143,393.9019c1.79808-.50348,2.53942-3.49027,1.65248-6.6578s-3.07151-5.335-4.8696-4.83156Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#e6e6e6"
          />
          <path
            d="M379.266,452.18218c-1.79809.50348-2.53943,3.49027-1.65249,6.6578s3.07151,5.335,4.8696,4.83156l122.91712-34.41782c1.79809-.50348,2.53943-3.49026,1.65249-6.6578s-3.07152-5.335-4.86961-4.83156Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#e6e6e6"
          />
          <path
            d="M573.37484,459.14634a7.60151,7.60151,0,1,0,4.0993,14.63992l29.27976-8.19858a7.6015,7.6015,0,0,0-4.09929-14.63992h0Z"
            transform="translate(-300.94439 -182.44287)"
            fill="#294b3b"
          />
          <polygon
            points="597.729 535.092 339.991 535.092 339.991 532.986 598.111 532.986 597.729 535.092"
            fill="#3f3d56"
          />
        </svg>
        <ExpenseSheet
          planId={planId}
          preferredCurrency={preferredCurrency || "USD"}
          onSuccess={loadData}
        />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3 w-full border-b border-sand dark:border-border pb-3">
        <h2 className="font-serif text-2xl text-forest dark:text-ivory font-normal">
          Expenses
        </h2>
        <ExpenseSheet
          planId={planId}
          preferredCurrency={preferredCurrency || "USD"}
          onSuccess={loadData}
        />
      </div>
      <ExpenseMetrics
        expenses={data}
        preferredCurrency={preferredCurrency || "USD"}
      />
      <DataTable
        data={data}
        preferredCurrency={preferredCurrency || "USD"}
        onRefresh={loadData}
      />
    </div>
  );
};

export default ExpenseSection;
