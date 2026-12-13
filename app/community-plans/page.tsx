import { Suspense } from "react";
import CommunityPlans from "@/components/community-plans/community-plans";

export default async function CommunityPlansPage({
  searchParams,
}: {
  searchParams?: Promise<{ companionId?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const companionId = resolvedSearchParams?.companionId ?? undefined;
  return (
    <Suspense fallback={<div className="min-h-screen w-full" />}>
      <CommunityPlans companionId={companionId} />
    </Suspense>
  );
}
