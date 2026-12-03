import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleHelp, Inbox, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { semanticStyles, type SemanticTone } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

export function ModuleHeader({
  title, description, icon: Icon, action,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <header className="min-w-0 rounded-xl border border-border/80 bg-card px-3 py-3 sm:px-5 sm:py-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          {Icon && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary sm:size-9"><Icon aria-hidden="true" className="size-4 sm:size-5" /></span>}
          <div className="min-w-0">
            <h1 className="wrap-anywhere text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
            {description && <p className="mt-0.5 max-w-xl text-xs/5 text-muted-foreground sm:text-sm/6">{description}</p>}
          </div>
        </div>
        {action && <div className="min-w-0 sm:shrink-0">{action}</div>}
      </div>
    </header>
  );
}

export function EmptyState({
  title, description, icon: Icon = Inbox, action,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <Card className="border-dashed bg-card/70 py-0 shadow-none">
      <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 px-5 py-8 text-center sm:px-8">
        <div className="grid size-12 place-items-center rounded-2xl border bg-muted/60 text-muted-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="max-w-md text-sm/6 text-muted-foreground">{description}</p>
        {action}
      </CardContent>
    </Card>
  );
}

export const metricGrid = "grid min-w-0 grid-cols-1 gap-2 min-[350px]:grid-cols-2 sm:gap-3";

export function MetricCard({ label, value, detail, icon: Icon, tone = "neutral", compact = true, help, href, wide }: {
  label: string; value: ReactNode; detail?: string; icon?: LucideIcon; tone?: SemanticTone;
  compact?: boolean; help?: string; href?: string; wide?: boolean;
}) {
  const unavailable = value == null || ["Data belum lengkap", "Belum ada data", "Belum ada catatan", "Belum ada pencatatan"].includes(String(value));
  const explanation = typeof value === "string" ? value : "Data belum lengkap";
  return <Card size={compact ? "sm" : "default"} className={cn(
    "relative min-w-0 border bg-linear-to-br from-transparent to-card/45 ring-0",
    semanticStyles[tone],
    wide && "min-[350px]:col-span-2 md:col-span-1",
    href && "transition-colors hover:border-current focus-within:ring-2 focus-within:ring-current motion-reduce:transition-none",
  )}>
    <CardContent>
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <p className="min-w-0 flex-1 wrap-anywhere text-xs font-medium leading-snug text-foreground sm:text-sm">
          {href ? <Link href={href} className="after:absolute after:inset-0">{label}<ArrowUpRight aria-hidden="true" className="ml-1 inline size-3" /></Link> : label}
        </p>
        {help && <Popover>
          <PopoverTrigger render={<Button aria-label={`Penjelasan ${label}`} variant="ghost" size="icon-sm" className="relative z-10 -m-1 shrink-0" />}><CircleHelp aria-hidden="true" /></PopoverTrigger>
          <PopoverContent aria-label={label} className="max-w-[calc(100vw-2rem)]">{help}</PopoverContent>
        </Popover>}
        {Icon && <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-card/85 shadow-xs ring-1 ring-black/5 sm:size-10 sm:rounded-2xl dark:ring-white/10">
          <Icon className="size-4 sm:size-5" strokeWidth={1.65} aria-hidden="true" />
        </span>}
      </div>
      <div className="mt-2 wrap-anywhere text-xl leading-snug font-semibold tracking-tight tabular-nums sm:text-2xl">{unavailable ? "—" : value}</div>
      {(unavailable || detail) && <p className="mt-0.5 wrap-anywhere text-xs/5 text-foreground/75">
        {unavailable ? [explanation, detail !== explanation ? detail : undefined].filter(Boolean).join(" · ") : detail}
      </p>}
    </CardContent>
  </Card>;
}

export function ModuleSkeleton({ variant = "module" }: { variant?: "module" | "dashboard" | "report" } = {}) {
  const dashboard = variant === "dashboard";
  const report = variant === "report";
  return <div role="status" className="min-w-0 space-y-4">
    <span className="sr-only">{dashboard ? "Memuat dashboard" : report ? "Memuat laporan" : "Memuat halaman"}</span>
    <Skeleton className="h-16 w-full rounded-xl motion-reduce:animate-none" />
    {(dashboard || report) && <Skeleton className="h-12 w-full motion-reduce:animate-none" />}
    <div className={cn(metricGrid, "lg:grid-cols-4")}>
      {Array.from({ length: dashboard ? 4 : 3 }, (_, index) => <Skeleton key={index} className="h-20 motion-reduce:animate-none" />)}
    </div>
    {dashboard ? <div className="grid gap-3 xl:grid-cols-2">
      <Skeleton className="h-56 motion-reduce:animate-none" />
      <Skeleton className="h-56 motion-reduce:animate-none" />
    </div> : <div aria-hidden="true" className="space-y-2 rounded-xl border bg-card p-3">
      <Skeleton className="mb-3 h-10 w-full motion-reduce:animate-none" />
      {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-7 motion-reduce:animate-none" />)}
    </div>}
  </div>;
}
