import { useMemo, useState } from 'react';
import { Activity, Search } from 'lucide-react';
import { useSession } from '../../hooks/useSession';
import { listPlatformActivityLogs } from '../../services/platformService';

export function ActivityLogsPage() {
  const { session } = useSession();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const logs = useMemo(() => listPlatformActivityLogs(session), [session]);
  const actionCategories = useMemo(
    () => [...new Set(logs.map((l) => l.targetType))],
    [logs],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (actionFilter !== 'all' && log.targetType !== actionFilter) return false;
      if (!q) return true;
      return (
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.targetLabel.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    });
  }, [logs, search, actionFilter]);

  return (
    <div className="space-y-6 pb-10">
      <div data-guide-id="audit-header">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          Platform Activity Logs
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Immutable Platform Audit Trail
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Read-only record of company registrations, Local Admin assignments, central space updates, and allocations.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1" data-guide-id="audit-search">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs by actor, action, or target…"
            aria-label="Search activity logs"
            className="w-full rounded-xl border border-line bg-[var(--background)] py-2 pl-9 pr-3 text-sm text-navy-900 focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          data-guide-id="audit-filter"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          aria-label="Filter by entity type"
          className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
        >
          <option value="all">All Categories</option>
          {actionCategories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div data-guide-id="audit-table" className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-line bg-[var(--background)] text-xs font-bold uppercase tracking-[0.12em] text-ink-500">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Target</th>
                <th className="px-5 py-3.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[var(--background)]/60">
                  <td className="px-5 py-3.5 text-xs text-ink-500 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-navy-900">{log.actorName}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-md bg-[var(--surface-secondary)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-navy-900">{log.targetLabel}</td>
                  <td className="px-5 py-3.5 text-xs text-ink-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
