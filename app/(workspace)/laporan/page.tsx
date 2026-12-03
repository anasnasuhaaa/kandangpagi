import type { Metadata } from "next";
import { ArrowDownLeft, ArrowUpRight, Bird, ChartNoAxesCombined, Download, Gauge, Percent, Scale, Wallet, Wheat, type LucideIcon } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { ReportFilters } from "@/components/reports/report-filters";
import { ReportTable } from "@/components/reports/report-table";
import { EmptyState, MetricCard, metricGrid, ModuleHeader, ModuleSkeleton } from "@/components/shared/module";
import type { SemanticTone } from "@/lib/status-presentation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { reportQuerySchema, reportSectionAnchor } from "@/lib/domain/report";
import { businessTimeZone, formatDate } from "@/lib/format";
import { requireModule } from "@/server/auth/workspace";
import { ServiceError } from "@/server/services/errors";
import { reportData, reportFilters } from "@/server/services/reports";

export const metadata: Metadata = { title: "Laporan" };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const metricAppearance: Record<string, { icon: LucideIcon; tone: SemanticTone }> = {
  "Ternak akhir periode": { icon: Bird, tone: "info" },
  HDP: { icon: Percent, tone: "adjustment" },
  HHP: { icon: Percent, tone: "earth" },
  "Berat panen": { icon: Scale, tone: "info" },
  "Konsumsi pakan": { icon: Wheat, tone: "earth" },
  FCR: { icon: Gauge, tone: "success" },
  "Saldo sebelum periode": { icon: Wallet, tone: "adjustment" },
  "Saldo akhir kas": { icon: Wallet, tone: "info" },
  Pemasukan: { icon: ArrowDownLeft, tone: "success" },
  Pengeluaran: { icon: ArrowUpRight, tone: "danger" },
};
const formatter = new Intl.DateTimeFormat("id-ID", { timeZone: businessTimeZone, dateStyle: "medium", timeStyle: "short" });

export default function Page(props: Props) {
  return <Suspense fallback={<ModuleSkeleton variant="report" />}><ReportsContent {...props} /></Suspense>;
}

async function ReportsContent({ searchParams }: Props) {
  await requireModule("laporan");
  const raw = await searchParams;
  const context = await headers();
  const options = await reportFilters(context);
  let report;
  try {
    report = await reportData(context, raw);
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    return <>
      <ModuleHeader title="Laporan" description="Pilih cakupan dan periode laporan." icon={ChartNoAxesCombined} />
      <EmptyState title="Laporan tidak dapat dibuka" description={error.message}
        action={<Link href="/laporan" className={buttonVariants()}>Kembali ke laporan</Link>} />
    </>;
  }

  const selected = reportQuerySchema.parse(raw);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...selected, jenis: report.family, mulai: report.from, akhir: report.to })) {
    if (value) query.set(key, value);
  }
  const download = `/api/laporan/pdf?${query}`;
  return <>
    <ModuleHeader title="Laporan" icon={ChartNoAxesCombined} />
    <Card size="sm"><CardContent>
      <ReportFilters key={query.toString()} selected={{ ...selected, jenis: report.family }} options={options} from={report.from} to={report.to} />
    </CardContent></Card>
    <Card size="sm">
      <CardHeader><CardTitle><h2 className="text-base">{report.title}</h2></CardTitle>
        <p className="text-sm text-muted-foreground">{formatDate(report.from)} – {formatDate(report.to)} WIB</p>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <ul aria-label="Cakupan laporan dan PDF" className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {report.criteria.map((criterion) => <li key={criterion} className="wrap-anywhere">{criterion}</li>)}
          </ul>
          <p className="text-xs text-muted-foreground">Dibuat {formatter.format(report.generatedAt)} WIB</p>
        </div>
        <Link href={download} prefetch={false} className={buttonVariants({ variant: "outline", size: "lg", className: "min-h-11" })}>
          <Download aria-hidden="true" /> Unduh PDF
        </Link>
      </CardContent>
    </Card>
    <section className={`${metricGrid} xl:grid-cols-3`} aria-label="Ringkasan laporan">
      {report.metrics.map(({ label, value, detail }) => <MetricCard key={label} label={label} wide={value.startsWith("Rp")} value={value} detail={detail}
        {...(metricAppearance[label] ?? { icon: ChartNoAxesCombined, tone: "info" })} />)}
    </section>
    {report.sections.length > 1 && <nav className="flex flex-wrap gap-2" aria-label="Bagian laporan">
      {report.sections.map(({ title }) => <a key={title} href={`#${reportSectionAnchor(title)}`} className={buttonVariants({
        variant: "outline", size: "sm", className: "min-h-11 min-w-0 max-w-full whitespace-normal text-left sm:min-h-9",
      })}>{title}</a>)}
    </nav>}
    {report.sections.map((section) => <ReportTable key={`${query}:${section.title}`} section={section} />)}
    <Card><CardContent>
      <h2 className="mb-2 font-semibold">Catatan laporan</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm/6 text-muted-foreground">{report.notes.map((note) => <li key={note}>{note}</li>)}</ul>
    </CardContent></Card>
  </>;
}
