import { useMemo, useState } from 'react';
import {
  Archive,
  Boxes,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useSession } from '../../hooks/useSession';
import {
  createCentralSpace,
  listCentralSpaces,
  setCentralSpaceStatus,
  updateCentralSpace,
} from '../../services/platformService';

const STATUS_STYLE = {
  available: 'bg-[var(--surface-secondary)] text-[var(--text-primary)]',
  allocated: 'bg-[var(--success-soft)] text-[var(--text-primary)]',
  maintenance: 'bg-[var(--brand-accent-soft)] text-[var(--brand-accent-dark)]',
  unavailable: 'bg-[var(--error-soft)] text-[var(--error)]',
  archived: 'bg-mist-100 text-ink-500',
};

export function SpaceInventoryPage() {
  const { session } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('Meeting Room');
  const [building, setBuilding] = useState('');
  const [floor, setFloor] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('8');
  const [facilities, setFacilities] = useState('');
  const [description, setDescription] = useState('');

  const spaces = useMemo(() => {
    void refreshKey;
    return listCentralSpaces(session);
  }, [session, refreshKey]);

  const spaceTypes = useMemo(() => [...new Set(spaces.map((s) => s.type))], [spaces]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return spaces.filter((sp) => {
      if (statusFilter !== 'all' && sp.status !== statusFilter) return false;
      if (typeFilter !== 'all' && sp.type !== typeFilter) return false;
      if (!q) return true;
      return (
        sp.name.toLowerCase().includes(q) ||
        sp.building.toLowerCase().includes(q) ||
        sp.type.toLowerCase().includes(q) ||
        (sp.allocatedCompanyName || '').toLowerCase().includes(q)
      );
    });
  }, [spaces, search, statusFilter, typeFilter]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setType('Meeting Room');
    setBuilding('');
    setFloor('');
    setLocation('');
    setCapacity('8');
    setFacilities('');
    setDescription('');
    setFormOpen(true);
  };

  const openEdit = (sp) => {
    setEditing(sp);
    setName(sp.name);
    setType(sp.type);
    setBuilding(sp.building);
    setFloor(sp.floor);
    setLocation(sp.location);
    setCapacity(String(sp.capacity));
    setFacilities((sp.facilities || []).join(', '));
    setDescription(sp.description || '');
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      const payload = {
        name,
        type,
        building,
        floor,
        location,
        capacity: Number(capacity),
        facilities,
        description,
      };
      if (editing) {
        updateCentralSpace(session, editing.id, payload);
        setFeedback({ type: 'success', message: `Updated ${name} in central inventory.` });
      } else {
        createCentralSpace(session, payload);
        setFeedback({ type: 'success', message: `Added ${name} to central inventory.` });
      }
      setRefreshKey((k) => k + 1);
      setFormOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const changeStatus = (sp, nextStatus) => {
    try {
      setCentralSpaceStatus(session, sp.id, nextStatus);
      setFeedback({ type: 'success', message: `${sp.name} marked as ${nextStatus}.` });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div data-guide-id="inventory-overview" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
            Central Space Inventory
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Platform Space Catalog
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Manage all platform-owned spaces centrally before allocating them to registered companies.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-[var(--text-primary)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Central Space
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

      <div data-guide-id="inventory-filters" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by space name, building, type, or company…"
            aria-label="Search central spaces"
            className="w-full rounded-xl border border-line bg-[var(--background)] py-2 pl-9 pr-3 text-sm text-navy-900 focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="allocated">Allocated</option>
            <option value="maintenance">Maintenance</option>
            <option value="unavailable">Unavailable</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by space type"
            className="rounded-xl border border-line bg-[var(--background)] px-3 py-2 text-xs font-semibold text-navy-900"
          >
            <option value="all">All Types</option>
            {spaceTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div data-guide-id="inventory-grid" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((sp) => (
          <article key={sp.id} className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                    {sp.type}
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-navy-900">{sp.name}</h2>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                    STATUS_STYLE[sp.status] || STATUS_STYLE.unavailable
                  }`}
                >
                  {sp.status}
                </span>
              </div>

              <p className="mt-2 text-xs text-ink-500">
                {sp.building} · {sp.floor} · {sp.location} · Capacity: <strong className="text-navy-900">{sp.capacity}</strong>
              </p>

              {sp.description ? (
                <p className="mt-2 text-xs leading-relaxed text-ink-600">{sp.description}</p>
              ) : null}

              {sp.facilities?.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {sp.facilities.map((fac) => (
                    <span key={fac} className="rounded-md bg-[var(--background)] px-2 py-0.5 text-xs font-medium text-ink-600">
                      {fac}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
              <span className="font-medium text-ink-500">
                {sp.allocatedCompanyName ? `Allocated: ${sp.allocatedCompanyName}` : 'Unallocated'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(sp)}
                  className="rounded-lg border border-line p-1.5 text-ink-600 hover:bg-mist-50"
                  title="Edit space"
                  aria-label={`Edit ${sp.name}`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                {sp.status !== 'allocated' && (
                  <>
                    {sp.status !== 'available' && (
                      <button
                        type="button"
                        onClick={() => changeStatus(sp, 'available')}
                        className="rounded-lg border border-line p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                        title="Mark available"
                        aria-label={`Mark ${sp.name} available`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {sp.status !== 'maintenance' && (
                      <button
                        type="button"
                        onClick={() => changeStatus(sp, 'maintenance')}
                        className="rounded-lg border border-line p-1.5 text-[var(--brand-accent-dark)] hover:bg-[var(--brand-accent-soft)]"
                        title="Mark maintenance"
                        aria-label={`Mark ${sp.name} under maintenance`}
                      >
                        <Wrench className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {sp.status !== 'unavailable' && (
                      <button
                        type="button"
                        onClick={() => changeStatus(sp, 'unavailable')}
                        className="rounded-lg border border-line p-1.5 text-[var(--error)] hover:bg-[var(--error-soft)]"
                        title="Mark unavailable"
                        aria-label={`Mark ${sp.name} unavailable`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {sp.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => changeStatus(sp, 'archived')}
                        className="rounded-lg border border-line p-1.5 text-ink-500 hover:bg-mist-100"
                        title="Archive space"
                        aria-label={`Archive ${sp.name}`}
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {formOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--action-primary-hover)]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-6 shadow-modal">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">
                {editing ? `Edit ${editing.name}` : 'Add Space to Central Inventory'}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-ink-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Space Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Space Type *</label>
                  <input
                    type="text"
                    required
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                    placeholder="Meeting Room, Focus Pod…"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Building *</label>
                  <input
                    type="text"
                    required
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Floor *</label>
                  <input
                    type="text"
                    required
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-900">Capacity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">Location / Wing</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">Facilities (comma-separated)</label>
                <input
                  type="text"
                  value={facilities}
                  onChange={(e) => setFacilities(e.target.value)}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  placeholder="4K Display, Whiteboard, Video Bar"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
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
                  {editing ? 'Save Changes' : 'Add Space'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
