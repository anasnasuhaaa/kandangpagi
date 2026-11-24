"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Bell, CalendarClock, Egg, History, Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { semanticStyles } from "@/components/shared/status-badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AttentionItem } from "@/server/services/attention";

type Props = { items: AttentionItem[]; today: string };
const icon = { overdue: CalendarClock, today: Syringe, sorting: Egg, correction: History };

export function AttentionList({ items, today, close }: Props & { close?: () => void }) {
  return <>
    <p className="text-xs text-muted-foreground">{formatDate(today)} WIB · Seluruh peternakan</p>
    {items.length ? <ul className="divide-y">
      {items.map(({ id, title, summary, href, severity }) => {
        const Icon = icon[id];
        return <li key={id}>
          <Link href={href} onClick={close} className="group flex min-h-11 min-w-0 items-start gap-2 rounded-md py-2 focus-visible:outline-2 focus-visible:outline-primary">
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-md border", semanticStyles[severity])}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium group-hover:underline">{title}</span>
              <span className="block text-xs text-muted-foreground">{summary}</span>
            </span>
            <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </li>;
      })}
    </ul> : <p className="py-2 text-sm text-muted-foreground">Saat ini tidak ada kondisi yang perlu perhatian.</p>}
  </>;
}

export function AttentionTrigger(props: Props) {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const count = props.items.length;
  const button = <Button type="button" variant="outline" size="icon" className="relative size-11 md:size-9"
    aria-label={`Perlu perhatian · ${count} kategori`} />;
  const icon = <><Bell aria-hidden="true" />{count > 0 && <span aria-hidden="true"
    className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-primary px-0.5 text-[0.625rem] font-semibold leading-4 text-primary-foreground">{count}</span>}</>;
  const items = <AttentionList {...props} close={() => setOpen(false)} />;
  return mobile ? <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger render={button}>{icon}</SheetTrigger>
    <SheetContent side="bottom" className="max-h-[80dvh] overflow-y-auto rounded-t-xl pb-[env(safe-area-inset-bottom)]">
      <SheetHeader className="pb-0"><SheetTitle>Perlu perhatian</SheetTitle></SheetHeader>
      <div className="space-y-2 px-4 pb-4">{items}</div>
    </SheetContent>
  </Sheet> : <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger render={button}>{icon}</PopoverTrigger>
    <PopoverContent align="end" className="w-88 max-w-[calc(100vw-1rem)] p-4">
      <PopoverTitle>Perlu perhatian</PopoverTitle>{items}
    </PopoverContent>
  </Popover>;
}
