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

function StatCard({ label, value, subtext, icon: Icon, tone = 'forest', progress = null }) {
  const iconStyles = {
    forest: 'bg-[#EAF3EC] text-[#2E6B45]',
    navy: 'bg-[#EDF0F4] text-[#26364A]',
    amber: 'bg-[#FDF3E0] text-[#9A6715]',
    red: 'bg-[#FDF0F0] text-[#A33B3B]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="platform-stat-card min-h-[164px] rounded-xl border border-[#E8EBE7] bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_20px_-8px_rgba(30,42,36,0.16)]"
    >
      <div className="flex h-full items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#69756F]">{label}</p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.12, duration: 0.35 }}
            className="mt-4 text-[32px] font-bold leading-none tracking-tight text-[#26364A]"
          >
            {value}
          </motion.p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconStyles[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {subtext ? <p className="mt-4 text-xs font-medium text-[#69756F]">{subtext}</p> : null}
      {progress !== null ? (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEF1ED]" aria-label={`${progress}% allocated`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ delay: 0.2, duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full bg-[#5AA66B]"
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
      <div className="superadmin-hero flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="platform-eyebrow text-xs font-bold uppercase tracking-[0.16em]">
            Platform control center
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
            Run the SpaceFlow platform.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6">
            Govern organizations, onboard their administrators, allocate central spaces, and keep every tenant boundary auditable.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/organizations"
            className="hero-secondary-action inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors"
          >
            <Building2 className="h-4 w-4 text-[#2e6b45]" aria-hidden="true" />
            Manage Companies
          </Link>
          <Link
            to="/app/space-allocation"
            className="hero-primary-action inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Allocate Spaces
          </Link>
        </div>
      </div>

      <div className="platform-guide" aria-label="Super admin workflow guide">
        <div className="platform-guide-card"><strong>1. Register organizations</strong><span>Create or review a tenant and its operating status.</span></div>
        <div className="platform-guide-card"><strong>2. Assign ownership</strong><span>Invite a Local Admin so each company has a clear operator.</span></div>
        <div className="platform-guide-card"><strong>3. Allocate capacity</strong><span>Connect central spaces to active tenants, then monitor the audit trail.</span></div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered Companies"
          value={stats.totalCompanies}
          subtext={`${stats.activeCompanies} active · ${stats.suspendedOrInactiveCompanies} suspended/inactive`}
          icon={Building2}
          tone="navy"
        />
        <StatCard
          label="Local Admins"
          value={stats.totalLocalAdmins}
          subtext="Company-scoped administrators"
          icon={UserCheck}
          tone="forest"
        />
        <StatCard
          label="Central Space Inventory"
          value={stats.totalSpaces}
          subtext={`${stats.allocatedSpaces} allocated · ${stats.unallocatedSpaces} unallocated`}
          icon={Boxes}
          tone="forest"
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
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="platform-section rounded-xl border border-[#E8EBE7] bg-white p-7 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_10px_20px_-8px_rgba(30,42,36,0.12)] lg:col-span-8">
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
                      <span className="font-semibold text-[#26364A]">{company.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          company.status === 'active'
                            ? 'bg-[#EAF3EC] text-[#1F7A3C]'
                            : 'bg-[#FDF3E0] text-[#9A6715]'
                        }`}
                      >
                        {company.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenCompanyMenu(openCompanyMenu === company.id ? null : company.id)}
                        className="grid h-7 w-7 place-items-center rounded-lg text-[#69756F] hover:bg-[#F3F5F2] hover:text-[#26364A]"
                        aria-label={`Actions for ${company.name}`}
                        aria-expanded={openCompanyMenu === company.id}
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {openCompanyMenu === company.id ? (
                        <div className="absolute left-0 top-8 z-20 w-36 rounded-lg border border-[#E4E8E1] bg-white p-1 shadow-lift">
                          <button type="button" className="w-full rounded-md px-3 py-2 text-left text-xs font-semibold text-[#26364A] hover:bg-[#F7F8F4]">View Details</button>
                          <Link to="/app/organizations" className="block rounded-md px-3 py-2 text-xs font-semibold text-[#26364A] hover:bg-[#F7F8F4]">Edit Company</Link>
                        </div>
                      ) : null}
                    </div>
                    <span className="text-[12px] text-[#69756F]">
                      <strong className="font-bold text-[#26364A]">{company.allocatedCount}</strong> spaces · <strong className="font-bold text-[#26364A]">{company.totalCapacity}</strong> seats · <strong className="font-bold text-[#26364A]">{company.adminCount}</strong> admin(s)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF1ED]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, company.allocatedCount > 0 ? 6 : 0)}%` }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="h-full rounded-full bg-[#2E6B45] transition-colors hover:bg-[#5AA66B]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Central Inventory Breakdown */}
        <section className="platform-section rounded-xl border border-[#E8EBE7] bg-white p-7 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_10px_20px_-8px_rgba(30,42,36,0.12)] lg:col-span-4">
          <h2 className="text-base font-bold text-navy-900">Inventory Breakdown</h2>
          <p className="text-xs text-ink-500">Central spaces by status &amp; category</p>

          <div className="mt-5 rounded-xl bg-[#F7F8F4] p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-navy-900">
              <span>Allocation Utilization</span>
              <span>{allocationRate}%</span>
            </div>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalSpaces ? (stats.allocatedSpaces / stats.totalSpaces) * 100 : 0}%` }}
                transition={{ duration: 0.65 }}
                className="bg-[#203D30]"
                title="Allocated"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalSpaces ? (stats.unallocatedSpaces / stats.totalSpaces) * 100 : 0}%` }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="bg-[#9fcba5]"
                title="Available"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalSpaces ? (stats.maintenanceOrUnavailableSpaces / stats.totalSpaces) * 100 : 0}%` }}
                transition={{ duration: 0.65, delay: 0.16 }}
                className="bg-[#E5B45B]"
                title="Maintenance/Unavailable"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-ink-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#203D30]" /> Allocated ({stats.allocatedSpaces})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#9fcba5]" /> Available ({stats.unallocatedSpaces})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E5B45B]" /> Maintenance ({stats.maintenanceOrUnavailableSpaces})
              </span>
            </div>
          </div>

          <ul className="mt-5 overflow-hidden rounded-lg text-xs">
            {spaceTypeDistribution.map((item, index) => (
              <li key={item.type} className={`flex items-center justify-between px-3 py-2.5 ${index % 2 === 0 ? 'bg-[#F7F8F4]' : 'bg-white'}`}>
                <span className="font-medium text-[#69756F]">{item.type}</span>
                <span className="min-w-8 text-right font-bold text-[#26364A]">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Registrations, Allocations & Activity Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E8EBE7] bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Recent Companies</h2>
            <Link to="/app/organizations" className="text-xs font-semibold text-[#2e6b45] hover:underline">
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
                <span className="ml-2 shrink-0 rounded-full bg-[#eaf3ec] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#203D30]">
                  {c.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-[#E8EBE7] bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Recent Allocations</h2>
            <Link to="/app/space-allocation" className="text-xs font-semibold text-[#2e6b45] hover:underline">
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
                  className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    a.status === 'active'
                      ? 'bg-[#eaf3ec] text-[#203D30]'
                      : 'bg-mist-100 text-ink-500'
                  }`}
                >
                  {a.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-[#E8EBE7] bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Platform Activity</h2>
            <Link to="/app/activity-logs" className="text-xs font-semibold text-[#2e6b45] hover:underline">
              Full log
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {recentLogs.slice(0, 5).map((log) => (
              <li key={log.id} className="flex items-start gap-2.5 text-xs">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#E8EEE4] text-[#203D30]">
                  {log.action.includes('allocated') ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-navy-900">{log.details}</p>
                  <p className="text-[11px] text-ink-500">
                    {log.actorName} · {new Date(log.timestamp).toLocaleDateString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
