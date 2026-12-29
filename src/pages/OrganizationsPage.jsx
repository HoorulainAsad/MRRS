import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  PauseCircle,
  Plus,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useSession } from '../hooks/useSession';
import {
  createPlatformCompany,
  listPlatformCompanies,
  setPlatformCompanyStatus,
  updatePlatformCompany,
} from '../services/platformService';

const STATUS_BADGE = {
  active: 'bg-[var(--surface-secondary)] text-[var(--text-primary)]',
  suspended: 'bg-[var(--brand-accent-soft)] text-[var(--brand-accent-dark)]',
  inactive: 'bg-[var(--error-soft)] text-[var(--error)]',
};

const PAGE_SIZE = 6;

export function OrganizationsPage() {
  const { session } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [detailCompany, setDetailCompany] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [type, setType] = useState('enterprise');

  const companies = useMemo(() => {
    void refreshKey;
    return listPlatformCompanies(session);
  }, [session, refreshKey]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies
      .filter((c) => {
        if (statusFilter !== 'all' && c.status !== statusFilter) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          (c.email || '').toLowerCase().includes(q) ||
          (c.type || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return String(b.registeredAt).localeCompare(String(a.registeredAt));
        if (sortBy === 'spaces') return b.allocatedSpaces.length - a.allocatedSpaces.length;
        return a.name.localeCompare(b.name);
      });
  }, [companies, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreate = () => {
    setEditingCompany(null);
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setType('enterprise');
    setFeedback({ type: '', message: '' });
    setFormOpen(true);
  };

  const openEdit = (company) => {
    setEditingCompany(company);
    setName(company.name);
    setEmail(company.email || '');
    setPhone(company.phone || '');
    setAddress(company.address || '');
    setType(company.type || 'enterprise');
    setFeedback({ type: '', message: '' });
    setFormOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      if (editingCompany) {
        updatePlatformCompany(session, editingCompany.id, { name, email, phone, address, type });
        setFeedback({ type: 'success', message: `Updated ${name} successfully.` });
      } else {
        createPlatformCompany(session, { name, email, phone, address, type });
        setFeedback({ type: 'success', message: `Registered ${name} successfully.` });
      }
      setRefreshKey((k) => k + 1);
      setFormOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleStatusChange = (company, nextStatus) => {
    if (nextStatus !== 'active') {
      const ok = window.confirm(
        `Change "${company.name}" status to ${nextStatus}? Historical records will be preserved.`,
      );
      if (!ok) return;
    }
    try {
      setPlatformCompanyStatus(session, company.id, nextStatus);
      setFeedback({ type: 'success', message: `${company.name} is now ${nextStatus}.` });
      setRefreshKey((k) => k + 1);
      if (detailCompany?.id === company.id) {
        setDetailCompany((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div data-guide-id="organizations-overview" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Company Management
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Registered Companies
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Register, verify, edit, and govern tenant organizations across the SpaceFlow platform.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-white shadow-soft transition-colors hover:bg-[var(--text-primary)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Register Company
        </button>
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
          <button type="button" onClick={() => setFeedback({ type: '', message: '' })} aria-label="Dismiss message">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Search, Filter & Sort Toolbar */}
      <div data-guide-id="organizations-filters" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search companies by name, email, or type…"
            aria-label="Search companies"
            className="w-full rounded-xl border border-line bg-[var(--background)] py-2 pl-9 pr-3 text-sm text-navy-900 focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            aria-label="Filter by status"
            className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort companies"
            className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
          >
            <option value="name">Sort: Name (A–Z)</option>
            <option value="newest">Sort: Newest Registered</option>
            <option value="spaces">Sort: Allocated Spaces</option>
          </select>
        </div>
      </div>

      {/* Companies Table */}
      <div data-guide-id="organizations-list" className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-[var(--background)] text-xs font-bold uppercase tracking-[0.12em] text-ink-500">
              <tr>
                <th className="px-5 py-3.5">Company</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Local Admins</th>
                <th className="px-5 py-3.5">Allocated Spaces</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-ink-500">
                    No companies match the current filter.
                  </td>
                </tr>
              ) : (
                paged.map((company) => (
                  <tr key={company.id} className="hover:bg-[var(--background)]/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface-secondary)] font-bold text-[var(--text-primary)]">
                          {company.name.charAt(0)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">{company.name}</p>
                          <p className="truncate text-xs text-ink-500">{company.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs capitalize text-ink-600">{company.type}</td>
                    <td className="px-5 py-4 text-xs text-ink-600">
                      {company.localAdmins.length > 0
                        ? company.localAdmins.map((a) => a.name).join(', ')
                        : 'Unassigned'}
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-navy-900">
                      {company.allocatedSpaces.length} space(s)
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                          STATUS_BADGE[company.status] || STATUS_BADGE.inactive
                        }`}
                      >
                        {company.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailCompany(company)}
                          className="rounded-lg border border-line p-1.5 text-ink-600 hover:bg-mist-50 hover:text-navy-900"
                          title="View details"
                          aria-label={`View ${company.name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(company)}
                          className="rounded-lg border border-line p-1.5 text-ink-600 hover:bg-mist-50 hover:text-navy-900"
                          title="Edit company"
                          aria-label={`Edit ${company.name}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {company.status === 'active' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(company, 'suspended')}
                              className="rounded-lg border border-line p-1.5 text-[var(--brand-accent-dark)] hover:bg-[var(--brand-accent-soft)]"
                              title="Suspend company"
                              aria-label={`Suspend ${company.name}`}
                            >
                              <PauseCircle className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(company, 'inactive')}
                              className="rounded-lg border border-line p-1.5 text-[var(--error)] hover:bg-[var(--error-soft)]"
                              title="Deactivate company"
                              aria-label={`Deactivate ${company.name}`}
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(company, 'active')}
                            className="rounded-lg border border-line p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                            title="Activate / Reactivate company"
                            aria-label={`Activate ${company.name}`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-ink-500">
          <span>
            Showing {paged.length} of {filtered.length} companies
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-line px-3 py-1 font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-line px-3 py-1 font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Register / Edit Modal */}
      {formOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--action-primary-hover)]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-6 shadow-modal">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">
                {editingCompany ? `Edit ${editingCompany.name}` : 'Register New Company'}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close modal">
                <X className="h-5 w-5 text-ink-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">Company Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                  placeholder="e.g., Horizon Architecture Studio"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Company Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                    placeholder="ops@company.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Organization Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="enterprise">Corporate Enterprise</option>
                    <option value="education">Higher Education</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Contact Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                    placeholder="+1 (555) 010-2000"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                    placeholder="City, Street, Suite"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--text-primary)]"
                >
                  {editingCompany ? 'Save Changes' : 'Register Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Details Modal */}
      {detailCompany ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--action-primary-hover)]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-line bg-white p-6 shadow-modal">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">{detailCompany.name}</h2>
                  <p className="text-xs text-ink-500 capitalize">
                    {detailCompany.type} · Registered {new Date(detailCompany.registeredAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setDetailCompany(null)} aria-label="Close details">
                <X className="h-5 w-5 text-ink-500" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 rounded-xl bg-[var(--background)] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-semibold text-ink-500">Email:</span>{' '}
                <span className="text-navy-900">{detailCompany.email || '—'}</span>
              </div>
              <div>
                <span className="font-semibold text-ink-500">Phone:</span>{' '}
                <span className="text-navy-900">{detailCompany.phone || '—'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-semibold text-ink-500">Address:</span>{' '}
                <span className="text-navy-900">{detailCompany.address || '—'}</span>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
                  Assigned Local Admins ({detailCompany.localAdmins.length})
                </h3>
                {detailCompany.localAdmins.length === 0 ? (
                  <p className="mt-1 text-xs text-ink-500">No Local Admin assigned yet.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {detailCompany.localAdmins.map((admin) => (
                      <li key={admin.id} className="flex items-center justify-between rounded-lg border border-line px-3 py-2">
                        <span className="font-semibold text-navy-900">{admin.name}</span>
                        <span className="text-ink-500">{admin.email}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
                  Allocated Spaces ({detailCompany.allocatedSpaces.length})
                </h3>
                {detailCompany.allocatedSpaces.length === 0 ? (
                  <p className="mt-1 text-xs text-ink-500">No spaces allocated to this company yet.</p>
                ) : (
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2 text-xs">
                    {detailCompany.allocatedSpaces.map((sp) => (
                      <li key={sp.id} className="rounded-lg border border-line px-3 py-2">
                        <p className="font-semibold text-navy-900">{sp.name}</p>
                        <p className="text-ink-500">{sp.type} · Cap {sp.capacity}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
