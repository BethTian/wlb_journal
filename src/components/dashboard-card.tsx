type DashboardCardProps = {
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
};

export function DashboardCard({
  title,
  eyebrow,
  children,
  className = "",
  actions,
}: DashboardCardProps) {
  return (
    <section
      className={`rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)] ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="mt-2 text-xl font-semibold text-[var(--color-foreground)]">{title}</h2>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
