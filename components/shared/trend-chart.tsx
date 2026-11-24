"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import type { ChartPoint, ChartSeries } from "@/lib/domain/dashboard";
import { formatDate, formatQuantity } from "@/lib/format";

const tick = { fill: "var(--muted-foreground)" };
const compact = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

export function TrendChart({ title, points, series, unit, bars }: {
  title: string; points: ChartPoint[]; series: ChartSeries[]; unit?: string; bars?: boolean;
}) {
  const config: ChartConfig = Object.fromEntries(series.map(({ key, label, color }) => [key, { label, color }]));
  const Chart = bars ? BarChart : LineChart;
  return <ChartContainer config={config} className="aspect-auto h-48 w-full min-w-0 sm:h-56 [&_svg.recharts-surface:focus-visible]:outline-2 [&_svg.recharts-surface:focus-visible]:-outline-offset-2 [&_svg.recharts-surface:focus-visible]:outline-primary">
    <Chart accessibilityLayer aria-label={title} data={points} margin={{ left: 0, right: 12, top: 12 }}>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="day" tickFormatter={(day: string) => `${day.slice(8)}/${day.slice(5, 7)}`}
        tick={tick} tickMargin={8} tickLine={false} axisLine={false} minTickGap={16} />
      <YAxis tick={tick} width={40} tickFormatter={(value: number) => compact.format(value)} tickLine={false} axisLine={false} />
      <ChartTooltip filterNull={false} content={({ payload, active, label }) => {
        if (!active || !payload?.length || typeof label !== "string") return null;
        const row = points.find((point) => point.day === label);
        if (!row) return null;
        return <div className="rounded-md border bg-popover p-2 text-xs text-popover-foreground shadow-sm">
          <p className="mb-1 font-semibold">{formatDate(label)}</p>
          {series.map(({ key, label: caption }) => {
            const value = row[key];
            return <p key={key}>{caption} · {row.labels?.[key] ?? (typeof value === "number" ? `${formatQuantity(value)}${unit ? ` ${unit}` : ""}` : "Belum tersedia")}</p>;
          })}
        </div>;
      }} />
      {series.map(({ key }) => bars
        ? <Bar key={key} dataKey={key} fill={`var(--color-${key})`} radius={[3, 3, 0, 0]} isAnimationActive={false} />
        : <Line key={key} dataKey={key} stroke={`var(--color-${key})`} strokeWidth={2}
          dot={{ r: points.length < 32 ? 2 : 1 }} activeDot={{ r: 4 }} connectNulls={false} isAnimationActive={false} />)}
    </Chart>
  </ChartContainer>;
}
