const statusStyles = {
  confirmed: 'bg-[var(--success-soft)] text-[var(--success)] ring-[var(--success)]/20',
  approved: 'bg-[var(--success-soft)] text-[var(--success)] ring-[var(--success)]/20',
  available: 'bg-[var(--success-soft)] text-[var(--success)] ring-[var(--success)]/20',
  active: 'bg-[var(--success-soft)] text-[var(--success)] ring-[var(--success)]/20',
  pending: 'bg-[var(--warning-soft)] text-[var(--warning)] ring-[var(--warning)]/25',
  review: 'bg-[var(--warning-soft)] text-[var(--warning)] ring-[var(--warning)]/25',
  maintenance: 'bg-[var(--warning-soft)] text-[var(--warning)] ring-[var(--warning)]/25',
  unavailable: 'bg-[var(--surface-secondary)] text-[var(--text-muted)] ring-[var(--text-muted)]/18',
  rejected: 'bg-[var(--error-soft)] text-[var(--error)] ring-[var(--error)]/25',
  cancelled: 'bg-[var(--surface-secondary)] text-[var(--text-muted)] ring-[var(--text-muted)]/18',
};

export function Badge({ children, tone = 'sage', className = '' }) {
  const tones = {
    sage: 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] ring-[var(--border)]',
    blue: 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] ring-[var(--border)]',
    navy: 'bg-[var(--surface-secondary)] text-[var(--text-primary)] ring-[var(--border)]',
    neutral: 'bg-[var(--surface-secondary)] text-[var(--text-muted)] ring-[var(--border)]',
    green: 'bg-[var(--success-soft)] text-[var(--success)] ring-[var(--success)]/20',
    amber: 'bg-[var(--warning-soft)] text-[var(--warning)] ring-[var(--warning)]/25',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone] || tones.sage} ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = String(status || 'unknown').toLowerCase();
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyles[normalized] || statusStyles.unavailable}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {normalized.replaceAll('_', ' ')}
    </span>
  );
}
