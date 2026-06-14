type PageHeaderProps = {
  title: string;
  description: string;
  badge?: string;
  actions?: React.ReactNode;
  stats?: Array<{
    label: string;
    value: string;
  }>;
};

export function PageHeader({
  title,
  description,
  badge,
  actions,
  stats = [],
}: PageHeaderProps) {
  return (
    <header className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-card)] px-6 py-5 shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {badge ? <p className="text-sm font-medium text-[var(--color-muted)]">{badge}</p> : null}
          <h1 className="mt-2 font-serif text-4xl text-[var(--color-foreground)] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--color-muted)]">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {actions ? <div className="flex justify-start lg:justify-end">{actions}</div> : null}

          {stats.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[var(--color-foreground)]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
