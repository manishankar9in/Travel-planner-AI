import CommunityPlans from "@/components/community-plans/community-plans";

export default function CommunityPlansPage({
  searchParams,
}: {
  searchParams?: { companionId?: string };
}) {
  const companionId = searchParams?.companionId ?? undefined;
  return <CommunityPlans companionId={companionId} />;
}
