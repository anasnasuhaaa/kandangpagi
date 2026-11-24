"use client";

import { CalendarDays, ListFilter, Search, X } from "lucide-react";
import { NavigationIndicator, usePendingNavigation } from "./navigation-feedback";
import { useId, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { useIsMobile } from "@/hooks/use-mobile";
import { datePresets, filterPeriodValid, presetPeriod } from "@/lib/domain/filter-query";
import { formatBusinessPeriod, formatDate, shiftBusinessDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DateField } from "./date-field";
import { ChoiceField, FormError } from "./form-fields";

type Values = Record<string, string>;
export type FilterChoice = { name: string; label: string; choices: readonly { value: string; label: string }[] };
type Period = { from: string; to: string; today: string; defaultFrom: string; defaultTo: string; snapshot?: boolean; optionalDays?: number };
const searchSchema = z.string().trim().max(100, "Gunakan maksimal 100 karakter.");

export function FilterToolbar({ applied, defaults = {}, period, searchLabel, fields, href, normalize = (values) => values }: {
  applied: Values;
  defaults?: Values;
  period?: Period;
  searchLabel?: string;
  fields: (values: Values) => FilterChoice[];
  href: (values: Values) => string;
  normalize?: (values: Values) => Values;
}) {
  const { pending, navigate } = usePendingNavigation();
  const mobile = useIsMobile();
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const periodRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(applied);
  const [search, setSearch] = useState(applied.cari ?? "");
  const [searchError, setSearchError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [opensFromPeriod, setOpensFromPeriod] = useState(false);

  const periodText = period && `${period.snapshot ? "Per " : ""}${formatDate(period.snapshot ? period.to : period.from)}${!period.snapshot && period.from !== period.to ? ` – ${formatDate(period.to)}` : ""} WIB`;
  const visiblePeriod = period && `${period.snapshot ? "Per " : ""}${formatBusinessPeriod(period.snapshot ? period.to : period.from, period.to)}`;
  const customPeriod = period && (period.to !== period.defaultTo || !period.snapshot && period.from !== period.defaultFrom);
  const chips = fields(applied).flatMap((field) => {
    const value = applied[field.name];
    const label = field.choices.find((choice) => choice.value === value)?.label;
    return value && value !== defaults[field.name] && label ? [{ name: field.name, label: `${field.label} · ${label}` }] : [];
  });

  function apply(values: Values) {
    navigate(href(normalize(values)));
  }

  function changeOpen(next: boolean) {
    if (next) {
      setDraft(applied);
      setFilterError("");
    }
    setOpen(next);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = searchSchema.safeParse(search);
    if (!parsed.success) return setSearchError(parsed.error.issues[0].message);
    setSearchError("");
    apply({ ...applied, cari: parsed.data });
  }

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (period) {
      const end = draft.akhir || (period.optionalDays ? period.today : "");
      const start = period.snapshot ? end : draft.mulai || (period.optionalDays && end ? shiftBusinessDate(end, 1 - period.optionalDays) : "");
      if (!filterPeriodValid(start, end, period.today)) {
        return setFilterError(period.snapshot ? "Pilih tanggal sampai hari ini." : "Pilih rentang berurutan, maksimal 90 hari sampai hari ini.");
      }
    }
    apply(draft);
    changeOpen(false);
  }

  function reset() {
    setSearch("");
    setSearchError("");
    apply(defaults);
  }

  const filter = <form onSubmit={submitFilters} noValidate className="grid min-w-0 gap-3 sm:grid-cols-2" aria-label="Filter catatan">
    {period && <>
      {!period.snapshot && <DateField name="mulai" label="Tanggal mulai (WIB)" defaultValue={draft.mulai} max={period.today}
        onValueChange={(value) => setDraft((prior) => ({ ...prior, mulai: value }))} />}
      <DateField name="akhir" label={period.snapshot ? "Posisi per tanggal (WIB)" : "Tanggal akhir (WIB)"} defaultValue={draft.akhir} max={period.today}
        onValueChange={(value) => setDraft((prior) => ({ ...prior, akhir: value }))} />
    </>}
    {fields(draft).map(({ name, label, choices }) => <ChoiceField key={name} name={name} label={label} choices={choices} value={draft[name] ?? ""}
      onValueChange={(value) => setDraft((prior) => normalize({ ...prior, [name]: value ?? "" }))} />)}
    <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
      <FormError message={filterError} />
      <Button type="button" variant="ghost" className="min-h-11" onClick={() => changeOpen(false)}>Batal</Button>
      <Button type="submit" className="min-h-11">Terapkan filter</Button>
    </div>
  </form>;
  const filterTrigger = <Button ref={triggerRef} type="button" variant="outline" className="min-h-11" onClick={() => setOpensFromPeriod(false)} />;
  const filterLabel = <><ListFilter aria-hidden="true" /> Filter{chips.length > 0 && ` (${chips.length})`}</>;
  return <div className="relative min-w-0 space-y-2" aria-busy={pending || undefined}>
    <NavigationIndicator pending={pending} />
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {searchLabel && <form noValidate onSubmit={submitSearch} className="flex min-w-0 flex-1 basis-52 items-center gap-1" role="search" aria-label={searchLabel}>
        <div className="relative min-w-0 flex-1">
          <Input id={id} name="cari" type="text" enterKeyHint="search" aria-label={searchLabel} placeholder={searchLabel} className="min-h-11 pr-11 text-base sm:text-sm"
            value={search} onChange={(event) => setSearch(event.target.value)} aria-invalid={Boolean(searchError) || undefined} aria-describedby={searchError ? `${id}-error` : undefined} />
          {search && <Button type="button" variant="ghost" size="icon-sm" className="absolute inset-y-0 right-0.5 my-auto size-10" aria-label="Hapus pencarian"
            onClick={() => { setSearch(""); setSearchError(""); document.getElementById(id)?.focus(); if (applied.cari) apply({ ...applied, cari: "" }); }}>
            <X aria-hidden="true" />
          </Button>}
        </div>
        <Button type="submit" size="icon" variant="outline" className="size-11" aria-label="Cari"><Search aria-hidden="true" /></Button>
      </form>}
      {period && !period.snapshot && <Select<string> value={null} onValueChange={(value) => {
        const range = value && presetPeriod(value, period.today);
        if (range) apply({ ...applied, ...range });
        else { setOpensFromPeriod(true); changeOpen(true); }
      }}>
        <SelectTrigger ref={periodRef} aria-label={`Periode · ${periodText}`} className="h-auto min-h-11 min-w-0 max-w-full">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" /><span className="text-left whitespace-normal">{visiblePeriod}</span>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>{datePresets.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
      </Select>}
      {period?.snapshot && <span className="text-sm text-muted-foreground">{visiblePeriod}</span>}
      {(period || fields(applied).length > 0) && (mobile
        ? <Sheet open={open} onOpenChange={changeOpen}>
          <SheetTrigger render={filterTrigger}>{filterLabel}</SheetTrigger>
          <SheetContent side="bottom" className="max-h-[88dvh] gap-0 overflow-y-auto pb-[env(safe-area-inset-bottom)]" finalFocus={opensFromPeriod ? periodRef : triggerRef}>
            <SheetHeader><SheetTitle>Filter catatan</SheetTitle></SheetHeader>
            <div className="px-4 pb-4">{filter}</div>
          </SheetContent>
        </Sheet>
        : <Popover open={open} onOpenChange={changeOpen}>
          <PopoverTrigger render={filterTrigger}>{filterLabel}</PopoverTrigger>
          <PopoverContent align="end" className="w-[27rem] max-w-[calc(100vw-1rem)] p-4" finalFocus={opensFromPeriod ? periodRef : triggerRef} aria-label="Filter catatan">
            <PopoverTitle>Filter catatan</PopoverTitle>{filter}
          </PopoverContent>
        </Popover>)}
    </div>
    {searchError && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{searchError}</p>}
    {(chips.length > 0 || customPeriod || applied.cari) && <div className="flex flex-wrap items-center gap-1">
      {chips.map(({ name, label }) => <Button key={name} type="button" variant="secondary" size="sm" aria-label={`Hapus filter ${label}`}
        onClick={() => apply({ ...applied, [name]: defaults[name] ?? "" })}>{label}<X aria-hidden="true" /></Button>)}
      <Button type="button" variant="ghost" size="sm" onClick={reset}>Reset filter</Button>
    </div>}
  </div>;
}
