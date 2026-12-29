import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Edit2, Plus, Search, Shield, Users, X } from 'lucide-react';
import { mockRepository } from '../data/mockRepository';
import { useSession } from '../hooks/useSession';

function StatusDot({ active }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold ${active ? 'bg-[var(--success-soft)] text-[var(--text-primary)]' : 'bg-[var(--background)] text-[var(--text-muted)]'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[var(--text-primary)]' : 'bg-[var(--text-muted)]'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function AddMemberModal({ departments, roles, onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', email: '', departmentId: '', role: 'Employee' });
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required.'); return; }
    onAdd(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md rounded-2xl border border-[var(--border)] bg-white shadow-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Add Member</h2>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--background)]">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4 px-5 py-5">
          {error && <p className="rounded-lg bg-[var(--error-soft)] px-3 py-2 text-sm text-[var(--error)]">{error}</p>}
          {[
            { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Jane Smith' },
            { label: 'Email Address', key: 'email', type: 'email', placeholder: 'jane@company.com' },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-primary)]">{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="h-10 w-full rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)] focus:ring-2 focus:ring-[var(--text-primary)]/10"
              />
            </div>
          ))}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-primary)]">Department</label>
            <select
              value={form.departmentId}
              onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))}
              className="h-10 w-full rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)]"
            >
              <option value="">Select department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-primary)]">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="h-10 w-full rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)]"
            >
              {['Employee', 'Team Lead', 'Manager', 'HOD', 'Company Admin'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-[var(--border)] py-2.5 text-sm font-semibold text-[var(--text-muted)] hover:bg-[var(--background)]">
              Cancel
            </button>
            <button type="submit" className="flex-1 rounded-lg bg-[var(--text-primary)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--action-primary-hover)]">
              Add Member
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function UsersPage() {
  const { session } = useSession();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [localUsers, setLocalUsers] = useState(null);

  const baseUsers = useMemo(() => mockRepository.listUsers(session.companyId), [session.companyId]);
  const departments = useMemo(() => mockRepository.listDepartments(session.companyId), [session.companyId]);

  const displayUsers = useMemo(() => {
    const users = localUsers ?? baseUsers;
    return users.filter((u) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    });
  }, [localUsers, baseUsers, search]);

  const deptMap = useMemo(() => Object.fromEntries(departments.map((d) => [d.id, d.name])), [departments]);

  const handleAdd = (form) => {
    const newUser = {
      id: `local-${Date.now()}`,
      name: form.name,
      email: form.email,
      active: true,
      departmentId: form.departmentId,
      role: form.role,
    };
    setLocalUsers((prev) => [newUser, ...(prev ?? baseUsers)]);
  };

  const handleDeactivate = (userId) => {
    setLocalUsers((prev) => (prev ?? baseUsers).map((u) => u.id === userId ? { ...u, active: !u.active } : u));
  };

  function getInitials(name = '') {
    return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  return (
    <div className="pb-10">
      {/* Header */}
      <div data-guide-id="users-overview" className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Members</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{displayUsers.length} member{displayUsers.length !== 1 ? 's' : ''} in {session.company?.name}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--action-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Member
        </button>
      </div>

      {/* Search */}
      <div data-guide-id="users-search" className="mb-4 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-white px-4 py-3 shadow-soft">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)] focus:bg-white"
          />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Users className="h-4 w-4" aria-hidden="true" />
          {displayUsers.filter((u) => u.active !== false).length} active
        </div>
      </div>

      {/* Table */}
      <div data-guide-id="users-list" className="overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[var(--border)] text-sm">
            <thead className="bg-[var(--background)]">
              <tr>
                {['Member', 'Email', 'Department', 'Role', 'Status', 'Actions'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {displayUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[var(--text-muted)]">No members found.</td>
                </tr>
              )}
              {displayUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--background)]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--text-primary)] text-xs font-bold text-white">
                        {getInitials(u.name)}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{u.email}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{deptMap[u.departmentId] || u.departmentId || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--success-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                      <Shield className="h-3 w-3" aria-hidden="true" />
                      {u.role || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusDot active={u.active !== false} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button className="rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--background)]">
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeactivate(u.id)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${u.active !== false ? 'border-[var(--border)] text-[var(--error)] hover:bg-[var(--error-soft)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--success-soft)]'}`}
                      >
                        {u.active !== false ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add member modal */}
      <AnimatePresence>
        {showAdd && (
          <AddMemberModal
            departments={departments}
            onClose={() => setShowAdd(false)}
            onAdd={handleAdd}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
