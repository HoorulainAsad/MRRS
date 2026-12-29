import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useSession } from '../../hooks/useSession';
import {
  allocateSpacesToCompany,
  listCentralSpaces,
  listPlatformCompanies,
  listSpaceAllocations,
  revokeSpaceAllocation,
} from '../../services/platformService';

export function SpaceAllocationPage() {
  const { session } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedSpaceIds, setSelectedSpaceIds] = useState([]);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const companies = useMemo(() => {
    void refreshKey;
    return listPlatformCompanies(session);
  }, [session, refreshKey]);

  const activeCompanies = useMemo(
    () => companies.filter((c) => c.status === 'active'),
    [companies],
  );

  const availableSpaces = useMemo(() => {
    void refreshKey;
    return listCentralSpaces(session).filter((s) => s.status === 'available');
  }, [session, refreshKey]);

  const allocations = useMemo(() => {
    void refreshKey;
    return listSpaceAllocations(session);
  }, [session, refreshKey]);

  const selectedCompany = useMemo(
    () => activeCompanies.find((c) => c.id === selectedCompanyId) || null,
    [activeCompanies, selectedCompanyId],
  );

  const filteredAllocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allocations.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (a.space?.name || '').toLowerCase().includes(q) ||
        (a.company?.name || '').toLowerCase().includes(q)
      );
    });
  }, [allocations, search, statusFilter]);

  const toggleSpace = (spaceId) => {
    setSelectedSpaceIds((prev) =>
      prev.includes(spaceId) ? prev.filter((id) => id !== spaceId) : [...prev, spaceId],
    );
  };

  const handleConfirmAllocation = (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      const created = allocateSpacesToCompany(session, {
        companyId: selectedCompanyId,
        spaceIds: selectedSpaceIds,
        notes,
      });
      setFeedback({
        type: 'success',
        message: `Allocated ${created.length} space(s) to ${selectedCompany?.name}.`,
      });
      setSelectedSpaceIds([]);
      setNotes('');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleRevoke = (alloc) => {
    const ok = window.confirm(
      `Revoke allocation of "${alloc.space?.name || alloc.spaceId}" from "${alloc.company?.name || alloc.companyId}"?`,
    );
    if (!ok) return;
    try {
      revokeSpaceAllocation(session, alloc.id, 'Revoked by Platform Super Admin');
      setFeedback({ type: 'success', message: 'Allocation revoked and space returned to central inventory.' });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Space Allocation Management
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Central Space Allocation
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Connect unallocated spaces from the central inventory to active companies, with conflict &amp; reservation protection.
        </p>
      </div>

      {feedback.message ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'border-[var(--error)]/40 bg-[var(--error-soft)] text-[var(--error)]'
              : 'border-[var(--text-primary)]/40 bg-[var(--success-soft)] text-[var(--text-primary)]'
          }`}
        >
          <span>{feedback.message}</span>
          <button type="button" onClick={() => setFeedback({ type: '', message: '' })} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Allocation Workflow Card */}
      <form data-guide-id="allocation-workflow" onSubmit={handleConfirmAllocation} className="rounded-2xl border border-line bg-white p-6 shadow-soft">
        <h2 className="text-base font-bold text-navy-900">New Space Allocation Workflow</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          {/* Step 1: Select Active Company */}
          <div data-guide-id="allocation-company" className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              1. Select Active Company
            </p>
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              aria-label="Select active company"
              className="w-full rounded-xl border border-line bg-[var(--background)] px-3 py-2.5 text-sm font-medium text-navy-900"
            >
              <option value="">Choose an active company…</option>
              {activeCompanies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>

            {selectedCompany ? (
              <div className="rounded-xl border border-line bg-[var(--background)] p-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-navy-900">
                  <Building2 className="h-4 w-4 text-[var(--text-primary)]" />
                  {selectedCompany.name}
                </div>
                <p className="mt-1 text-ink-500">{selectedCompany.email}</p>
                <p className="mt-1 text-ink-600">
                  Current Spaces: <strong>{selectedCompany.allocatedSpaces.length}</strong> · Local Admins:{' '}
                  <strong>{selectedCompany.localAdmins.length}</strong>
                </p>
              </div>
            ) : null}
          </div>

          {/* Step 2: Select Available Central Spaces */}
          <div data-guide-id="allocation-spaces" className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              2. Select Available Spaces ({availableSpaces.length})
            </p>
            {availableSpaces.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line p-4 text-xs text-ink-500">
                No unallocated spaces currently available in central inventory.
              </p>
            ) : (
              <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                {availableSpaces.map((sp) => {
                  const checked = selectedSpaceIds.includes(sp.id);
                  return (
                    <label
                      key={sp.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${
                        checked ? 'border-[var(--text-primary)] bg-[var(--surface-secondary)]/50' : 'border-line bg-white hover:bg-[var(--background)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSpace(sp.id)}
                        className="mt-0.5 accent-[var(--text-primary)]"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-navy-900">{sp.name}</p>
                        <p className="text-ink-500">
                          {sp.type} · {sp.building} · Cap {sp.capacity}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Review & Confirm */}
          <div data-guide-id="allocation-confirm" className="flex flex-col justify-between space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                3. Review &amp; Confirm
              </p>
              <div className="mt-3 rounded-xl bg-[var(--background)] p-3 text-xs">
                <p className="text-ink-600">
                  Target: <strong className="text-navy-900">{selectedCompany?.name || 'None selected'}</strong>
                </p>
                <p className="mt-1 text-ink-600">
                  Spaces selected: <strong className="text-navy-900">{selectedSpaceIds.length}</strong>
                </p>
              </div>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional allocation notes…"
                className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={!selectedCompanyId || selectedSpaceIds.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--text-primary)] disabled:opacity-45"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm Allocation
            </button>
          </div>
        </div>
      </form>

      {/* Allocation Records Table */}
      <div data-guide-id="allocation-history" className="rounded-2xl border border-line bg-white shadow-soft">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-navy-900">Allocation Records &amp; History</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by space or company…"
                className="rounded-xl border border-line bg-[var(--background)] py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-line bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-navy-900"
            >
              <option value="active">Active</option>
              <option value="revoked">Revoked</option>
              <option value="all">All History</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line bg-[var(--background)] text-xs font-bold uppercase tracking-[0.12em] text-ink-500">
              <tr>
                <th className="px-5 py-3">Central Space</th>
                <th className="px-5 py-3">Company</th>
                <th className="px-5 py-3">Allocated Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredAllocations.map((alloc) => (
                <tr key={alloc.id} className="hover:bg-[var(--background)]/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-navy-900">{alloc.space?.name || alloc.spaceId}</p>
                    <p className="text-xs text-ink-500">
                      {alloc.space?.type} · Cap {alloc.space?.capacity}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-navy-900">
                    {alloc.company?.name || alloc.companyId}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-500">
                    {new Date(alloc.allocatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        alloc.status === 'active'
                          ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)]'
                          : 'bg-mist-100 text-ink-500'
                      }`}
                    >
                      {alloc.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {alloc.status === 'active' ? (
                      <button
                        type="button"
                        onClick={() => handleRevoke(alloc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--error-soft)]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Revoke
                      </button>
                    ) : (
                      <span className="text-xs text-ink-500">
                        Revoked {alloc.revokedAt ? new Date(alloc.revokedAt).toLocaleDateString() : ''}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
