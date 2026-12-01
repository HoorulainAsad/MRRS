import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useSession } from '../hooks/useSession';
import { getAccessibleRoutes, getPrimaryRole, NAV_SECTIONS } from '../routes/registry';
import { isPlatformAdmin } from '../services/authorization';

const sections = NAV_SECTIONS.filter((s) => s !== 'Account');
const SPRING = { type: 'spring', stiffness: 300, damping: 30 };

function DockNavItem({ route, isExpanded, isActive, onClick, reduceMotion, isSuperAdmin }) {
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
        aria-label={!isExpanded ? route.label : undefined}
        className={`relative z-10 flex h-10 items-center rounded-2xl font-medium transition-colors duration-200 ${
          isExpanded ? 'w-full px-3' : 'mx-auto w-10 justify-center'
        } ${
            isActive
            ? `${isSuperAdmin ? 'text-[#172536]' : 'text-[#203D30]'} font-semibold`
            : 'text-white/75 hover:text-white'
        }`}
        style={{ fontSize: '13px' }}
      >
        {isActive && (
          <motion.div
            layoutId="activeIndicator"
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
            className={`absolute inset-0 -z-10 rounded-2xl shadow-sm ${isSuperAdmin ? 'bg-[#F3C98E]' : 'bg-[#E8EEE4]'}`}
          />
        )}

        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? false : { opacity: 0, x: -10 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
              className="ml-3 truncate whitespace-nowrap leading-none"
              style={{ fontSize: '13px' }}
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
            initial={reduceMotion ? false : { opacity: 0, x: -6, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduceMotion ? false : { opacity: 0, x: -6, scale: 0.95 }}
            transition={{ duration: reduceMotion ? 0 : 0.14 }}
            className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/15 bg-[#1a2535]/95 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md"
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
  const isSuperAdmin = isPlatformAdmin(session);

  return (
    <div className="sticky top-0 hidden h-screen shrink-0 p-3 pr-0 lg:flex lg:items-stretch">
      <motion.aside
        layout={!reduceMotion}
        initial={false}
        animate={{
          width: isExpanded ? 260 : 64,
          borderRadius: isExpanded ? 24 : 32,
        }}
        transition={reduceMotion ? { duration: 0 } : SPRING}
        aria-label="Desktop sidebar"
        className={`flex h-full flex-col border border-white/15 bg-[#203D30]/95 py-3 shadow-[0_20px_50px_-14px_rgba(22,43,34,0.32)] backdrop-blur-xl ${isSuperAdmin ? 'superadmin-sidebar' : ''}`}
        style={{ paddingLeft: isExpanded ? 12 : 10, paddingRight: isExpanded ? 12 : 10 }}
      >
        {/* Brand / Header */}
        <div
          className={`flex h-12 shrink-0 items-center border-b border-white/10 pb-2 ${
            isExpanded ? 'justify-between px-1.5' : 'justify-center'
          }`}
        >
          <Logo light compact={!isExpanded} />
          {isExpanded && (
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="sidebar-toggle-top grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-scroll mt-3 flex-1 overflow-y-auto overflow-x-visible pr-0.5" aria-label="Main navigation">
          {sections.map((section) => {
            const routes = accessibleRoutes.filter((r) => r.section === section);
            if (!routes.length) return null;
            return (
              <div key={section} className="mb-4 last:mb-0">
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.p
                      initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduceMotion ? false : { opacity: 0, x: -8 }}
                      transition={{ duration: reduceMotion ? 0 : 0.14 }}
                      className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55"
                    >
                      {section}
                    </motion.p>
                  )}
                </AnimatePresence>
                {!isExpanded && (
                  <div className="mx-auto mb-1.5 h-px w-5 bg-white/15" aria-hidden="true" />
                )}
                <ul className="space-y-1">
                  {routes.map((route) => (
                    <DockNavItem
                      key={route.path}
                      route={route}
                      isExpanded={isExpanded}
                      isActive={location.pathname === route.path}
                      reduceMotion={reduceMotion}
                      isSuperAdmin={isSuperAdmin}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="mt-2 shrink-0 border-t border-white/10 pt-3">
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? false : { opacity: 0, x: -10 }}
                transition={{ duration: reduceMotion ? 0 : 0.15 }}
                className="mb-2.5 rounded-2xl bg-white/8 px-3 py-2"
              >
                <p className="truncate text-[13px] font-semibold text-white/90">{userName}</p>
                <p className="mt-0.5 truncate text-[11px] text-white/60">{roleName}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className={`flex ${isExpanded ? 'items-center justify-between gap-2' : 'flex-col items-center gap-1.5'}`}>
            <button
              type="button"
              onClick={onLogout}
              title={!isExpanded ? 'Sign out' : undefined}
              aria-label="Sign out"
              className={`flex h-9 items-center gap-2 rounded-xl px-2.5 text-xs font-medium text-white/65 transition-colors hover:bg-white/10 hover:text-white ${
                isExpanded ? '' : 'w-10 justify-center px-0'
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isExpanded && <span>Sign out</span>}
            </button>

            {!isExpanded && (
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                className="sidebar-toggle-bottom grid h-10 w-10 place-items-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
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
      className="flex h-full w-[min(80vw,280px)] flex-col border-r border-white/10 bg-[#203D30] shadow-modal"
      aria-label="Mobile navigation"
    >
      <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Logo light />
        <button
          type="button"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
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
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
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
                        style={{ fontSize: '14px' }}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ${
                          active
                            ? 'bg-[#E8EEE4] font-semibold text-[#203D30]'
                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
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

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="mb-3 rounded-xl bg-white/8 px-3 py-2.5">
          <p className="truncate text-[13px] font-semibold text-white/85">{userName}</p>
          <p className="mt-0.5 truncate text-[11px] text-white/55">{roleName}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-white/65 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
