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
  const explanation = typeof value === "string" ? value : detail ?? "Data belum lengkap";
  return <Card size={compact ? "sm" : "default"} className={cn("relative min-w-0", wide && "min-[350px]:col-span-2 md:col-span-1", href && "focus-within:ring-primary hover:ring-primary/50")}>
    <CardContent>
      <div className="flex min-w-0 items-start gap-2">
        {Icon && <span className={cn("grid size-6 shrink-0 place-items-center rounded-md border sm:size-8", semanticStyles[tone])}>
          <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
        </span>}
        <p className="min-w-0 flex-1 self-center wrap-anywhere text-xs font-medium leading-snug text-muted-foreground sm:text-sm">
          {href ? <Link href={href} className="after:absolute after:inset-0">{label}<ArrowUpRight aria-hidden="true" className="ml-1 inline size-3" /></Link> : label}
        </p>
        {help && <Popover>
          <PopoverTrigger render={<Button aria-label={`Penjelasan ${label}`} variant="ghost" size="icon-sm" className="relative z-10 -m-1 shrink-0" />}><CircleHelp aria-hidden="true" /></PopoverTrigger>
          <PopoverContent aria-label={label} className="max-w-[calc(100vw-2rem)]">{help}</PopoverContent>
        </Popover>}
      </div>
      <div className="mt-1 wrap-anywhere text-lg leading-snug font-semibold tracking-tight tabular-nums sm:text-xl">{unavailable ? "—" : value}</div>
      {unavailable && <p className="text-xs/5 text-muted-foreground">{explanation}</p>}
      {detail && (!unavailable || explanation !== detail) && <p className="mt-0.5 wrap-anywhere text-xs/5 text-muted-foreground">{detail}</p>}
    </CardContent>
  </Card>;
}

export function ModuleSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <span className="sr-only">Memuat halaman</span>
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-52 w-full" />
    </div>
  );
}
