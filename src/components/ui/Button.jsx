const variants = {
  primary:
    'bg-[var(--accent-yellow)] text-[var(--accent-yellow-ink)] shadow-soft hover:bg-[var(--accent-yellow-hover)] active:scale-[0.985] disabled:bg-[var(--border)] disabled:text-[var(--text-muted)] disabled:shadow-none',
  secondary:
    'border border-[var(--border)] bg-[var(--surface)] text-[var(--brand-deep)] hover:border-[var(--brand-primary)]/40 hover:bg-[var(--brand-soft)]/50 active:scale-[0.985] disabled:bg-[var(--background)] disabled:text-[var(--text-muted)]',
  tertiary:
    'bg-transparent text-[var(--brand-primary)] hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)] active:scale-[0.985] disabled:text-[var(--text-muted)]/60',
  ghost:
    'bg-transparent text-[var(--brand-primary)] hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)] active:scale-[0.985] disabled:text-[var(--text-muted)]/60',
  danger:
    'bg-[var(--error)] text-[var(--action-primary-text)] hover:brightness-95 active:scale-[0.985] disabled:bg-[var(--error-soft)] disabled:text-[var(--error)]',
};

const sizes = {
  sm: 'min-h-10 px-4 py-2 text-[15px]',
  dashboard: 'min-h-11 px-5 py-2.5 text-[15px]',
  md: 'min-h-12 px-6 py-3 text-[15px]',
  lg: 'min-h-12 px-6 py-3 text-base',
  icon: 'h-11 w-11 p-0',
};

export function Button({
  variant = 'primary',
  size = 'dashboard',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[11px] font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-70 ${variants[variant] || variants.primary} ${sizes[size] || sizes.dashboard} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  variant = 'secondary',
  className = '',
  children,
  ...props
}) {
  return (
    <Button
      variant={variant}
      size="icon"
      aria-label={label}
      title={label}
      className={className}
      {...props}
    >
      {children}
    </Button>
  );
}
