export function PageHeader({ eyebrow, title, description, actions, accented = false }) {
  return (
    <div
      className={`mb-7 flex flex-col gap-5 sm:mb-8 lg:flex-row lg:items-center lg:justify-between ${
        accented
          ? 'rounded-[18px] border border-[var(--brand-primary)]/20 bg-[var(--brand-pale)] p-6 sm:p-7'
          : ''
      }`}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-primary)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-balance text-[clamp(1.875rem,2.5vw,2.25rem)] font-semibold leading-tight tracking-tight text-[var(--text-primary)]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-base leading-[1.6] text-[var(--text-secondary)]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3 lg:justify-end">{actions}</div>
      ) : null}
    </div>
  );
}
