import Header from "@/components/plan/Header";
import PlanLayoutContent from "@/components/plan/PlanLayoutContent";
import { Metadata, ResolvingMetadata } from "next";
import { connectDB } from "@/lib/db/mongoose";
import { Plan } from "@/lib/db/models/Plan";

export async function generateMetadata(
  {
    params,
  }: {
    params: { planId: string };
  },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const id = params.planId;

  try {
    await connectDB();
    const plan = await Plan.findById(id).select("nameoftheplace").lean();
    return {
      title: plan ? plan.nameoftheplace : "Community Plan",
    };
  } catch (error) {
    return {
      title: "Community Plan",
    };
  }
}

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { planId: string };
}) {
  return (
    <>
      <Header isPublic={true} />
      <main className="flex min-h-[calc(100svh-4rem)] flex-col items-center bg-blue-50/40 dark:bg-background">
        <PlanLayoutContent planId={params.planId} isPublic={true}>
          {children}
        </PlanLayoutContent>
      </main>
    </>
  );
}
