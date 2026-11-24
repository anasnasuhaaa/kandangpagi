"use client";

import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { pageSizeQuery } from "@/lib/domain/table-pagination";
import { sortParams, tableHref, type TableSort } from "@/lib/domain/table-sort";
import { shiftBusinessDate } from "@/lib/format";

type Choice = { value: string; label: string };

export function PopulationFilters({
  path, tab, from, to, search, barnId, flockId, barns, flocks, today, sort, pageSize = 12,
}: {
  path: string; tab?: "kandang" | "kelompok" | "mutasi" | "riwayat"; from: string; to: string; search?: string;
  barnId?: string; flockId?: string; barns: Choice[]; flocks: Choice[]; today: string; sort?: TableSort; pageSize?: number;
}) {
  const snapshot = tab === "kelompok";
  return <FilterToolbar applied={{ mulai: from, akhir: to, kandang: barnId ?? "", kelompok: flockId ?? "", cari: search ?? "" }}
    period={{ from, to, today, defaultFrom: shiftBusinessDate(today, tab ? -29 : -6), defaultTo: today, snapshot }}
    searchLabel={search === undefined ? undefined : "Cari nama atau kode"}
    fields={() => [
      { name: "kandang", label: "Kandang", choices: [{ value: "", label: "Semua kandang" }, ...barns] },
      { name: "kelompok", label: "Kelompok", choices: [{ value: "", label: "Semua kelompok" }, ...flocks] },
    ]}
    href={(values) => tableHref(path, { ...values, ...(snapshot ? { mulai: "" } : {}), ...sortParams(sort), ukuran: pageSizeQuery(pageSize), tab: tab ?? "" })} />;
}
