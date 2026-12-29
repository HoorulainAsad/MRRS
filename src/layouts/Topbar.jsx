import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Building2, Check, ChevronDown, LogOut, Menu, Search, UserRound, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { mockRepository } from '../data/mockRepository';
import { useSession } from '../hooks/useSession';
import { getAccessibleRoutes, getPrimaryRole, getRouteByPath } from '../routes/registry';
import { getVisibleResources } from '../services/dashboardService';
import { getDemoAccounts } from '../services/sessionService';
import { isPlatformAdmin } from '../services/authorization';

function getInitials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function formatNotificationTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date);
}

export function Topbar({ onOpenMobile, triggerRef }) {
  const { session, switchDemoUser, logout } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const accounts = useMemo(() => getDemoAccounts(), []);
  const currentRoute = getRouteByPath(location.pathname);
  const headerRef = useRef(null);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const [query, setQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeResult, setActiveResult] = useState(0);
  const [openMenu, setOpenMenu] = useState(null);

  const notifications = useMemo(() => mockRepository.listNotifications(session.companyId)
    .filter((entry) => entry.userId === session.userId && entry.channel === 'in_app')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5), [session.companyId, session.userId]);
  const unreadCount = notifications.filter((entry) => !entry.readAt).length;

  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const routeResults = getAccessibleRoutes(session)
      .filter((route) => `${route.label} ${route.description}`.toLowerCase().includes(term))
      .slice(0, 5)
      .map((route) => ({
        id: `route-${route.path}`,
        label: route.label,
        description: route.description,
        path: route.path,
        icon: route.icon,
      }));
    const resourceResults = getVisibleResources(session)
      .filter((resource) => resource.kind === 'reusable')
      .filter((resource) => `${resource.name} ${resource.category} ${resource.location}`.toLowerCase().includes(term))
      .slice(0, 5)
      .map((resource) => ({
        id: `resource-${resource.id}`,
        label: resource.name,
        description: `${resource.category} · ${resource.location}`,
        path: `/app/resources?resource=${encodeURIComponent(resource.id)}`,
        icon: Building2,
      }));
    return [...routeResults, ...resourceResults].slice(0, 8);
  }, [query, session]);
  const showSearchResults = searchActive && Boolean(query.trim());

  useEffect(() => {
    const closeMenus = () => {
      setOpenMenu(null);
      setSearchActive(false);
      setMobileSearchOpen(false);
    };
    const handlePointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) closeMenus();
    };
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (openMenu === 'notifications') notificationRef.current?.focus();
      if (openMenu === 'profile') profileRef.current?.focus();
      if (mobileSearchOpen && !openMenu) mobileSearchRef.current?.focus();
      closeMenus();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileSearchOpen, openMenu]);

  useEffect(() => {
    setOpenMenu(null);
    setSearchActive(false);
    setMobileSearchOpen(false);
  }, [location.pathname]);

  const selectSearchResult = (result) => {
    navigate(result.path);
    setQuery('');
    setSearchActive(false);
    setMobileSearchOpen(false);
    searchRef.current?.blur();
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'ArrowDown' && searchResults.length) {
      event.preventDefault();
      setActiveResult((index) => (index + 1) % searchResults.length);
    } else if (event.key === 'ArrowUp' && searchResults.length) {
      event.preventDefault();
      setActiveResult((index) => (index - 1 + searchResults.length) % searchResults.length);
    } else if (event.key === 'Enter' && showSearchResults && searchResults[activeResult]) {
      event.preventDefault();
      selectSearchResult(searchResults[activeResult]);
    }
  };

  const handleDemoSwitch = (userId) => {
    switchDemoUser(userId);
    setOpenMenu(null);
  };

  const signOut = () => {
    setOpenMenu(null);
    logout();
    navigate('/login', { replace: true });
  };

  const roleName = getPrimaryRole(session);
  const platformAdmin = isPlatformAdmin(session);

  return (
    <div className="sticky top-0 z-30 px-4 pt-3 sm:px-6 lg:px-8">
      <header
        ref={headerRef}
        className={`sf-topbar flex h-[72px] items-center gap-3 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] px-4 shadow-soft sm:gap-4 sm:px-5 lg:px-6 ${platformAdmin ? 'superadmin-topbar' : ''}`}
      >
        {/* Mobile hamburger */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => { setOpenMenu(null); onOpenMobile(); }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Page breadcrumb */}
        <div className="hidden min-w-0 lg:block">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {platformAdmin ? 'SpaceFlow Platform' : (session.company?.name || 'SpaceFlow')}
          </p>
          <p className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
            {currentRoute?.label || 'Dashboard'}
          </p>
        </div>

        {/* Mobile search toggle */}
        <button
          ref={mobileSearchRef}
          type="button"
          onClick={() => {
            setMobileSearchOpen(true);
            setSearchActive(true);
            window.setTimeout(() => searchRef.current?.focus(), 0);
          }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)] sm:hidden"
          aria-label="Search workspace"
          aria-expanded={mobileSearchOpen}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Search input */}
        <div
          className={`${mobileSearchOpen ? 'absolute inset-x-3 top-2 z-20 h-14' : 'hidden'} relative sm:mx-auto sm:block sm:w-full sm:max-w-[380px] sm:flex-1`}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSearchActive(false);
          }}
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
          <label htmlFor="global-search" className="sr-only">Search workspace pages and resources</label>
          <input
            ref={searchRef}
            id="global-search"
            type="search"
            role="combobox"
            autoComplete="off"
            value={query}
            placeholder="Search spaces, people or reservations"
            aria-autocomplete="list"
            aria-expanded={showSearchResults}
            aria-controls="global-search-results"
            aria-activedescendant={showSearchResults && searchResults[activeResult] ? `global-search-result-${activeResult}` : undefined}
            onFocus={() => setSearchActive(true)}
            onChange={(event) => { setQuery(event.target.value); setActiveResult(0); setSearchActive(true); }}
            onKeyDown={handleSearchKeyDown}
            className="h-11 w-full rounded-[11px] border border-[var(--border)] bg-[var(--background)]/70 pl-10 pr-4 text-[15px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-placeholder)] focus:border-[var(--brand-primary)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--brand-primary)]/20"
          />
          {mobileSearchOpen && (
            <button
              type="button"
              onClick={() => { setMobileSearchOpen(false); setSearchActive(false); setQuery(''); mobileSearchRef.current?.focus(); }}
              className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--background)] sm:hidden"
              aria-label="Close search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {showSearchResults && (
            <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)] shadow-lift">
              {searchResults.length ? (
                <ul id="global-search-results" role="listbox" aria-label="Workspace search results" className="max-h-80 overflow-y-auto p-1.5">
                  {searchResults.map((result, index) => {
                    const Icon = result.icon;
                    return (
                      <li
                        key={result.id}
                        id={`global-search-result-${index}`}
                        role="option"
                        aria-selected={activeResult === index}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setActiveResult(index)}
                        onClick={() => selectSearchResult(result)}
                        className={`flex cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 ${activeResult === index ? 'bg-[var(--brand-soft)]' : 'hover:bg-[var(--brand-pale)]'}`}
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-pale)] text-[var(--brand-primary)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">{result.label}</span>
                          <span className="block truncate text-xs text-[var(--text-muted)]">{result.description}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-4 py-6 text-center text-sm text-[var(--text-muted)]">No results found for "{query}"</p>
              )}
            </div>
          )}
        </div>

        {/* Right side controls */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Org badge */}
          <div className="hidden items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--brand-pale)]/70 px-3 py-2 xl:flex">
            <Building2 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span className="text-sm font-medium text-[var(--text-primary)]">{session.company?.name || 'Demo workspace'}</span>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              ref={notificationRef}
              type="button"
              data-guide-id="topbar-notifications"
              onClick={() => setOpenMenu((menu) => menu === 'notifications' ? null : 'notifications')}
              className="relative grid h-10 w-10 place-items-center rounded-[10px] text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--brand-deep)]"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
              aria-expanded={openMenu === 'notifications'}
              aria-controls="notifications-menu"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[10px] font-bold text-white"
                  aria-hidden="true"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {openMenu === 'notifications' && (
              <div
                id="notifications-menu"
                className="absolute right-0 top-full z-40 mt-2 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-lift"
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                  <p className="text-sm font-bold text-[var(--text-primary)]">Notifications</p>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-deep)]">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length ? notifications.map((notification) => (
                    <div key={notification.id} className={`flex gap-3 border-b border-[var(--border)] px-4 py-3 last:border-0 ${notification.readAt ? '' : 'bg-[var(--brand-pale)]/55'}`}>
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.readAt ? 'bg-[var(--border)]' : 'bg-[var(--brand-primary)]'}`} aria-hidden="true" />
                      <div>
                        <p className="text-sm leading-5 text-[var(--text-primary)]">{notification.message}</p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">{formatNotificationTime(notification.createdAt)}</p>
                      </div>
                    </div>
                  )) : (
                    <p className="px-4 py-6 text-center text-sm text-[var(--text-muted)]">No recent notifications.</p>
                  )}
                </div>
                <Link
                  to="/app/notifications"
                  onClick={() => setOpenMenu(null)}
                  className="flex min-h-11 items-center justify-center border-t border-[var(--border)] px-4 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-pale)]"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              ref={profileRef}
              type="button"
              data-guide-id="topbar-profile-menu"
              onClick={() => setOpenMenu((menu) => menu === 'profile' ? null : 'profile')}
              className="flex min-h-11 max-w-44 items-center gap-2.5 rounded-[12px] px-2 py-1 transition-colors hover:bg-[var(--brand-pale)] xl:max-w-56"
              aria-label={`Open profile menu for ${session.user.name}`}
              aria-expanded={openMenu === 'profile'}
              aria-controls="profile-menu"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white">
                {getInitials(session.user.name)}
              </span>
              <span className="hidden min-w-0 text-left xl:block">
                <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">{session.user.name}</span>
                <span className="mt-0.5 block truncate text-xs text-[var(--text-muted)]">{roleName}</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 shrink-0 text-[var(--text-muted)] sm:block" aria-hidden="true" />
            </button>
            {openMenu === 'profile' && (
              <div
                id="profile-menu"
                className="absolute right-0 top-full z-40 mt-2 w-[min(310px,calc(100vw-24px))] overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-lift"
              >
                <div className="border-b border-[var(--border)] bg-[var(--brand-pale)]/50 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--brand-primary)] text-sm font-bold text-white">
                      {getInitials(session.user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--text-primary)]">{session.user.name}</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{session.user.email}</p>
                      <p className="mt-0.5 text-xs font-medium text-[var(--brand-primary)]">{roleName} · {session.company?.name}</p>
                    </div>
                  </div>
                </div>
                <div className="p-1.5">
                  <Link
                    to="/app/profile"
                    onClick={() => setOpenMenu(null)}
                    className="flex min-h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--brand-pale)]"
                  >
                    <UserRound className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                    View profile
                  </Link>
                </div>
                <div className="border-t border-[var(--border)] px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">Switch demo account</p>
                  <div className="sidebar-scroll mt-2 max-h-48 space-y-0.5 overflow-y-auto">
                    {accounts.map((account) => (
                      <button
                        key={account.id}
                        type="button"
                        onClick={() => handleDemoSwitch(account.id)}
                        className={`flex min-h-10 w-full items-center gap-3 rounded-[10px] px-2 text-left transition-colors hover:bg-[var(--brand-pale)] ${account.id === session.userId ? 'bg-[var(--brand-soft)]' : ''}`}
                        aria-pressed={account.id === session.userId}
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--surface-secondary)] text-xs font-bold text-[var(--text-primary)]">
                          {getInitials(account.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">{account.name}</span>
                          <span className="block truncate text-xs text-[var(--text-muted)]">{account.role}</span>
                        </span>
                        {account.id === session.userId && <Check className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  className="flex min-h-11 w-full items-center gap-3 border-t border-[var(--border)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--brand-pale)]"
                >
                  <LogOut className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}
