import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { tableHref } from "@/lib/domain/table-sort";
import { formatDate, formatQuantity } from "@/lib/format";
import type { dailyOperations } from "@/server/services/operations";

function coverage({ recorded, expected }: { recorded: number; expected: number }, unit: string) {
  if (!expected) return { label: "Tidak berlaku", tone: "neutral" as const, detail: "" };
  return {
    label: recorded === expected ? "Tercatat lengkap" : recorded ? "Tercatat sebagian" : "Belum tercatat",
    tone: recorded === expected ? "success" as const : "warning" as const,
    detail: `${recorded} dari ${expected} ${unit}`,
  };
}

export function DailyRecording({ data }: { data: Awaited<ReturnType<typeof dailyOperations>> }) {
  const { today, harvest, feedClose, distributions, ungraded } = data;
  const tanggal = { mulai: today, akhir: today };
  const rows = [
    { key: "harvest", title: "Pengamatan panen", ...coverage(harvest, "kandang"), href: tableHref("/produksi-telur", { ...tanggal, tab: "panen" }) },
    { key: "feed", title: "Sisa pakan harian", ...coverage(feedClose, "pasangan kandang dan pakan"), href: tableHref("/pakan", { ...tanggal, tab: "sisa" }) },
    { key: "issue", title: "Distribusi pakan", label: distributions ? "Tercatat" : "Belum tercatat", tone: distributions ? "success" as const : "neutral" as const,
      detail: distributions ? `${formatQuantity(distributions)} pengiriman` : "", href: tableHref("/pakan", { ...tanggal, tab: "aktivitas", jenis: "keluar" }) },
    { key: "sort", title: "Telur belum disortir", label: ungraded ? "Menunggu sortir" : "Stok kosong", tone: ungraded ? "info" as const : "neutral" as const,
      detail: `${formatQuantity(ungraded)} butir di gudang`, href: tableHref("/produksi-telur", { akhir: today, tab: "stok", filter: "ungraded" }) },
  ];

  return <Card size="sm" role="region" aria-label="Pencatatan hari ini">
    <CardHeader><CardTitle><h2>Pencatatan hari ini</h2></CardTitle>
      <p className="text-xs text-muted-foreground">{formatDate(today)} WIB · Seluruh peternakan</p>
    </CardHeader>
    <CardContent>
      <ul className="grid gap-x-4 sm:grid-cols-2">
        {rows.map(({ key, title, label, tone, detail, href }) => <li key={key} className="flex min-w-0 flex-wrap items-start justify-between gap-2 border-t py-2">
          <div className="min-w-0">
            <Link href={href} className="text-sm font-medium hover:underline">{title}</Link>
            {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
          </div>
          <StatusBadge label={label} tone={tone} />
        </li>)}
      </ul>
      {feedClose.stale > 0 && <p className="pt-2 text-xs text-warning-fg">{feedClose.stale} pengukuran sisa perlu verifikasi ulang.</p>}
    </CardContent>
  </Card>;
}
