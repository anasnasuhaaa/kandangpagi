import type { Metadata } from "next";
import { LayoutDashboard } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DailyRecording } from "@/components/dashboard/daily-recording";
import { QuickRecording } from "@/components/shared/quick-recording";
import { DashboardOverview } from "@/components/dashboard/overview";
import { PopulationFilters } from "@/components/population/filters";
import { ModuleHeader, ModuleSkeleton } from "@/components/shared/module";
import { Card, CardContent } from "@/components/ui/card";
import { populationPeriod } from "@/lib/domain/population-input";
import { businessDate } from "@/lib/format";
import { requireModule } from "@/server/auth/workspace";
import { dashboardCash } from "@/server/services/finance";
import { dailyOperations } from "@/server/services/operations";
import { overdueVaccines } from "@/server/services/health";
import { dashboardProduction } from "@/server/services/production-summary";

export const metadata: Metadata = { title: "Dashboard" };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function Page(props: Props) {
  return <Suspense fallback={<ModuleSkeleton />}><DashboardContent {...props} /></Suspense>;
}

async function DashboardContent({ searchParams }: Props) {
  const actor = await requireModule("dashboard");
  if (actor.role === "reseller") redirect("/reseller");
  const period = populationPeriod(await searchParams);
  const context = await headers();
  const [data, vaccines, cash, operations] = await Promise.all([
    dashboardProduction(context, period),
    overdueVaccines(context, period.to, undefined, period.barnId, period.flockId),
    !period.barnId && !period.flockId && actor.role !== "abk" ? dashboardCash(context, period) : null,
    actor.role === "abk" || actor.role === "administrator" ? dailyOperations(context) : null,
  ]);
  const { barnRows, flockRows } = data.population;
  return <>
    <ModuleHeader title="Dashboard" icon={LayoutDashboard} />
    {operations && <>
      <QuickRecording today={operations.today} actions={operations.actions} />
      <DailyRecording data={operations} />
    </>}
    <Card size="sm"><CardContent>
      <PopulationFilters key={JSON.stringify(period)} path="/dashboard" from={period.from} to={period.to}
        barnId={period.barnId} flockId={period.flockId}
        barns={barnRows.map(({ id, label }) => ({ value: id, label }))}
        flocks={flockRows.map(({ id, label }) => ({ value: id, label }))}
        today={businessDate()} />
    </CardContent></Card>
    <DashboardOverview role={actor.role} period={period} data={data} cash={cash} vaccines={vaccines} />
  </>;
}
