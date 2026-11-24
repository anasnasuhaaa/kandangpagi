import { tableHref } from "./table-sort";

export const recordingActions = {
  panen: { path: "/produksi-telur", tab: "panen", label: "Catat panen" },
  sortir: { path: "/produksi-telur", tab: "sortir", label: "Sortir telur" },
  distribusi: { path: "/pakan", tab: "aktivitas", jenis: "keluar", label: "Kirim pakan" },
  sisa: { path: "/pakan", tab: "sisa", label: "Catat sisa pakan" },
  pembelian: { path: "/pakan", tab: "aktivitas", jenis: "masuk", label: "Catat pembelian pakan" },
  mutasi: { path: "/populasi", tab: "mutasi", label: "Catat mutasi ternak" },
  kesehatan: { path: "/kesehatan", tab: "kejadian", label: "Catat kesehatan" },
  pemasukan: { path: "/keuangan", tab: "pemasukan", label: "Catat pemasukan" },
  "reseller-masuk": { path: "/reseller", tab: "masuk", label: "Catat stok masuk" },
  "reseller-jual": { path: "/reseller", tab: "penjualan", label: "Catat penjualan" },
  "reseller-kas": { path: "/reseller", tab: "kas", label: "Catat kas usaha" },
} as const;
export type RecordingIntent = keyof typeof recordingActions;

export function recordingHref(intent: RecordingIntent, today: string) {
  const action = recordingActions[intent];
  return tableHref(action.path, { tab: action.tab, jenis: "jenis" in action ? action.jenis : "", akhir: today, catat: intent });
}

export function canOpenRecording(raw: unknown, path: string, tab: string, intent: RecordingIntent, kind?: string) {
  const action = recordingActions[intent];
  return raw === intent && action.path === path && action.tab === tab && (!("jenis" in action) || action.jenis === kind);
}
