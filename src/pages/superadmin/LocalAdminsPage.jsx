import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useSession } from '../../hooks/useSession';
import {
  createLocalAdmin,
  listLocalAdmins,
  listPlatformCompanies,
  reassignLocalAdmin,
  setLocalAdminStatus,
  updateLocalAdmin,
} from '../../services/platformService';

export function LocalAdminsPage() {
  const { session } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'reassign'
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyId, setCompanyId] = useState('');

  const { admins, assignmentHistory } = useMemo(() => {
    void refreshKey;
    return listLocalAdmins(session);
  }, [session, refreshKey]);

  const companies = useMemo(() => {
    void refreshKey;
    return listPlatformCompanies(session);
  }, [session, refreshKey]);

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admins.filter((a) => {
      if (companyFilter !== 'all' && a.companyId !== companyFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.companyName.toLowerCase().includes(q)
      );
    });
  }, [admins, search, companyFilter]);

  const openCreate = () => {
    setSelectedAdmin(null);
    setName('');
    setEmail('');
    setCompanyId(companies.find((c) => c.status === 'active')?.id || '');
    setModalMode('create');
  };

  const openEdit = (admin) => {
    setSelectedAdmin(admin);
    setName(admin.name);
    setEmail(admin.email);
    setCompanyId(admin.companyId);
    setModalMode('edit');
  };

  const openReassign = (admin) => {
    setSelectedAdmin(admin);
    setCompanyId(admin.companyId);
    setModalMode('reassign');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      if (modalMode === 'create') {
        createLocalAdmin(session, { name, email, companyId });
        setFeedback({ type: 'success', message: `Invited Local Admin ${name} with secure onboarding.` });
      } else if (modalMode === 'edit' && selectedAdmin) {
        updateLocalAdmin(session, selectedAdmin.id, { name, email });
        setFeedback({ type: 'success', message: `Updated ${name}.` });
      } else if (modalMode === 'reassign' && selectedAdmin) {
        reassignLocalAdmin(session, selectedAdmin.id, companyId);
        setFeedback({ type: 'success', message: `Reassigned ${selectedAdmin.name} to the selected company.` });
      }
      setRefreshKey((k) => k + 1);
      setModalMode(null);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const toggleStatus = (admin) => {
    const next = admin.status === 'active' ? 'inactive' : 'active';
    try {
      setLocalAdminStatus(session, admin.id, next);
      setFeedback({ type: 'success', message: `${admin.name} is now ${next}.` });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div data-guide-id="local-admins-overview" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Local Admin Management
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Company Local Administrators
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Invite, assign, and govern company-scoped administrators. Passwords are never stored or displayed in plain text.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-[var(--text-primary)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Invite Local Admin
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
          <button type="button" onClick={() => setFeedback({ type: '', message: '' })} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div data-guide-id="local-admins-filters" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Local Admins by name, email, or company…"
            aria-label="Search Local Admins"
            className="w-full rounded-xl border border-line bg-[var(--background)] py-2 pl-9 pr-3 text-sm text-navy-900 focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          aria-label="Filter by company"
          className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
        >
          <option value="all">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div data-guide-id="local-admins-list" className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="border-b border-line bg-[var(--background)] text-xs font-bold uppercase tracking-[0.12em] text-ink-500">
                <tr>
                  <th className="px-5 py-3.5">Administrator</th>
                  <th className="px-5 py-3.5">Assigned Company</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredAdmins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-[var(--background)]/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-900">{admin.name}</p>
                      <p className="text-xs text-ink-500">{admin.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-navy-900">{admin.companyName}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                          admin.status === 'active'
                            ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)]'
                            : 'bg-[var(--error-soft)] text-[var(--error)]'
                        }`}
                      >
                        {admin.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(admin)}
                          className="rounded-lg border border-line p-1.5 text-ink-600 hover:bg-mist-50"
                          title="Edit details"
                          aria-label={`Edit ${admin.name}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openReassign(admin)}
                          className="rounded-lg border border-line p-1.5 text-ink-600 hover:bg-mist-50"
                          title="Reassign company"
                          aria-label={`Reassign ${admin.name}`}
                        >
                          <ArrowRightLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(admin)}
                          className={`rounded-lg border border-line p-1.5 ${
                            admin.status === 'active'
                              ? 'text-[var(--error)] hover:bg-[var(--error-soft)]'
                              : 'text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
                          }`}
                          title={admin.status === 'active' ? 'Deactivate' : 'Activate'}
                          aria-label={`Toggle status for ${admin.name}`}
                        >
                          {admin.status === 'active' ? (
                            <XCircle className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Assignment History */}
        <section data-guide-id="local-admins-history" className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 className="text-base font-bold text-navy-900">Assignment History</h2>
          <p className="text-xs text-ink-500">Audit trail of company admin assignments</p>
          <ul className="mt-4 space-y-3 text-xs">
            {assignmentHistory.map((item) => (
              <li key={item.id} className="rounded-xl border border-line bg-[var(--background)] p-3">
                <p className="font-semibold text-navy-900">
                  {item.userName} · <span className="capitalize text-[var(--text-primary)]">{item.action}</span>
                </p>
                <p className="mt-0.5 text-ink-600">Company: {item.companyName}</p>
                <p className="mt-1 text-xs text-ink-500">
                  By {item.actorName} · {new Date(item.timestamp).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Modal */}
      {modalMode ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--action-primary-hover)]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-modal">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">
                {modalMode === 'create'
                  ? 'Invite Local Admin'
                  : modalMode === 'edit'
                    ? 'Edit Local Admin'
                    : 'Reassign Local Admin'}
              </h2>
              <button type="button" onClick={() => setModalMode(null)} aria-label="Close">
                <X className="h-5 w-5 text-ink-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {modalMode !== 'reassign' ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-900">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-900">Work Email *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </>
              ) : null}

              {modalMode !== 'edit' ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Assigned Company *</label>
                  <select
                    required
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="">Select company…</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--text-primary)]"
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
