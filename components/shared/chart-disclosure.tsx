"use client";

import { ChevronDown } from "lucide-react";
import { Collapsible } from "@base-ui/react/collapsible";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function ChartDisclosure({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <Collapsible.Root open={open} onOpenChange={setOpen} className="min-w-0 rounded-xl border bg-card p-2 sm:p-3">
    <Collapsible.Trigger render={<Button variant="ghost" className="group min-h-11 w-full justify-between whitespace-normal text-left font-semibold sm:min-h-9" />}>
      {title}<ChevronDown aria-hidden="true" className="group-aria-expanded:rotate-180" />
    </Collapsible.Trigger>
    <Collapsible.Panel>{open && children}</Collapsible.Panel>
  </Collapsible.Root>;
}
