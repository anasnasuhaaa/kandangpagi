import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftRight, Bird, CalendarCheck, CircleMinus, Egg, Gauge, House, Percent, Scale, Syringe, TriangleAlert, Users, Wallet, Warehouse, Wheat } from "lucide-react";
import { ChartDisclosure } from "@/components/shared/chart-disclosure";
import { ChartCard } from "@/components/shared/chart-card";
import { MetricCard, metricGrid } from "@/components/shared/module";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboardSections } from "@/lib/domain/dashboard-role";
import type { Role } from "@/lib/roles";
import type { ChartSeries } from "@/lib/domain/dashboard";
import { categoryLabels, sortedCategories } from "@/lib/domain/production-input";
import { tableHref } from "@/lib/domain/table-sort";
import { formatDate, formatIDR, formatQuantity } from "@/lib/format";
import type { dashboardCash } from "@/server/services/finance";
import type { overdueVaccines } from "@/server/services/health";
import type { dashboardProduction } from "@/server/services/production-summary";

type ReadModel = Awaited<ReturnType<typeof dashboardProduction>>;
type Period = { from: string; to: string; barnId?: string; flockId?: string };
type Cash = Awaited<ReturnType<typeof dashboardCash>>;

const percentage = (value: number | null) => value === null ? null : `${formatQuantity(value)}%`;
const mass = (grams: number | null) => grams === null ? null : `${formatQuantity(grams / 1000)} kg`;
const count = (value: number, unit: string) => `${formatQuantity(value)} ${unit}`;
const series = (key: string, label: string, color = "var(--chart-1)"): ChartSeries[] => [{ key, label, color }];
const cashSeries = [
  { key: "income", label: "Pemasukan", color: "var(--success-fg)" },
  { key: "expense", label: "Pengeluaran", color: "var(--danger-fg)" },
];

