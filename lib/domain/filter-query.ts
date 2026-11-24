import { businessDate, shiftBusinessDate } from "../format";
import { businessDateSchema } from "../validation";
import { tableHref } from "./table-sort";

export const datePresets = [
  { value: "today", label: "Hari ini" }, { value: "yesterday", label: "Kemarin" },
  { value: "week", label: "7 hari terakhir" }, { value: "month", label: "30 hari terakhir" },
  { value: "calendar-month", label: "Bulan ini" }, { value: "custom", label: "Rentang khusus" },
] as const;

export function presetPeriod(preset: string, today = businessDate()) {
  switch (preset) {
    case "today": return { mulai: today, akhir: today };
    case "yesterday": {
      const yesterday = shiftBusinessDate(today, -1);
      return { mulai: yesterday, akhir: yesterday };
    }
    case "week": return { mulai: shiftBusinessDate(today, -6), akhir: today };
    case "month": return { mulai: shiftBusinessDate(today, -29), akhir: today };
    case "calendar-month": return { mulai: today.slice(0, 8) + "01", akhir: today };
    default: return undefined;
  }
}

export function filterPeriodValid(from: string, to: string, today: string) {
  return businessDateSchema.safeParse(from).success && businessDateSchema.safeParse(to).success
    && to <= today && from <= to && from >= shiftBusinessDate(to, -89);
}

export function moduleTabHref(path: string, tab: string, applied: Record<string, string>) {
  const keys = path === "/populasi" ? ["mulai", "akhir", "kandang", "kelompok"]
    : path === "/pakan" && tab !== "jenis" ? ["mulai", "akhir", "filter"]
    : ["/kesehatan", "/produksi-telur", "/keuangan", "/reseller"].includes(path) ? ["mulai", "akhir"] : [];
  return tableHref(path, { ...Object.fromEntries(keys.map((key) => [key, applied[key] ?? ""])), tab });
}

export function feedNavigationHref(tab: string, raw: { get(name: string): string | null }) {
  const to = raw.get("akhir") ?? "";
  const from = raw.get("mulai") ?? "";
  const akhir = businessDateSchema.safeParse(to).success && to <= businessDate() ? to : "";
  return moduleTabHref("/pakan", tab, {
    akhir, ...(filterPeriodValid(from, to, businessDate()) ? { mulai: from } : {}),
    filter: (raw.get("filter") ?? "").slice(0, 100),
  });
}
