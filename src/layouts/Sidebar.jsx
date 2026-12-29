import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useSession } from '../hooks/useSession';
import { getAccessibleRoutes, getPrimaryRole, NAV_SECTIONS } from '../routes/registry';

const sections = NAV_SECTIONS.filter((s) => s !== 'Account');
const SPRING = { type: 'spring', stiffness: 300, damping: 30 };

function DockNavItem({ route, isExpanded, isActive, onClick, reduceMotion }) {
  const Icon = route.icon;
  const [hovered, setHovered] = useState(false);

  return (
    <li
      className="relative w-full"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <NavLink
        to={route.path}
        onClick={onClick}
        data-guide-id={`nav-${route.path}`}
        aria-label={!isExpanded ? route.label : undefined}
        className={`relative z-10 flex h-12 items-center rounded-[12px] text-[15px] transition-colors duration-150 ${
          isExpanded ? 'w-full px-3.5' : 'mx-auto w-12 justify-center'
        } ${
          isActive
            ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
            : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--brand-pale)] hover:text-[var(--text-primary)]'
        }`}
      >
        {isActive && isExpanded ? (
          <span
            aria-hidden="true"
            className="absolute bottom-2.5 left-1 top-2.5 w-[3.5px] rounded-full bg-[var(--accent-yellow)]"
          />
        ) : isActive && !isExpanded ? (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent-yellow)] ring-2 ring-[var(--surface)]"
          />
        ) : null}
        <Icon
          className={`h-5 w-5 shrink-0 ${isActive ? 'text-[var(--brand-deep)]' : 'text-[var(--text-muted)]'}`}
          aria-hidden="true"
        />

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? false : { opacity: 0, x: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
              className="ml-3 min-w-0 truncate whitespace-nowrap text-[15px] leading-normal"
            >
              {route.label}
            </motion.span>
          )}
        </AnimatePresence>
      </NavLink>

      {/* Hover Tooltip (Only in Collapsed Desktop Mode) */}
      <AnimatePresence>
        {!isExpanded && hovered && (
          <motion.div
            role="tooltip"
            initial={reduceMotion ? false : { opacity: 0, x: -6, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduceMotion ? false : { opacity: 0, x: -6, scale: 0.96 }}
            transition={{ duration: reduceMotion ? 0 : 0.14 }}
            className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] shadow-lift"
          >
            {route.label}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function DesktopSidebar({ onLogout }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const { session } = useSession();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const accessibleRoutes = getAccessibleRoutes(session);
  const roleName = getPrimaryRole(session);
  const userName = session?.user?.name || 'User';

  return (
    <div className="sticky top-0 hidden h-screen shrink-0 p-3 pr-0 lg:flex lg:items-stretch">
      <motion.aside
        layout={!reduceMotion}
        initial={false}
        animate={{
          width: isExpanded ? 260 : 78,
        }}
        transition={reduceMotion ? { duration: 0 } : SPRING}
        aria-label="Desktop sidebar"
        className="flex h-full flex-col rounded-[22px] border border-[var(--border)] bg-[var(--surface)] py-1 shadow-soft"
        style={{ paddingLeft: isExpanded ? 14 : 8, paddingRight: isExpanded ? 14 : 8 }}
      >
        {/* Brand / Header */}
        <div
          className={`flex h-[68px] shrink-0 items-center border-b border-[var(--border)] ${
            isExpanded ? 'justify-between px-2' : 'justify-center'
          }`}
        >
          <Logo compact={!isExpanded} />
          <button
            type="button"
            onClick={() => setIsExpanded((expanded) => !expanded)}
            className="sidebar-toggle-top grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)]"
            aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            title={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {isExpanded
              ? <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-scroll mt-5 flex-1 overflow-y-auto overflow-x-visible pr-0.5" aria-label="Main navigation">
          {sections.map((section) => {
            const routes = accessibleRoutes.filter((r) => r.section === section);
            if (!routes.length) return null;
            return (
              <div key={section} className="mb-6 last:mb-0">
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.p
                      initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduceMotion ? false : { opacity: 0, x: -8 }}
                      transition={{ duration: reduceMotion ? 0 : 0.14 }}
                      className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]"
                    >
                      {section}
                    </motion.p>
                  )}
                </AnimatePresence>
                {!isExpanded && (
                  <div className="mx-auto mb-2 h-px w-5 bg-[var(--border)]" aria-hidden="true" />
                )}
                <ul className="space-y-1">
                  {routes.map((route) => (
                    <DockNavItem
                      key={route.path}
                      route={route}
                      isExpanded={isExpanded}
                      isActive={location.pathname === route.path}
                      reduceMotion={reduceMotion}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="mt-2 shrink-0 border-t border-[var(--border)] px-1 pb-2 pt-3">
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? false : { opacity: 0, x: -10 }}
                transition={{ duration: reduceMotion ? 0 : 0.15 }}
                className="mb-2.5 rounded-[12px] bg-[var(--brand-pale)] px-3 py-2.5"
              >
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{userName}</p>
                <p className="mt-0.5 truncate text-xs font-medium text-[var(--brand-primary)]">{roleName}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onLogout}
              title={!isExpanded ? 'Sign out' : undefined}
              aria-label="Sign out"
              className={`flex h-11 items-center gap-3 rounded-[11px] px-3 text-[15px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)] ${
                isExpanded ? 'w-full' : 'mx-auto w-11 justify-center px-0'
              }`}
            >
              <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
              {isExpanded && <span>Sign out</span>}
            </button>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}

export function MobileSidebar({ onClose, onLogout }) {
  const { session } = useSession();
  const location = useLocation();
  const accessibleRoutes = getAccessibleRoutes(session);
  const roleName = getPrimaryRole(session);
  const userName = session?.user?.name || 'User';

  return (
    <aside
      className="flex h-full w-[min(82vw,320px)] flex-col rounded-r-[22px] border-r border-[var(--border)] bg-[var(--surface)] shadow-modal"
      aria-label="Mobile navigation"
    >
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[var(--border)] px-5">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          className="grid h-10 w-10 place-items-center rounded-[10px] text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)]"
          aria-label="Close navigation"
          autoFocus
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile main navigation">
        {sections.map((section) => {
          const routes = accessibleRoutes.filter((r) => r.section === section);
          if (!routes.length) return null;
          return (
            <div key={section} className="mb-5 last:mb-0">
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {section}
              </p>
              <ul className="space-y-1">
                {routes.map((route) => {
                  const Icon = route.icon;
                  const active = location.pathname === route.path;
                  return (
                    <li key={route.path}>
                      <NavLink
                        to={route.path}
                        onClick={onClose}
                        data-guide-id={`nav-${route.path}`}
                        className={`relative flex h-12 items-center gap-3 rounded-[12px] px-3.5 text-[15px] transition-colors ${
                          active
                            ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
                            : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--brand-pale)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{route.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-[var(--border)] p-3">
        <div className="mb-3 rounded-[12px] bg-[var(--brand-pale)] px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{userName}</p>
          <p className="mt-0.5 truncate text-xs font-medium text-[var(--brand-primary)]">{roleName}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-11 w-full items-center gap-3 rounded-[11px] px-3 py-2 text-[15px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)]"
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
