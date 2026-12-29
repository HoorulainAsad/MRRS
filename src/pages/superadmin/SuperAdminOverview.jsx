import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Boxes,
  Building2,
  CheckCircle2,
  KeyRound,
  MoreHorizontal,
  PauseCircle,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';
import { getPlatformOverview } from '../../services/platformService';

function StatCard({ label, value, subtext, icon: Icon, tone = 'brand', progress = null }) {
  const iconStyles = {
    brand: 'bg-[var(--brand-pale)] text-[var(--brand-primary)]',
    success: 'bg-[var(--success-soft)] text-[var(--success)]',
    amber: 'bg-[var(--warning-soft)] text-[var(--warning)]',
    red: 'bg-[var(--error-soft)] text-[var(--error)]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="platform-stat-card flex min-w-0 flex-col justify-between rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--text-muted)]">{label}</p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.12, duration: 0.35 }}
            className="mt-3 text-[32px] font-bold leading-none tracking-tight text-[var(--text-primary)]"
          >
            {value}
          </motion.p>
        </div>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[12px] ${iconStyles[tone] || iconStyles.brand}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {subtext ? <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">{subtext}</p> : null}
      {progress !== null ? (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]" aria-label={`${progress}% allocated`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ delay: 0.2, duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full bg-[var(--brand-primary)]"
          />
        </div>
      ) : null}
    </motion.div>
  );
}

