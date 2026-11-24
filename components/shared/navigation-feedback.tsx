"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition, type ReactNode } from "react";

const PendingTransition = createContext<React.TransitionStartFunction | null>(null);

export function usePendingNavigation() {
  const router = useRouter();
  const parent = useContext(PendingTransition);
  const [pending, start] = useTransition();

  function navigate(href: string, scroll = false) {
    (parent ?? start)(() => router.push(href, { scroll }));
  }

  return { pending, navigate };
}

export function NavigationIndicator({ pending }: { pending: boolean }) {
  if (!pending) return null;
  return <span role="status" className="pointer-events-none absolute inset-x-0 top-0 z-20">
    <span className="sr-only">Memperbarui tampilan</span>
    <span aria-hidden="true" className="block h-0.5 bg-primary/65 delay-150 motion-safe:animate-pulse" />
  </span>;
}

export function NavigationRegion({ children }: { children: ReactNode }) {
  const [pending, start] = useTransition();
  return <PendingTransition.Provider value={start}>
    <div className="relative min-w-0" data-navigation-region>
      <NavigationIndicator pending={pending} />
      <div aria-busy={pending}>{children}</div>
    </div>
  </PendingTransition.Provider>;
}

export function PendingLink({ href, scroll = false, ...props }: Omit<React.ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const { navigate } = usePendingNavigation();
  return <Link {...props} href={href} scroll={scroll} onNavigate={(event) => {
    event.preventDefault();
    navigate(href, scroll);
  }} />;
}
