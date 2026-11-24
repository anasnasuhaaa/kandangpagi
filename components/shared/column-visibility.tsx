"use client";

import { Columns3 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import type { DataColumn } from "@/lib/domain/table-sort";

export const defaultHiddenColumns = new Set(["note", "review", "recorded"]);

export function ColumnVisibility({ columns, children, sortColumn, toolbar }: {
  columns: readonly DataColumn[]; children: ReactNode; sortColumn?: string; toolbar?: ReactNode;
}) {
  const id = useId();
  const optional = columns.slice(2).filter(({ key, variant }) => key !== "details" && variant !== "actions" && /^[a-z0-9_-]+$/.test(key));
  const defaults = optional.filter(({ key }) => defaultHiddenColumns.has(key)).map(({ key }) => key);
  const [hidden, setHidden] = useState(defaults);
  const enabled = columns.length >= 6 && optional.length > 0;
  const selector = enabled ? optional.filter(({ key }) => key !== sortColumn && hidden.includes(key))
    .map(({ key }) => `[data-table-view="${id}"] [data-column="${key}"]`).join(",\n") : "";

  return <div className="min-w-0" data-table-view={id}>
    {selector && <style>{`${selector}{display:none}`}</style>}
    {(toolbar || enabled) && <div className="flex min-w-0 flex-wrap items-start gap-2 border-b p-3 sm:p-4">
      {toolbar && <div className="min-w-0 flex-1 basis-60">{toolbar}</div>}
      {enabled && <Popover>
        <PopoverTrigger render={<Button type="button" variant="outline" className="min-h-11" />}><Columns3 aria-hidden="true" /> Kolom</PopoverTrigger>
        <PopoverContent align="end" className="max-h-(--available-height) max-w-[calc(100vw-1rem)] overflow-y-auto p-3">
          <PopoverTitle>Kolom tabel</PopoverTitle>
          {optional.map(({ key, label }) => {
            const sorted = key === sortColumn;
            return <label key={key} className="flex min-h-9 items-center gap-2">
              <Checkbox checked={sorted || !hidden.includes(key)} disabled={sorted}
                onCheckedChange={(checked) => setHidden((prior) => checked ? prior.filter((item) => item !== key) : [...prior, key])} />
              <span>{label}{sorted && " · sedang diurutkan"}</span>
            </label>;
          })}
          <Button type="button" variant="ghost" className="justify-start" onClick={() => setHidden(defaults)}>Pulihkan kolom bawaan</Button>
        </PopoverContent>
      </Popover>}
    </div>}
    {children}
  </div>;
}
