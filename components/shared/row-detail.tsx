"use client";

import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function RowDetail({ table, number, fields }: { table: string; number: number; fields: { label: string; content: ReactNode }[] }) {
  return <Sheet>
    <SheetTrigger render={<Button type="button" variant="ghost" size="icon" className="size-11 sm:size-9" aria-label={`Lihat rincian baris ${number}`} />}>
      <FileText aria-hidden="true" />
    </SheetTrigger>
    <SheetContent className="w-full gap-0 overflow-y-auto pb-[env(safe-area-inset-bottom)] sm:max-w-lg" side="right">
      <SheetHeader className="pr-16">
        <SheetTitle>Rincian catatan</SheetTitle>
        <SheetDescription>{table} · Baris {number}</SheetDescription>
      </SheetHeader>
      <dl className="divide-y px-4 pb-4">
        {fields.map(({ label, content }, index) => <div key={`${index}-${label}`} className="grid gap-1 py-3 sm:grid-cols-[minmax(6rem,1fr)_2fr]">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="min-w-0 whitespace-normal wrap-anywhere text-sm">{content}</dd>
        </div>)}
      </dl>
    </SheetContent>
  </Sheet>;
}
