import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendChart } from "./trend-chart";
import type { ChartPoint, ChartSeries } from "@/lib/domain/dashboard";
import { formatDate, formatQuantity } from "@/lib/format";

export function ChartCard({ title, description, points, series, unit, bars, empty = "Data belum tersedia pada periode ini.", tableOnly = false }: {
  title: string; description: string; points: ChartPoint[]; series: ChartSeries[];
  unit?: string; bars?: boolean; empty?: string; tableOnly?: boolean;
}) {
  const available = tableOnly || points.some((row) => series.some(({ key }) => typeof row[key] === "number"));
  return <Card className="min-w-0" size="sm">
    <CardHeader>
      <CardTitle><h3>{title}</h3></CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
    <CardContent className="space-y-2">
      {!available && <p className="grid min-h-20 place-content-center rounded-md border border-dashed p-3 text-center text-sm text-muted-foreground">{empty}</p>}
      {available && <>
        {!tableOnly && <>
          <TrendChart title={title} points={points} series={series} unit={unit} bars={bars} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {series.map(({ key, label, color }) => <span key={key} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: color }} />{label}{unit && ` (${unit})`}
            </span>)}
          </div>
        </>}
        {tableOnly && <p className="text-sm text-muted-foreground">Nominal lengkap tersedia pada tabel.</p>}
        <details open={tableOnly || undefined}>
          <summary className="cursor-pointer rounded text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary">Data {title.toLocaleLowerCase("id-ID")}</summary>
          <Table aria-label={`Data ${title.toLocaleLowerCase("id-ID")}`}>
            <TableHeader><TableRow><TableHead scope="col">Tanggal (WIB)</TableHead>
              {series.map(({ key, label }) => <TableHead scope="col" key={key} className="text-right">{label}{unit && ` (${unit})`}</TableHead>)}
            </TableRow></TableHeader>
            <TableBody>{points.map((row) => <TableRow key={row.day}>
              <TableCell>{formatDate(row.day)}</TableCell>
              {series.map(({ key }) => {
                const value = row[key];
                return <TableCell key={key} className="text-right tabular-nums">{row.labels?.[key] ?? (typeof value === "number" ? formatQuantity(value) : "—")}</TableCell>;
              })}
            </TableRow>)}</TableBody>
          </Table>
        </details>
      </>}
    </CardContent>
  </Card>;
}
