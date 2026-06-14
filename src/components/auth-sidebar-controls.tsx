"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { signOutAction } from "@/app/(auth)/actions";

type SessionStatus = {
  signedIn: boolean;
  email: string | null;
};

export function AuthSidebarControls() {
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;

    async function loadSessionStatus() {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        const data = (await response.json()) as SessionStatus;

        if (!cancelled) {
          setSessionStatus(data);
        }
      } catch {
        if (!cancelled) {
          setSessionStatus({ signedIn: false, email: null });
        }
      }
    }

    void loadSessionStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!sessionStatus) {
    return <div className="mt-4 h-10" />;
  }

  if (sessionStatus.signedIn) {
    return (
      <div className="mt-4">
        <form
          action={() =>
            startTransition(async () => {
              await signOutAction();
            })
          }
        >
          <button
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)] disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Signing out..." : "Sign out"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-4 flex gap-2 text-sm">
      <Link
        href="/signin"
        className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
      >
        Sign up
      </Link>
    </div>
  );
}
