import Plan from "@/components/plan/Plan";

export default async function PlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ planId: string }>;
  searchParams?: Promise<{ isNewPlan?: string }>;
}) {
  const { planId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const isNewPlan =
    resolvedSearchParams && resolvedSearchParams.isNewPlan
      ? Boolean(resolvedSearchParams.isNewPlan)
      : false;
  return <Plan planId={planId} isNewPlan={isNewPlan} isPublic={false} />;
}
