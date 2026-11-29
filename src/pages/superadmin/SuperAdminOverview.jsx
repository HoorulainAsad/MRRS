import { useMemo } from 'react';
import {
  Activity,
  Boxes,
  Building2,
  CheckCircle2,
  KeyRound,
  PauseCircle,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';
import { getPlatformOverview } from '../../services/platformService';

function StatCard({ label, value, subtext, icon: Icon, tone = 'forest' }) {
  const iconStyles = {
    forest: 'bg-[#E8EEE4] text-[#203D30]',
    navy: 'bg-[#edf0f4] text-[#26364A]',
    amber: 'bg-[#fdf3e0] text-[#9a6715]',
    red: 'bg-[#fdf0f0] text-[#a33b3b]',
  };

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-navy-900">{value}</p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconStyles[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {subtext ? <p className="mt-2 text-xs text-ink-500">{subtext}</p> : null}
    </div>
  );
}

export function SuperAdminOverview() {
  const { session } = useSession();
  const overview = useMemo(() => getPlatformOverview(session), [session]);
  const { stats, companyBreakdown, spaceTypeDistribution, recentCompanies, recentAllocations, recentLogs } = overview;

  const allocationRate = stats.totalSpaces > 0
    ? Math.round((stats.allocatedSpaces / stats.totalSpaces) * 100)
    : 0;

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2e6b45]">
            Platform Super Admin
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Platform Governance Overview
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Central oversight of registered companies, Local Admins, space inventory, and tenant allocations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/organizations"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-navy-900 transition-colors hover:bg-mist-50"
          >
            <Building2 className="h-4 w-4 text-[#2e6b45]" aria-hidden="true" />
            Manage Companies
          </Link>
          <Link
            to="/app/space-allocation"
            className="inline-flex items-center gap-2 rounded-xl bg-[#203D30] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2e6b45]"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Allocate Spaces
          </Link>
        </div>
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
        />
        <StatCard
          label="Maintenance / Unavailable"
          value={stats.maintenanceOrUnavailableSpaces}
          subtext={`${allocationRate}% central inventory allocated`}
          icon={stats.maintenanceOrUnavailableSpaces > 0 ? Wrench : PauseCircle}
          tone="amber"
        />
      </div>

      {/* Inventory Allocation Bar + Company-wise Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Company Space Distribution</h2>
              <p className="text-xs text-ink-500">Allocated spaces and total seat capacity per organization</p>
            </div>
            <Link to="/app/space-allocation" className="text-xs font-semibold text-[#2e6b45] hover:underline">
              View allocations →
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {companyBreakdown.map((company) => {
              const pct = stats.totalSpaces > 0
                ? Math.round((company.allocatedCount / stats.totalSpaces) * 100)
                : 0;
              return (
                <div key={company.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-navy-900">{company.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          company.status === 'active'
                            ? 'bg-[#eaf3ec] text-[#203D30]'
                            : 'bg-[#fdf3e0] text-[#9a6715]'
                        }`}
                      >
                        {company.status}
                      </span>
                    </div>
                    <span className="text-ink-500">
                      {company.allocatedCount} spaces · {company.totalCapacity} seats · {company.adminCount} admin(s)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-mist-100">
                    <div
                      className="h-full rounded-full bg-[#2e6b45] transition-all"
                      style={{ width: `${Math.max(pct, company.allocatedCount > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Central Inventory Breakdown */}
        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft">
          <h2 className="text-base font-bold text-navy-900">Inventory Breakdown</h2>
          <p className="text-xs text-ink-500">Central spaces by status &amp; category</p>

          <div className="mt-4 rounded-xl bg-[#F7F8F4] p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-navy-900">
              <span>Allocation Utilization</span>
              <span>{allocationRate}%</span>
            </div>
            <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-white">
              <div
                className="bg-[#203D30]"
                style={{ width: `${stats.totalSpaces ? (stats.allocatedSpaces / stats.totalSpaces) * 100 : 0}%` }}
                title="Allocated"
              />
              <div
                className="bg-[#9fcba5]"
                style={{ width: `${stats.totalSpaces ? (stats.unallocatedSpaces / stats.totalSpaces) * 100 : 0}%` }}
                title="Available"
              />
              <div
                className="bg-[#E5B45B]"
                style={{ width: `${stats.totalSpaces ? (stats.maintenanceOrUnavailableSpaces / stats.totalSpaces) * 100 : 0}%` }}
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

          <ul className="mt-4 divide-y divide-line text-xs">
            {spaceTypeDistribution.map((item) => (
              <li key={item.type} className="flex items-center justify-between py-2">
                <span className="font-medium text-ink-600">{item.type}</span>
                <span className="font-bold text-navy-900">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Registrations, Allocations & Activity Timeline */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft">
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

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft">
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

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft">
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
