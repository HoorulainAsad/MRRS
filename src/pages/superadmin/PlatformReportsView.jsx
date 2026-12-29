import { useMemo, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import { useSession } from '../../hooks/useSession';
import {
  listCentralSpaces,
  listLocalAdmins,
  listPlatformCompanies,
  listSpaceAllocations,
} from '../../services/platformService';

export function PlatformReportsView() {
  const { session } = useSession();
  const [companyFilter, setCompanyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const companies = useMemo(() => listPlatformCompanies(session), [session]);
  const spaces = useMemo(() => listCentralSpaces(session), [session]);
  const allocations = useMemo(() => listSpaceAllocations(session), [session]);
  const { admins } = useMemo(() => listLocalAdmins(session), [session]);

  const spaceTypes = useMemo(() => [...new Set(spaces.map((s) => s.type))], [spaces]);

  const filteredSpaces = useMemo(() => {
    return spaces.filter((s) => {
      if (companyFilter !== 'all' && s.allocatedCompanyId !== companyFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (typeFilter !== 'all' && s.type !== typeFilter) return false;
      return true;
    });
  }, [spaces, companyFilter, statusFilter, typeFilter]);

  const exportCsv = () => {
    const headers = ['Space ID', 'Name', 'Type', 'Building', 'Floor', 'Capacity', 'Status', 'Allocated Company'];
    const rows = filteredSpaces.map((s) => [
      s.id,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.type}"`,
      `"${s.building}"`,
      `"${s.floor}"`,
      s.capacity,
      s.status,
      `"${s.allocatedCompanyName || 'Unallocated'}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spaceflow-platform-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Platform Reports &amp; Analytics
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Platform Inventory &amp; Tenant Reports
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Real-time company registrations, Local Admin coverage, central space inventory, and allocation history.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-[var(--text-primary)]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV Report
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft">
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          aria-label="Filter report by company"
          className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
        >
          <option value="all">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter report by space status"
          className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
        >
          <option value="all">All Space Statuses</option>
          <option value="available">Available</option>
          <option value="allocated">Allocated</option>
          <option value="maintenance">Maintenance</option>
          <option value="unavailable">Unavailable</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter report by space type"
          className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
        >
          <option value="all">All Space Types</option>
          {spaceTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-ink-500">Companies</p>
          <p className="mt-1 text-xl font-bold text-navy-900">{companies.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-ink-500">Local Admins</p>
          <p className="mt-1 text-xl font-bold text-navy-900">{admins.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-ink-500">Matching Spaces</p>
          <p className="mt-1 text-xl font-bold text-navy-900">{filteredSpaces.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-ink-500">Total Allocations</p>
          <p className="mt-1 text-xl font-bold text-navy-900">{allocations.length}</p>
        </div>
      </div>

      {/* Inventory Report Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line bg-[var(--background)] text-xs font-bold uppercase tracking-[0.12em] text-ink-500">
              <tr>
                <th className="px-5 py-3">Space</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Capacity</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Company</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredSpaces.map((sp) => (
                <tr key={sp.id}>
                  <td className="px-5 py-3 font-semibold text-navy-900">{sp.name}</td>
                  <td className="px-5 py-3 text-xs text-ink-600">{sp.type}</td>
                  <td className="px-5 py-3 text-xs text-ink-500">{sp.building} · {sp.floor}</td>
                  <td className="px-5 py-3 text-xs font-semibold text-navy-900">{sp.capacity}</td>
                  <td className="px-5 py-3 text-xs capitalize text-ink-600">{sp.status}</td>
                  <td className="px-5 py-3 text-xs text-navy-900">{sp.allocatedCompanyName || 'Unallocated'}</td>
                </tr>
              ))}
              {!filteredSpaces.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      {spaces.length ? 'No spaces match these filters' : 'No central spaces have been added yet'}
                    </p>
                    <p className="mt-1 text-sm text-ink-500">
                      {spaces.length
                        ? 'Adjust the selected filters to see matching inventory.'
                        : 'Newly added inventory will appear here.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
