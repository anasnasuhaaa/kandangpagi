"use client";

import { PendingLink, usePendingNavigation } from "./navigation-feedback";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type FormEvent } from "react";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { allowedPageSizes, pageSizeQuery, tablePageNumbers } from "@/lib/domain/table-pagination";
import { tableHref, tableParam } from "@/lib/domain/table-sort";

type Navigation = { label: string; current: number; pages: number; total: number; pageSize: number; defaultSize?: number; sizes?: boolean };
type Destination = { path: string; query: Record<string, string>; scope?: string } | { onPage: (page: number) => void; onSize?: (size: number) => void };
const pageControlClass = "min-h-11 min-w-11 sm:min-h-10 sm:min-w-10";
const pageNumber = z.coerce.number().int().min(1);

export function PageLinks({ label, current, pages, total, pageSize, defaultSize = 12, sizes = true, ...destination }: Navigation & Destination) {
  const { navigate: push } = usePendingNavigation();
  const first = (current - 1) * pageSize + 1;
  const last = Math.min(total, first + pageSize - 1);
  const number = new Intl.NumberFormat("id-ID");

  function url(page: number, size = pageSize) {
    if (!("path" in destination)) return;
    return tableHref(destination.path, { ...destination.query,
      [tableParam("halaman", destination.scope)]: page === 1 ? "" : String(page),
      [tableParam("ukuran", destination.scope)]: pageSizeQuery(size, defaultSize),
    });
  }

  function navigate(page: number, size = pageSize) {
    const href = url(page, size);
    if (href) push(href);
    else if ("onPage" in destination) {
      if (pageSize !== size) destination.onSize?.(size);
      else destination.onPage(page);
    }
  }

  function jump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = pageNumber.safeParse(new FormData(event.currentTarget).get("halaman"));
    if (target.success) navigate(Math.min(target.data, pages));
  }

  function step(page: number, buttonLabel: string, content: React.ReactNode, disabled = false, className = pageControlClass) {
    const href = !disabled && page !== current && url(page);
    return href
      ? <PendingLink href={href} aria-label={buttonLabel} className={buttonVariants({ variant: "outline", size: "sm", className })} scroll={false}>{content}</PendingLink>
      : <Button type="button" variant="outline" size="sm" className={className} aria-label={buttonLabel} disabled={disabled}
          aria-current={page === current ? "page" : undefined} onClick={() => navigate(page)}>{content}</Button>;
  }

  const pagesShown = tablePageNumbers(current, pages);
  return <nav aria-label={`Paginasi ${label}`} className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
    <span aria-live="polite" className="mr-auto text-muted-foreground">
      {total ? `Menampilkan ${number.format(first)}–${number.format(last)} dari ${number.format(total)}` : "0 hasil"}
    </span>
    {sizes && <Select value={String(pageSize)} onValueChange={(value) => {
      const size = Number(value);
      if (allowedPageSizes(defaultSize).includes(size)) navigate(1, size);
    }}>
      <SelectTrigger aria-label={`Baris per halaman ${label}`} className={pageControlClass}><SelectValue /> <span>baris</span></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {allowedPageSizes(defaultSize).map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
      </SelectContent>
    </Select>}
    {pages > 1 && <div className="flex flex-wrap items-center gap-1">
      {step(current - 1, "Sebelumnya", <><ChevronLeft aria-hidden="true" /><span className="hidden lg:inline">Sebelumnya</span></>, current <= 1)}
      <span className="px-1 lg:hidden" aria-current="page">{current} / {pages}</span>
      <div className="hidden items-center gap-1 lg:flex">
        {pagesShown.map((page, index) => <span key={page} className="flex items-center gap-1">
          {index > 0 && page - pagesShown[index - 1] > 1 && <span aria-hidden="true" className="px-1">…</span>}
          {step(page, `Halaman ${page}`, page, false, `${pageControlClass} ${page === current ? "border-primary font-semibold text-primary" : ""}`)}
        </span>)}
      </div>
      {step(current + 1, "Berikutnya", <><ChevronRight aria-hidden="true" /><span className="hidden lg:inline">Berikutnya</span></>, current >= pages)}
    </div>}
    {pages > 3 && <form noValidate onSubmit={jump} className="flex items-center gap-1" aria-label={`Lompat halaman ${label}`}>
      <Input key={current} name="halaman" type="text" inputMode="numeric" placeholder={String(current)} className="h-11 w-16 bg-background sm:h-10"
        aria-label={`Nomor halaman ${label}`} />
      <Button type="submit" variant="ghost" className="min-h-11 sm:min-h-10">Buka</Button>
    </form>}
  </nav>;
}
