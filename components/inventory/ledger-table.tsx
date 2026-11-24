import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { actionColumn, DataCell, DataTable, DataTableRow, detailsColumn, type DataColumn } from "@/components/shared/data-table";
import { StatusBadge, type StatusPresentation } from "@/components/shared/status-badge";
import { PendingLink } from "@/components/shared/navigation-feedback";
import { RowDetail } from "@/components/shared/row-detail";
import { buttonVariants } from "@/components/ui/button";
import { pageSizeQuery } from "@/lib/domain/table-pagination";
import { businessDate, shiftBusinessDate } from "@/lib/format";
import { PageLinks } from "@/components/shared/page-links";
import { scopeTableParams, sortParams, sortTableRows, tableHref, type SortValue, type TableSort } from "@/lib/domain/table-sort";
import { LedgerFilters, type LedgerKindFilter } from "./ledger-filters";

export type LedgerCell = string | { value: SortValue; content: ReactNode };
export type LedgerRow = { id: string; cells: LedgerCell[]; search: string; filter?: string; actions?: ReactNode };

export function ledgerCell(value: SortValue, content: ReactNode): LedgerCell {
  return { value, content };
}

export function ledgerBadge(presentation: StatusPresentation, icon?: LucideIcon): LedgerCell {
  return ledgerCell(presentation.label, <StatusBadge {...presentation} icon={icon} />);
}

export function LedgerTable({
  path, label, tab, rows, columns, query, choices = [], filterLabel, kind, showPeriod = true, snapshot = false, empty, showFilters = true, scope, preserve = {}, actionsAllowed,
}: {
  path: string; label: string; tab: string; rows: LedgerRow[]; columns: DataColumn[];
  query: { from: string; to: string; search: string; page: number; pageSize: number; filter: string; sort?: TableSort; defaultPeriod?: { from: string; to: string } };
  choices?: { value: string; label: string }[];
  filterLabel?: string;
  kind?: LedgerKindFilter;
  showPeriod?: boolean;
  showFilters?: boolean;
  snapshot?: boolean;
  scope?: string;
  preserve?: Record<string, string>;
  empty?: ReactNode;
  actionsAllowed?: boolean;
}) {
  const { pageSize } = query;
  const filter = choices.some(({ value }) => value === query.filter) ? query.filter : "";
  const needle = query.search.toLocaleLowerCase("id-ID");
  const matching = rows.filter((row) => row.search.toLocaleLowerCase("id-ID").includes(needle)
    && (!filter || row.filter?.split(",").includes(filter)));
  const columnIndex = columns.findIndex(({ key }) => key === query.sort?.column);
  const sort = columnIndex >= 0 ? query.sort : undefined;
  const ordered = sort ? sortTableRows(matching, sort.direction, ({ cells }) => {
    const cell = cells[columnIndex];
    return typeof cell === "string" ? cell : cell.value;
  }) : matching;
  const pages = Math.max(1, Math.ceil(ordered.length / pageSize));
  const current = Math.min(query.page, pages);
  const start = (current - 1) * pageSize;
  const pageRows = ordered.slice(start, start + pageSize);
  const hasActions = actionsAllowed ?? rows.some(({ actions }) => Boolean(actions));
  const wide = columns.length >= 6;
  const filters = { ...(showPeriod ? { mulai: snapshot ? "" : query.from, akhir: query.to } : {}),
    cari: query.search, filter, ...(kind?.value ? { jenis: kind.value } : {}) };
  const size = scopeTableParams({ ukuran: pageSizeQuery(pageSize) }, scope);
  const params = { ...preserve, ...(showFilters ? scopeTableParams(filters, scope) : {}), ...size, tab };
  const today = businessDate();
  const defaultTo = query.defaultPeriod?.to ?? today;
  const defaultFrom = query.defaultPeriod?.from ?? shiftBusinessDate(today, -29);
  const narrowed = Boolean(query.search || filter || kind?.value || showPeriod && (query.to !== defaultTo || !snapshot && query.from !== defaultFrom));
  const tableColumns = [...columns, ...(wide ? [detailsColumn] : []), ...(hasActions ? [actionColumn] : [])];
  const reset = tableHref(path, { ...preserve, ...size, ...sortParams(sort, scope), tab });
  return (
    <DataTable label={label} columns={tableColumns} visibility={wide} bounded={pageRows.length > 15}
      sorting={{ current: sort, path, query: params, scope }}
      toolbar={showFilters && <LedgerFilters key={JSON.stringify(filters)}
        path={path} tab={tab} query={{ ...query, filter, sort }} choices={choices} filterLabel={filterLabel} kind={kind} showPeriod={showPeriod} snapshot={snapshot} scope={scope} preserve={preserve} />}
      empty={empty ?? <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 p-4">
        <div>
          <p className="text-sm font-medium">{narrowed ? "Tidak ada hasil yang cocok" : "Belum ada catatan"}</p>
          <p className="text-xs text-muted-foreground">{narrowed ? "Periksa kata kunci, periode, atau filter yang diterapkan." : "Catatan akan tampil setelah tersimpan."}</p>
        </div>
        {narrowed && <PendingLink href={reset} scroll={false} className={buttonVariants({ variant: "outline" })}>Reset filter tabel</PendingLink>}
      </div>}
      pagination={<PageLinks label={label} path={path} current={current} pages={pages} total={ordered.length} pageSize={pageSize} sizes={showFilters || rows.length > 12} scope={scope}
        query={{ ...params, ...sortParams(sort, scope) }} />}>
      {pageRows.length ? pageRows.map((row, index) => (
        <DataTableRow key={row.id} number={start + index + 1}>
          {row.cells.map((cell, index) => (
            <DataCell key={columns[index].key} column={columns[index]}>{typeof cell === "string" ? cell : cell.content}</DataCell>
          ))}
          {wide && <DataCell column={detailsColumn}><RowDetail table={label} number={start + index + 1}
            fields={columns.map((column, index) => {
              const cell = row.cells[index];
              return { label: column.label, content: typeof cell === "string" ? cell : cell?.content ?? "—" };
            })} /></DataCell>}
          {hasActions && <DataCell column={actionColumn}>{row.actions}</DataCell>}
        </DataTableRow>
      )) : undefined}
    </DataTable>
  );
}
