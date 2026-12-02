import CurrencySelector from "@/components/settings/CurrencySelector";
import DangerZone from "@/components/settings/DangerZone";
import DisplayName from "@/components/settings/DisplayName";

export default function PlanSettings({params: {planId}}: {params: {planId: string}}) {
  return (
    <section className="w-full flex flex-col gap-6">
      <CurrencySelector planId={planId} />
      <DisplayName />
      <DangerZone planId={planId} />
    </section>
  );
}
