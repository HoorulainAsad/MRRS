export function Card({
  children,
  className = '',
  as: Element = 'section',
  selected = false,
  padding = 'md',
  ...props
}) {
  const padClass = padding === 'lg' ? 'p-6 sm:p-8' : padding === 'none' ? '' : 'p-6';
  const surfaceClass = selected
    ? 'border-[var(--brand-primary)]/40 bg-[var(--brand-pale)]'
    : 'border-[var(--border)] bg-[var(--surface)]';

  return (
    <Element
      className={`min-w-0 rounded-[18px] border ${surfaceClass} ${padClass} shadow-soft ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
