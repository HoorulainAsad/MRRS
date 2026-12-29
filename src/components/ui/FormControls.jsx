import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function Input({ label, id: providedId, error, helper, className = '', ...props }) {
  const generatedId = useId();
  const id = providedId || generatedId;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={id} className="text-sm font-semibold text-[var(--text-primary)]">
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={`h-12 w-full rounded-[11px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${
          error ? 'border-[var(--error)]' : ''
        } ${className}`}
        {...props}
      />
      {error ? <p className="text-xs font-medium text-[var(--error)]">{error}</p> : null}
      {!error && helper ? <p className="text-xs text-[var(--text-muted)]">{helper}</p> : null}
    </div>
  );
}

export function Select({ label, id: providedId, error, helper, className = '', children, ...props }) {
  const generatedId = useId();
  const id = providedId || generatedId;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={id} className="text-sm font-semibold text-[var(--text-primary)]">
          {label}
        </label>
      ) : null}
      <select
        id={id}
        className={`h-12 w-full rounded-[11px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-base text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${
          error ? 'border-[var(--error)]' : ''
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-xs font-medium text-[var(--error)]">{error}</p> : null}
      {!error && helper ? <p className="text-xs text-[var(--text-muted)]">{helper}</p> : null}
    </div>
  );
}

export function DataTable({ columns = [], rows = [], emptyState = null, className = '' }) {
  if (!rows.length && emptyState) return emptyState;
  return (
    <div className={`sf-table-scroll overflow-x-auto rounded-[16px] border border-[var(--border)] bg-[var(--surface)] ${className}`}>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--background)]/60">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {rows.map((row, rowIndex) => (
            <tr key={row.id || rowIndex} className="min-h-14 transition-colors hover:bg-[var(--brand-pale)]/40">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-4 text-[15px] text-[var(--text-primary)]">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, footer }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      className="m-auto w-[min(92vw,520px)] rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text-primary)] shadow-modal backdrop:bg-[var(--brand-deep)]/35 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 id={titleId} className="text-xl font-semibold text-[var(--text-primary)]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{description}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--text-primary)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-5">{children}</div>
      {footer ? <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div> : null}
    </dialog>
  );
}

export function Toast({ message, tone = 'info', onDismiss }) {
  if (!message) return null;
  const tones = {
    info: 'border-[var(--brand-primary)]/30 bg-[var(--brand-pale)] text-[var(--brand-deep)]',
    success: 'border-[var(--success)]/30 bg-[var(--success-soft)] text-[var(--success)]',
    warning: 'border-[var(--warning)]/30 bg-[var(--warning-soft)] text-[var(--warning)]',
    error: 'border-[var(--error)]/30 bg-[var(--error-soft)] text-[var(--error)]',
  };

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-sm font-medium shadow-card ${tones[tone] || tones.info}`}
    >
      <span>{message}</span>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 hover:bg-black/5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
