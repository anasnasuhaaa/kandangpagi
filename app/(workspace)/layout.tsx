import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ModuleSkeleton } from "@/components/shared/module";
import { AttentionTrigger } from "@/components/layout/attention";
import { workspaceActor, workspaceAttention } from "@/server/auth/workspace";

async function Attention() {
  const { today, items } = await workspaceAttention();
  return <AttentionTrigger today={today} items={items} />;
}

async function AuthorizedWorkspace({ children }: { children: React.ReactNode }) {
  const actor = await workspaceActor();
  return <AppShell user={{ name: actor.name, role: actor.role, theme: actor.theme }}
    attention={actor.role !== "reseller" && <Suspense fallback={<span className="size-11 md:size-9" aria-hidden="true" />}><Attention /></Suspense>}>{children}</AppShell>;
}

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="p-5"><ModuleSkeleton /></div>}><AuthorizedWorkspace>{children}</AuthorizedWorkspace></Suspense>;
}
