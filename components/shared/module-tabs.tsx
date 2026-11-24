"use client";

import { ChevronDown } from "lucide-react";
import { NavigationIndicator, usePendingNavigation } from "./navigation-feedback";
import { useState, type ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { moduleTabHref } from "@/lib/domain/filter-query";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ModuleTabs({ path, tab, tabs, applied = {}, children, action, summary, collapseSummary }: {
  path: string; tab: string; tabs: readonly { value: string; label: string }[];
  applied?: Record<string, string>; children: ReactNode; action?: ReactNode; summary?: ReactNode; collapseSummary?: boolean;
}) {
  const { pending, navigate: push } = usePendingNavigation();
  const mobile = useIsMobile();
  const [expandedTab, setExpandedTab] = useState<string>();
  function navigate(value: string | null) {
    if (value && value !== tab) push(moduleTabHref(path, value, applied));
  }

  if (tabs.length === 1) return <div className="min-w-0">{children}</div>;

  return (
    <Tabs value={tab} className="relative min-w-0 gap-4" onValueChange={navigate}>
      <NavigationIndicator pending={pending} />
      <div className="order-1 flex min-w-0 flex-col gap-2 md:order-2 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div className="md:hidden">
          <Select items={tabs} value={tab} onValueChange={navigate}>
            <SelectTrigger aria-label="Bagian modul" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {tabs.map(({ value, label }) => <SelectItem key={value} value={value} className="min-h-11">{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="hidden min-w-0 max-w-full overflow-x-auto px-0.5 py-1 md:block">
          <TabsList aria-label="Bagian modul" className="min-h-10">
            {tabs.map(({ value, label }) => <TabsTrigger key={value} value={value} className="px-3">{label}</TabsTrigger>)}
          </TabsList>
        </div>
        {action && <div className="flex min-w-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
      {summary && <Collapsible.Root className="order-2 min-w-0 md:order-1" open={!collapseSummary || !mobile || expandedTab === tab}
        onOpenChange={(expanded) => setExpandedTab(expanded ? tab : undefined)}>
        {collapseSummary && <Collapsible.Trigger render={<Button variant="ghost" className="group min-h-11 px-0 md:hidden" />}>
          Ringkasan <ChevronDown aria-hidden="true" className="group-aria-expanded:rotate-180" />
        </Collapsible.Trigger>}
        <Collapsible.Panel>{summary}</Collapsible.Panel>
      </Collapsible.Root>}
      <TabsContent value={tab} aria-busy={pending || undefined} aria-label={tabs.find(({ value }) => value === tab)?.label} className="order-3 min-w-0">{children}</TabsContent>
    </Tabs>
  );
}