export function SuperAdminOverview() {
  const { session } = useSession();
  const overview = useMemo(() => getPlatformOverview(session), [session]);
  const { stats, companyBreakdown, spaceTypeDistribution, recentCompanies, recentAllocations, recentLogs } = overview;
  const [openCompanyMenu, setOpenCompanyMenu] = useState(null);

  const allocationRate = stats.totalSpaces > 0
    ? Math.round((stats.allocatedSpaces / stats.totalSpaces) * 100)
    : 0;

  return (
    <div className="superadmin-page space-y-8 pb-12">
      {/* Header */}
      <div data-guide-id="dashboard-overview" className="superadmin-hero flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <h1 className="text-[clamp(1.75rem,2.5vw,2.25rem)] font-semibold tracking-tight">
            Platform administration
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed">
            Manage tenant organizations, local administrators, and central space allocations.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            to="/app/organizations"
            className="hero-secondary-action inline-flex min-h-11 items-center gap-2 rounded-[11px] border px-5 py-2.5 text-[15px] font-semibold transition-colors"
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Manage Companies
          </Link>
          <Link
            to="/app/space-allocation"
            className="hero-primary-action inline-flex min-h-11 items-center gap-2 rounded-[11px] px-5 py-2.5 text-[15px] font-semibold transition-colors"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Allocate Spaces
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div data-guide-id="dashboard-summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered Companies"
          value={stats.totalCompanies}
          subtext={`${stats.activeCompanies} active · ${stats.suspendedOrInactiveCompanies} suspended/inactive`}
          icon={Building2}
          tone="brand"
        />
        <StatCard
          label="Local Admins"
          value={stats.totalLocalAdmins}
          subtext="Company-scoped administrators"
          icon={UserCheck}
          tone="success"
        />
        <StatCard
          label="Central Space Inventory"
          value={stats.totalSpaces}
          subtext={`${stats.allocatedSpaces} allocated · ${stats.unallocatedSpaces} unallocated`}
          icon={Boxes}
          tone="brand"
          progress={allocationRate}
        />
        <StatCard
          label="Maintenance / Unavailable"
          value={stats.maintenanceOrUnavailableSpaces}
          subtext={`${allocationRate}% of the central inventory is allocated`}
          icon={stats.maintenanceOrUnavailableSpaces > 0 ? Wrench : PauseCircle}
          tone="amber"
        />
      </div>

      {/* Inventory Allocation Bar + Company-wise Distribution */}
      <div data-guide-id="dashboard-main" className="grid gap-6 lg:grid-cols-12">
        <section className="platform-section rounded-xl border border-[var(--surface-secondary)] bg-white p-7 shadow-[0_4px_6px_-1px_rgb(var(--text-primary-rgb) / 0.05)] transition-shadow hover:shadow-[0_10px_20px_-8px_rgb(var(--text-primary-rgb) / 0.12)] lg:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Company Space Distribution</h2>
              <p className="text-xs text-ink-500">Allocated spaces and total seat capacity per organization</p>
            </div>
            <Link to="/app/space-allocation" className="platform-link text-xs font-semibold hover:underline">
              View allocations →
            </Link>
          </div>

          <div className="mt-6 space-y-5">
            {companyBreakdown.map((company) => {
              const pct = stats.totalSpaces > 0
                ? Math.round((company.allocatedCount / stats.totalSpaces) * 100)
                : 0;
              return (
                <div key={company.id} className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="relative flex items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{company.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                          company.status === 'active'
                            ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)]'
                            : 'bg-[var(--brand-accent-soft)] text-[var(--brand-accent-dark)]'
                        }`}
                      >
                        {company.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenCompanyMenu(openCompanyMenu === company.id ? null : company.id)}
                        className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
                        aria-label={`Actions for ${company.name}`}
                        aria-expanded={openCompanyMenu === company.id}
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {openCompanyMenu === company.id ? (
                        <div className="absolute left-0 top-8 z-20 w-36 rounded-lg border border-[var(--border)] bg-white p-1 shadow-lift">
                          <button type="button" className="w-full rounded-md px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--background)]">View Details</button>
                          <Link to="/app/organizations" className="block rounded-md px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--background)]">Edit Company</Link>
                        </div>
                      ) : null}
                    </div>
                    <span className="text-[12px] text-[var(--text-muted)]">
                      <strong className="font-bold text-[var(--text-primary)]">{company.allocatedCount}</strong> spaces · <strong className="font-bold text-[var(--text-primary)]">{company.totalCapacity}</strong> seats · <strong className="font-bold text-[var(--text-primary)]">{company.adminCount}</strong> admin(s)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, company.allocatedCount > 0 ? 6 : 0)}%` }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="h-full rounded-full bg-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Central Inventory Breakdown */}
        <section className="platform-section rounded-xl border border-[var(--surface-secondary)] bg-white p-7 shadow-[0_4px_6px_-1px_rgb(var(--text-primary-rgb) / 0.05)] transition-shadow hover:shadow-[0_10px_20px_-8px_rgb(var(--text-primary-rgb) / 0.12)] lg:col-span-4">
          <h2 className="text-base font-bold text-navy-900">Inventory Breakdown</h2>
          <p className="text-xs text-ink-500">Central spaces by status &amp; category</p>

          <div className="mt-5 rounded-xl bg-[var(--background)] p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-navy-900">
              <span>Allocation Utilization</span>
              <span>{allocationRate}%</span>
            </div>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalSpaces ? (stats.allocatedSpaces / stats.totalSpaces) * 100 : 0}%` }}
                transition={{ duration: 0.65 }}
                className="bg-[var(--text-primary)]"
                title="Allocated"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalSpaces ? (stats.unallocatedSpaces / stats.totalSpaces) * 100 : 0}%` }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="bg-[var(--brand-accent)]"
                title="Available"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalSpaces ? (stats.maintenanceOrUnavailableSpaces / stats.totalSpaces) * 100 : 0}%` }}
                transition={{ duration: 0.65, delay: 0.16 }}
                className="bg-[var(--brand-accent)]"
                title="Maintenance/Unavailable"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--text-primary)]" /> Allocated ({stats.allocatedSpaces})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" /> Available ({stats.unallocatedSpaces})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" /> Maintenance ({stats.maintenanceOrUnavailableSpaces})
              </span>
            </div>
          </div>

          <ul className="mt-5 overflow-hidden rounded-lg text-xs">
            {spaceTypeDistribution.map((item, index) => (
              <li key={item.type} className={`flex items-center justify-between px-3 py-2.5 ${index % 2 === 0 ? 'bg-[var(--background)]' : 'bg-white'}`}>
                <span className="font-medium text-[var(--text-muted)]">{item.type}</span>
                <span className="min-w-8 text-right font-bold text-[var(--text-primary)]">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Registrations, Allocations & Activity Timeline */}
      <section data-guide-id="dashboard-activity" className="platform-activity-board overflow-hidden rounded-2xl border border-[var(--surface-secondary)] bg-white shadow-[0_8px_24px_-14px_rgb(var(--text-primary-rgb) / 0.28)]" aria-label="Recent platform updates">
        <div className="grid divide-y divide-[var(--border)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <section className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Recent Companies</h2>
            <Link to="/app/organizations" className="text-xs font-semibold text-[var(--text-primary)] hover:underline">
              All
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {recentCompanies.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy-900">{c.name}</p>
                  <p className="truncate text-ink-500 capitalize">{c.type} · {c.email}</p>
                </div>
                <span className="ml-2 shrink-0 rounded-full bg-[var(--surface-secondary)] px-2 py-0.5 text-xs font-semibold uppercase text-[var(--text-primary)]">
                  {c.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Recent Allocations</h2>
            <Link to="/app/space-allocation" className="text-xs font-semibold text-[var(--text-primary)] hover:underline">
              All
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {recentAllocations.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy-900">{a.spaceName}</p>
                  <p className="truncate text-ink-500">Assigned to {a.companyName}</p>
                </div>
                <span
                  className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                    a.status === 'active'
                      ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)]'
                      : 'bg-mist-100 text-ink-500'
                  }`}
                >
                  {a.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Platform Activity</h2>
            <Link to="/app/activity-logs" className="text-xs font-semibold text-[var(--text-primary)] hover:underline">
              Full log
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {recentLogs.slice(0, 5).map((log) => (
              <li key={log.id} className="flex items-start gap-2.5 text-xs">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                  {log.action.includes('allocated') ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-navy-900">{log.details}</p>
                  <p className="text-xs text-ink-500">
                    {log.actorName} · {new Date(log.timestamp).toLocaleDateString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        </div>
      </section>
    </div>
  );
}
