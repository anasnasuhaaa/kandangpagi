"use client";

import { FilterToolbar, type FilterChoice } from "@/components/shared/filter-toolbar";
import { categoryLabels } from "@/lib/domain/production-input";
import { cashFilterLabels, reportNames, reportDefaultDays, reportPeriod, type ReportFamily, type ReportInput } from "@/lib/domain/report";
import { resellerCategoryLabels } from "@/lib/domain/reseller";
import { tableHref } from "@/lib/domain/table-sort";
import { businessDate } from "@/lib/format";
import type { ReportFilters as Options } from "@/server/services/reports";

const all = { value: "", label: "Semua" };
const choices = (labels: Record<string, string>) => [all, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];

export function ReportFilters({ selected, options, from, to }: {
  selected: ReportInput & { jenis: ReportFamily }; options: Options; from: string; to: string;
}) {
  const today = businessDate();
  const defaultPeriod = reportPeriod({}, today);
  const applied = Object.fromEntries(Object.entries({ ...selected, mulai: from, akhir: to })
    .filter((entry): entry is [string, string] => Boolean(entry[1])));
  const defaultFamily = options.families[0];
  function fields({ jenis }: Record<string, string>): FilterChoice[] {
    return [
      ...(options.families.length > 1 ? [{
        name: "jenis", label: "Jenis laporan", choices: options.families.map((value) => ({ value, label: reportNames[value] })),
      }] : []),
      ...(jenis === "operasional" ? [
        { name: "kandang", label: "Kandang", choices: [all, ...options.barns] },
        { name: "kelompok", label: "Kelompok", choices: [all, ...options.flocks] },
      ] : []),
      ...(jenis !== "keuangan" ? [{ name: "kategori", label: "Kategori telur", choices: choices(jenis === "reseller" ? resellerCategoryLabels : categoryLabels) }] : []),
      ...(jenis !== "operasional" ? [{ name: "transaksi", label: "Jenis kas", choices: choices(cashFilterLabels) }] : []),
    ];
  }

  return <FilterToolbar applied={applied} defaults={{ jenis: defaultFamily }} searchLabel="Pencarian rincian"
    period={{ from, to, today, defaultFrom: defaultPeriod.from, defaultTo: defaultPeriod.to, optionalDays: reportDefaultDays }}
    fields={fields} normalize={(values) => {
      const normalized = { ...values, jenis: values.jenis || defaultFamily };
      const active = fields(normalized);
      for (const name of ["kandang", "kelompok", "kategori", "transaksi"]) {
        if (!active.find((field) => field.name === name)?.choices.some(({ value }) => value === normalized[name as keyof typeof normalized])) {
          Object.assign(normalized, { [name]: "" });
        }
      }
      return normalized;
    }}
    href={(values) => tableHref("/laporan", values)} />;
}
