"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthActionState } from "@/app/(auth)/actions";

type AuthFormProps = {
  action: (
    state: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
  fields: Array<{
    label: string;
    name: string;
    type?: string;
    placeholder: string;
  }>;
  submitLabel: string;
  title: string;
  description: string;
  alternateText: string;
  alternateHref: string;
  alternateLabel: string;
};

const initialState: AuthActionState = {};

export function AuthForm({
  action,
  fields,
  submitLabel,
  title,
  description,
  alternateText,
  alternateHref,
  alternateLabel,
}: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-surface)] px-4 py-10">
      <div className="w-full max-w-md rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-card)] p-8 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">
          WLB Journal
        </p>
        <h1 className="mt-4 font-serif text-4xl text-[var(--color-foreground)]">{title}</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--color-muted)]">{description}</p>

        <form action={formAction} className="mt-8 space-y-4">
          {fields.map((field) => (
            <label key={field.name} className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--color-foreground)]">
                {field.label}
              </span>
              <input
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                name={field.name}
                placeholder={field.placeholder}
                type={field.type ?? "text"}
              />
            </label>
          ))}

          {state.error ? (
            <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">{state.error}</p>
          ) : null}

          <button
            className="inline-flex w-full items-center justify-center rounded-full bg-[var(--color-foreground)] px-4 py-3 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Please wait..." : submitLabel}
          </button>
        </form>

        <p className="mt-6 text-sm text-[var(--color-muted)]">
          {alternateText}{" "}
          <Link className="font-semibold text-[var(--color-accent)] hover:underline" href={alternateHref}>
            {alternateLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
