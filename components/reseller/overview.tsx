import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Boxes, Wallet } from "lucide-react";
import { QuickRecording } from "@/components/shared/quick-recording";
import { ChartDisclosure } from "@/components/shared/chart-disclosure";
import { ChartCard } from "@/components/shared/chart-card";
import { MetricCard, metricGrid } from "@/components/shared/module";
import { buttonVariants } from "@/components/ui/button";
import { dailyCashChart } from "@/lib/domain/dashboard";
import { tableHref } from "@/lib/domain/table-sort";
import { datesBetween, formatDate, formatIDR, formatQuantity } from "@/lib/format";
import type { resellerView } from "@/server/services/reseller";

export function ResellerOverview({ data, period, stockHome, today }: {
  data: Awaited<ReturnType<typeof resellerView>>;
  period: { from: string; to: string };
  stockHome: boolean;
  today: string;
}) {
  const dates = { mulai: period.from, akhir: period.to };
  const sold = new Map<string, number>();
  const daily = new Map<string, { day: string; income: bigint; expense: bigint }>();
  for (const event of data.events) {
    if (!event.active || event.reversesId) continue;
    if (event.kind === "sale" && event.stock) {
      sold.set(event.day, (sold.get(event.day) ?? 0) - event.stock.deltaPieces);
    }
    if (event.cash?.direction !== "income" && event.cash?.direction !== "expense") continue;
    const row = daily.get(event.day) ?? { day: event.day, income: BigInt(0), expense: BigInt(0) };
    if (event.cash.direction === "income") row.income += event.cash.deltaIdr;
    else row.expense -= event.cash.deltaIdr;
    daily.set(event.day, row);
  }
  const cash = dailyCashChart(period, [...daily.values()]);
  const asOf = formatDate(period.to);
  const to = (tab: string) => tableHref("/reseller", { ...dates, tab });

  return <section aria-label="Ringkasan reseller" className="space-y-3">
    <div className={`${metricGrid} xl:grid-cols-4`}>
      <MetricCard icon={Boxes} tone="earth" label="Stok tersedia" value={`${formatQuantity(Object.values(data.balances).reduce((sum, value) => sum + value, 0))} butir`} detail={asOf} />
      {stockHome && <MetricCard icon={ArrowUpRight} tone="adjustment" href={to("penjualan")} label="Telur terjual"
        value={`${formatQuantity([...sold.values()].reduce((sum, value) => sum + value, 0))} butir`} detail="Periode terpilih" />}
      <MetricCard wide icon={ArrowDownLeft} tone="success" label="Pemasukan" value={formatIDR(data.finance.income)} detail="Periode terpilih" />
      {!stockHome && <MetricCard wide icon={ArrowUpRight} tone="danger" label="Pengeluaran" value={formatIDR(data.finance.expense)} detail="Periode terpilih" />}
      <MetricCard wide icon={Wallet} tone="info" href={stockHome ? to("kas") : undefined} label="Saldo kas" value={formatIDR(data.finance.balance)} detail={asOf} />
    </div>
    {stockHome && <>
      <QuickRecording today={today} actions={["reseller-masuk", ...(period.to === today && Object.values(data.balances).some((balance) => balance > 0) ? ["reseller-jual" as const] : []), "reseller-kas"]} />
      <nav aria-label="Tautan reseller" className="flex flex-wrap gap-2">
        <Link href={tableHref("/laporan", { ...dates, jenis: "reseller" })} className={buttonVariants({ variant: "outline" })}>Lihat laporan usaha</Link>
      </nav>
      <ChartDisclosure title="Rincian penjualan dan kas">
        <div className="mt-3 grid min-w-0 gap-3 xl:grid-cols-2">
          <ChartCard title="Penjualan harian" description="Jumlah butir menurut catatan penjualan yang berlaku."
            points={sold.size ? datesBetween(period.from, period.to).map((day) => ({ day, sold: sold.get(day) ?? 0 })) : []}
            series={[{ key: "sold", label: "Terjual", color: "var(--chart-1)" }]} unit="butir" bars />
          <ChartCard title="Arus kas usaha" description={`Pengeluaran periode ini ${formatIDR(data.finance.expense)}.`}
            points={cash.hasRecords ? cash.points : []} tableOnly={!cash.plotSafe} unit="Rp" bars series={[
              { key: "income", label: "Pemasukan", color: "var(--success-fg)" },
              { key: "expense", label: "Pengeluaran", color: "var(--danger-fg)" },
            ]} />
        </div>
      </ChartDisclosure>
    </>}
  </section>;
}
