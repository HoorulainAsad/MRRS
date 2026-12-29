import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Layers, MapPin, Plus, Search, Users, Wrench, X } from 'lucide-react';
import { mockRepository } from '../data/mockRepository';
import { useSession } from '../hooks/useSession';

function AvailBadge({ status }) {
  const map = {
    available:   { label: 'Available',   bg: 'var(--success-soft)', text: 'var(--text-primary)' },
    occupied:    { label: 'Occupied',    bg: 'var(--error-soft)', text: 'var(--error)' },
    maintenance: { label: 'Maintenance', bg: 'var(--brand-accent-soft)', text: 'var(--brand-accent-dark)' },
    unavailable: { label: 'Unavailable', bg: 'var(--background)', text: 'var(--text-muted)' },
  };
  const cfg = map[status] || { label: status, bg: 'var(--background)', text: 'var(--text-muted)' };
  return (
    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold" style={{ background: cfg.bg, color: cfg.text }}>
      {cfg.label}
    </span>
  );
}

function AddRoomModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', location: '', capacity: '', facilities: '', category: 'meeting_room' });
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Room name is required.'); return; }
    onAdd({
      ...form,
      capacity: form.capacity ? Number(form.capacity) : undefined,
      facilities: form.facilities ? form.facilities.split(',').map((s) => s.trim()).filter(Boolean) : [],
    });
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
          <h2 className="text-base font-bold text-[var(--text-primary)]">Add Room</h2>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--background)]">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4 px-5 py-5">
          {error && <p className="rounded-lg bg-[var(--error-soft)] px-3 py-2 text-sm text-[var(--error)]">{error}</p>}
          {[
            { label: 'Room Name', key: 'name', placeholder: 'The Boardroom' },
            { label: 'Location / Floor', key: 'location', placeholder: 'Floor 2, North Wing' },
            { label: 'Capacity', key: 'capacity', placeholder: '10', type: 'number' },
            { label: 'Facilities (comma-separated)', key: 'facilities', placeholder: 'Projector, Whiteboard, Video call' },
          ].map(({ label, key, placeholder, type = 'text' }) => (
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
            <label className="mb-1 block text-xs font-semibold text-[var(--text-primary)]">Type</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="h-10 w-full rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)]"
            >
              <option value="meeting_room">Meeting Room</option>
              <option value="conference_room">Conference Room</option>
              <option value="hot_desk">Hot Desk</option>
              <option value="lab">Lab</option>
              <option value="event_space">Event Space</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-[var(--border)] py-2.5 text-sm font-semibold text-[var(--text-muted)] hover:bg-[var(--background)]">Cancel</button>
            <button type="submit" className="flex-1 rounded-lg bg-[var(--text-primary)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--action-primary-hover)]">Add Room</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function ResourcesPage() {
  const { session } = useSession();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [localExtras, setLocalExtras] = useState([]);

  const baseResources = useMemo(
    () => mockRepository.listResources(session.companyId).filter((r) => r.kind === 'reusable'),
    [session.companyId],
  );

  const allResources = useMemo(() => [...localExtras, ...baseResources], [localExtras, baseResources]);

  const categories = useMemo(() => ['all', ...new Set(allResources.map((r) => r.category).filter(Boolean))], [allResources]);

  const displayed = useMemo(() => allResources.filter((r) => {
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.name?.toLowerCase().includes(q) || r.location?.toLowerCase().includes(q);
    }
    return true;
  }), [allResources, categoryFilter, search]);

  const handleAdd = (form) => {
    setLocalExtras((prev) => [{
      id: `local-${Date.now()}`,
      kind: 'reusable',
      status: 'available',
      ...form,
    }, ...prev]);
  };

  const toggleStatus = (id) => {
    setLocalExtras((prev) => prev.map((r) => r.id === id
      ? { ...r, status: r.status === 'available' ? 'unavailable' : 'available' }
      : r,
    ));
    // For base resources, mutate in mock repo
    try {
      const res = baseResources.find((r) => r.id === id);
      if (res) {
        mockRepository.updateResource?.(session.companyId, id, {
          status: res.status === 'available' ? 'unavailable' : 'available',
        });
      }
    } catch { /* noop */ }
  };

  function categoryLabel(cat) {
    if (!cat) return '—';
    return cat.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  return (
    <div className="pb-10">
      {/* Header */}
      <div data-guide-id="resources-overview" className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Spaces & Rooms</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{displayed.length} space{displayed.length !== 1 ? 's' : ''} found</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--action-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Room
        </button>
      </div>

      {/* Filters */}
      <div data-guide-id="resources-filters" className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-white px-4 py-3 shadow-soft">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rooms…"
            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)] focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                categoryFilter === cat
                  ? 'bg-[var(--text-primary)] text-white'
                  : 'border border-[var(--border)] bg-white text-[var(--text-muted)] hover:bg-[var(--background)]'
              }`}
            >
              {cat === 'all' ? 'All Types' : categoryLabel(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of room cards */}
      <div data-guide-id="resources-grid" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {displayed.length === 0 && (
          <div className="col-span-full rounded-xl border border-[var(--border)] bg-white px-4 py-10 text-center shadow-soft">
            <Building2 className="mx-auto h-8 w-8 text-[var(--border-strong)]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--text-muted)]">No rooms match your filters.</p>
          </div>
        )}
        {displayed.map((room) => (
          <article key={room.id} className="overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-soft transition-shadow hover:shadow-card">
            {/* Image placeholder */}
            <div className="relative h-36 bg-[var(--surface-secondary)]">
              {room.image ? (
                <img src={room.image} alt={room.imageAlt || room.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Building2 className="h-10 w-10 text-[var(--text-muted)]/60" aria-hidden="true" />
                </div>
              )}
              <div className="absolute right-2 top-2">
                <AvailBadge status={room.status} />
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[var(--text-primary)]">{room.name}</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{categoryLabel(room.category)}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
                {room.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {room.location}
                  </span>
                )}
                {room.capacity && (
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {room.capacity} seats
                  </span>
                )}
              </div>

              {/* Facilities */}
              {Array.isArray(room.facilities) && room.facilities.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {room.facilities.slice(0, 4).map((f) => (
                    <span key={f} className="rounded-md bg-[var(--background)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                      {f}
                    </span>
                  ))}
                  {room.facilities.length > 4 && (
                    <span className="rounded-md bg-[var(--background)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                      +{room.facilities.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="mt-4 flex gap-2">
                <button className="flex-1 rounded-lg border border-[var(--border)] py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--background)]">
                  Edit
                </button>
                <button
                  onClick={() => toggleStatus(room.id)}
                  className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
                    room.status === 'available'
                      ? 'border-[var(--border)] text-[var(--error)] hover:bg-[var(--error-soft)]'
                      : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--success-soft)]'
                  }`}
                >
                  {room.status === 'available' ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Add room modal */}
      <AnimatePresence>
        {showAdd && <AddRoomModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />}
      </AnimatePresence>
    </div>
  );
}