function OverviewSection({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="min-w-0 space-y-3">
    <h2 className="text-base font-semibold sm:text-lg">{title}</h2>
    {children}
  </section>;
}

export function DashboardOverview({ period, data, cash, vaccines, role }: {
  period: Period;
  role: Exclude<Role, "reseller">;
  data: ReadModel;
  cash: Cash | null;
  vaccines: Awaited<ReturnType<typeof overdueVaccines>>;
}) {
  const { population: { timeline, rates }, production, points } = data;
  const last = timeline.at(-1)!;
  const known = timeline.filter(({ known }) => known);
  const wholeFarm = !period.barnId && !period.flockId;
  const recorded = timeline.filter(({ hasHarvest }) => hasHarvest);
  const completeDays = points.filter(({ eggs }) => eggs !== null).length;
  const dates = { mulai: period.from, akhir: period.to };
  const asOf = formatDate(period.to);
  const populationHref = tableHref("/populasi", { ...dates, tab: "kelompok", kandang: period.barnId ?? "", kelompok: period.flockId ?? "" });
  const harvestHref = !period.flockId ? tableHref("/produksi-telur", { ...dates, tab: "panen", filter: period.barnId ?? "" }) : undefined;

  const metrics = (
    <section aria-label="Indikator utama" className={`${metricGrid} xl:grid-cols-4`}>
      <MetricCard icon={Bird} tone="info" label="Populasi akhir hari" href={populationHref} value={last.known ? count(last.hens, "ekor") : null} detail={asOf} />
      <MetricCard icon={Egg} tone="earth" label="Panen telur tercatat" href={harvestHref}
        value={recorded.length ? count(recorded.reduce((sum, day) => sum + (day.eggs ?? 0), 0), "butir") : null}
        detail={`${completeDays} dari ${points.length} hari tercatat lengkap`} />
      <MetricCard icon={Percent} tone="adjustment" label="HDP" value={percentage(rates.hdp)}
        help="Hen-Day Production. Jumlah telur, termasuk telur cacat, dibagi jumlah ternak akhir hari pada hari yang tercatat, lalu dikali 100%." />
      <MetricCard icon={Gauge} tone="success" label="FCR" value={production.fcr === null ? null : formatQuantity(production.fcr)}
        detail={period.flockId ? "Tersedia untuk cakupan kandang atau farm" : "Kg pakan per kg telur"}
        help="Feed Conversion Ratio. Total pakan yang terukur dikonsumsi dibagi berat aktual seluruh telur, termasuk telur cacat. Hanya dihitung jika pengukuran lengkap dan nilainya positif." />
    </section>

  );

  const sections = {
    population: (<OverviewSection title="Populasi">
        <ChartCard title="Tren populasi" description="Jumlah ternak hidup pada akhir hari." points={points}
          series={series("hens", "Populasi")} unit="ekor" empty="Belum ada riwayat populasi" />
        <div className={metricGrid}>
          <MetricCard icon={Users} tone="adjustment" label="Kelompok aktif" value={last.known ? last.activeFlocks : null} detail={asOf} />
          <MetricCard icon={CircleMinus} label="Kematian tercatat"
            value={known.length ? count(known.reduce((sum, day) => sum + day.deaths, 0), "ekor") : null} detail="Dalam periode terpilih" />
        </div>
      </OverviewSection>),
    production: (<OverviewSection title="Produksi & pakan">
        <ChartCard title="Produksi telur" description="Jumlah telur pada hari dengan pencatatan lengkap, termasuk telur cacat."
          points={points} series={series("eggs", "Panen", "var(--chart-2)")} unit="butir" bars />
        <div className={metricGrid}>
          <MetricCard icon={Scale} tone="info" label="Berat panen" value={mass(production.eggGrams)} detail="Timbangan aktual termasuk telur cacat" />
          <MetricCard icon={Wheat} tone="success" label="Pakan dikonsumsi" value={mass(production.feedGrams)}
            detail={period.flockId ? "Pengukuran tersedia per kandang" : `${production.completedDays} dari ${production.expectedDays} hari memiliki pengukuran lengkap`} />
        </div>
      </OverviewSection>),
    health: (<OverviewSection title="Kesehatan">
      <div className={`${metricGrid} xl:grid-cols-4`}>
        <MetricCard icon={TriangleAlert} tone={vaccines.overdue ? "danger" : "neutral"} label="Vaksin terlambat" value={vaccines.overdue} detail={asOf} />
        <MetricCard icon={Syringe} tone="info" label="Vaksin dijadwalkan" value={vaccines.due} detail={`Mulai ${asOf}`} />
      </div>
    </OverviewSection>),
    cash: cash && (<OverviewSection title="Keuangan">
      <div className={`${metricGrid} xl:grid-cols-4`}>
        <MetricCard wide icon={Wallet} tone="info" label="Saldo kas farm" value={cash.count ? formatIDR(cash.balance) : null} detail={asOf}
          href={tableHref("/keuangan", dates)} />
        <MetricCard wide icon={ArrowLeftRight} tone="adjustment" label="Arus kas bersih" value={formatIDR(cash.net)}
          detail={`Masuk ${formatIDR(cash.income)} · Keluar ${formatIDR(cash.expense)}`} />
      </div>
      <ChartCard title="Arus kas harian" description="Pemasukan dan pengeluaran efektif menurut tanggal transaksi."
        points={cash.chart.hasRecords ? cash.chart.points : []} series={cashSeries} unit="Rp" bars tableOnly={!cash.chart.plotSafe} />
    </OverviewSection>),
  };
  const order = dashboardSections[role];

  return <>
    {metrics}
    {role === "pemilik" && <div className="flex flex-wrap gap-2">
      <Link href={tableHref("/laporan", { ...dates, kandang: period.barnId ?? "", kelompok: period.flockId ?? "" })}
        className={buttonVariants({ variant: "outline" })}>Lihat laporan operasional</Link>
      {cash && <Link href={tableHref("/laporan", { ...dates, jenis: "keuangan" })}
        className={buttonVariants({ variant: "outline" })}>Lihat laporan keuangan</Link>}
    </div>}
    {order[0] === "health" && sections.health}
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
      {order.filter((key) => key === "population" || key === "production").map((key) => <Fragment key={key}>{sections[key]}</Fragment>)}
    </div>
    {order.filter((key) => key === "cash" || key === "health" && order[0] !== "health")
      .map((key) => <Fragment key={key}>{sections[key]}</Fragment>)}
    <ChartDisclosure title="Rincian produksi dan stok">
      <div className="mt-3 grid min-w-0 gap-3 xl:grid-cols-2">
        <ChartCard title="HDP harian" description="Persentase panen terhadap populasi akhir hari pada tanggal yang sama."
          points={points} series={series("hdp", "HDP")} unit="%" />
        {!period.flockId && <>
          <ChartCard title="Konsumsi pakan" description="Pemakaian berdasarkan pengukuran sisa harian." points={points}
            series={series("feedKg", "Konsumsi", "var(--chart-3)")} unit="kg" bars />
          <ChartCard title="FCR harian" description="Hari tanpa pengukuran pakan atau berat telur yang valid ditampilkan kosong."
            points={points} series={series("fcr", "FCR", "var(--chart-2)")} unit="kg/kg" />
        </>}
        <div className={`${metricGrid} content-start`}>
          <MetricCard icon={CalendarCheck} tone="info" label="Hari dengan HDP tersedia" value={`${rates.measuredDays} / ${timeline.length}`} />
          <MetricCard icon={Percent} tone="adjustment" label="HHP" value={period.flockId ? percentage(rates.hhp) : null}
            detail={!period.flockId ? "Pilih kelompok untuk melihat HHP" : undefined}
            help="Hen-Housed Production. Jumlah telur yang dapat ditelusuri ke kelompok dibagi jumlah awal ternak kelompok pada hari yang memenuhi syarat, lalu dikali 100%." />
          {wholeFarm && <MetricCard icon={Warehouse} tone="info" label="Stok pakan gudang" href={tableHref("/pakan", { akhir: period.to })}
            value={mass(production.warehouseGrams)} detail={asOf} />}
          {!period.flockId && <MetricCard icon={House} tone="earth" label="Sisa pakan di kandang" value={mass(production.barnGrams)} detail={asOf} />}
        </div>
        {wholeFarm && <StockBreakdown stock={production.eggStock} asOf={asOf} />}
      </div>
    </ChartDisclosure>

  </>;
}

function StockBreakdown({ stock, asOf }: { stock: ReadModel["production"]["eggStock"]; asOf: string }) {
  const total = Object.values(stock).reduce((sum, value) => sum + value, 0);
  const categories = [...sortedCategories, "ungraded"] as const;
  return <Card size="sm">
    <CardHeader><CardTitle><h3>Komposisi stok telur</h3></CardTitle>
      <p className="text-xs text-muted-foreground">{asOf} · {count(total, "butir")} di gudang</p>
    </CardHeader>
    <CardContent>
      <dl className="space-y-2">
        {categories.map((category) => <div key={category} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
          <dt className="text-sm">{categoryLabels[category]}</dt>
          <dd className="text-sm font-medium tabular-nums">{count(stock[category], "butir")}</dd>
          {total > 0 && <div aria-hidden="true" className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-info-fg" style={{ width: `${stock[category] / total * 100}%` }} />
          </div>}
        </div>)}
      </dl>
    </CardContent>
  </Card>;
}
