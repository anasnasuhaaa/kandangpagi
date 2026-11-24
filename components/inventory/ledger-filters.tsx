"use client";

import { FilterToolbar, type FilterChoice } from "@/components/shared/filter-toolbar";
import { pageSizeQuery } from "@/lib/domain/table-pagination";
import { scopeTableParams, sortParams, tableHref, type TableSort } from "@/lib/domain/table-sort";
import { businessDate, shiftBusinessDate } from "@/lib/format";
import type { Choice } from "./ledger-form";

export type LedgerKindFilter = { value: string; choices: readonly Choice[] };

export function LedgerFilters({ path, tab, query, choices, filterLabel = "Kategori", kind, showPeriod = true, snapshot, scope, preserve = {} }: {
  path: string; tab: string; query: { from: string; to: string; search: string; filter: string; sort?: TableSort; pageSize?: number; defaultPeriod?: { from: string; to: string } };
  choices: Choice[];
  filterLabel?: string;
  kind?: LedgerKindFilter;
  showPeriod?: boolean;
  snapshot?: boolean;
  scope?: string;
  preserve?: Record<string, string>;
}) {
  const today = businessDate();
  const fields: FilterChoice[] = [
    ...(kind ? [{ name: "jenis", label: "Jenis aktivitas", choices: [{ value: "", label: "Semua aktivitas" }, ...kind.choices] }] : []),
    ...(choices.length ? [{ name: "filter", label: filterLabel, choices: [{ value: "", label: "Semua" }, ...choices] }] : []),
  ];
  return <FilterToolbar applied={{ ...(showPeriod ? { mulai: query.from, akhir: query.to } : {}), cari: query.search, filter: query.filter, jenis: kind?.value ?? "" }}
    period={showPeriod ? { from: query.from, to: query.to, today, defaultFrom: query.defaultPeriod?.from ?? shiftBusinessDate(today, -29), defaultTo: query.defaultPeriod?.to ?? today, snapshot } : undefined}
    searchLabel="Cari catatan" fields={() => fields}
    href={({ mulai, akhir, cari, filter, jenis }) => tableHref(path, { ...preserve,
      ...scopeTableParams({ mulai: snapshot ? "" : mulai ?? "", akhir: akhir ?? "", cari: cari ?? "", filter: filter ?? "", jenis: kind ? jenis ?? "" : "" }, scope),
      ...sortParams(query.sort, scope), ...scopeTableParams({ ukuran: pageSizeQuery(query.pageSize ?? 12) }, scope), tab,
    })} />;
}
