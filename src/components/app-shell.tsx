"use client";

import { AuthSidebarControls } from "@/components/auth-sidebar-controls";
import { AppSidebar } from "@/components/app-sidebar";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-4 lg:grid-cols-[260px_1fr] lg:px-6">
        <aside className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
          <div className="border-b border-[var(--color-border)] pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">
              WLB Journal
            </p>
            <h1 className="mt-3 font-serif text-3xl text-[var(--color-foreground)]">
              Build a steadier work-life balance.
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
              One place for work, reflection, and the parts of life that keep you balanced.
            </p>
          </div>

          <AppSidebar />

          <div className="mt-8 rounded-[1.75rem] bg-[linear-gradient(180deg,_rgba(15,118,110,0.10),_rgba(15,118,110,0.04))] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
              This week
            </p>
            <p className="mt-3 text-lg font-semibold text-[var(--color-foreground)]">
              Protect two focus blocks and one real rest day.
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
              Good planning here should support your energy, not only your output.
            </p>
          </div>

          <AuthSidebarControls />
        </aside>

        <div className="flex min-h-screen flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
