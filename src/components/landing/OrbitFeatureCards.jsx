import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Building2, CalendarDays, ChevronLeft, ChevronRight, ClipboardCheck, MapPin } from 'lucide-react';

const CAPABILITIES = [
  {
    id: 'org-resources',
    eyebrow: '01 · Resource Catalog',
    title: 'Organization-Owned Spaces',
    description:
      'Local administrators configure and maintain their own meeting rooms, shared desks, and bookable assets within their organization.',
    detail: 'Structured by floor, capacity, and resource type.',
    icon: Building2,
  },
  {
    id: 'role-approvals',
    eyebrow: '02 · Governance',
    title: 'Role-Scoped Approvals',
    description:
      'Route reservation requests through authorized department heads, managers, and local administrators with clear audit visibility.',
    detail: 'Supports instant booking or multi-step review.',
    icon: ClipboardCheck,
  },
  {
    id: 'live-availability',
    eyebrow: '03 · Scheduling',
    title: 'Conflict-Free Availability',
    description:
      'Check live room calendars, seat capacities, and time windows before submitting a reservation across your organization.',
    detail: 'Prevents overlapping bookings automatically.',
    icon: CalendarDays,
  },
  {
    id: 'arrival-checkin',
    eyebrow: '04 · Occupancy',
    title: 'Arrival & Check-In Tracking',
    description:
      'Confirm room arrival when a session begins so local teams keep workspace occupancy and schedules accurate throughout the day.',
    detail: 'Built-in check-in status for active reservations.',
    icon: MapPin,
  },
];

const COUNT = CAPABILITIES.length;

function getRelativeOffset(index, activeIndex) {
  let diff = index - activeIndex;
  if (diff > COUNT / 2) diff -= COUNT;
  if (diff < -COUNT / 2) diff += COUNT;
  return diff;
}

export function OrbitFeatureCards() {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const selectCard = (targetIndex) => {
    setActiveIndex(((targetIndex % COUNT) + COUNT) % COUNT);
  };

  const selectPrev = () => selectCard(activeIndex - 1);
  const selectNext = () => selectCard(activeIndex + 1);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % COUNT);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectNext();
    }
  };

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative overflow-hidden py-20 sm:py-28"
      style={{
        background: 'linear-gradient(180deg, var(--sf-canvas) 0%, var(--sf-sage-soft) 52%, var(--sf-plaster) 100%)',
        color: 'var(--sf-ink)',
      }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em]"
            style={{
              background: 'rgba(255, 255, 255, 0.72)',
              borderColor: 'var(--sf-sage-line)',
              color: 'var(--sf-forest)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--sf-forest)' }} />
            Built for Organizations
          </span>
          <h2
            id="capabilities-heading"
            className="mt-4 text-balance text-3xl font-bold tracking-[-0.035em] sm:text-4xl lg:text-[42px]"
            style={{ color: 'var(--sf-navy)' }}
          >
            One calm system for your rooms, desks, and approvals.
          </h2>
          <p className="mt-4 text-sm leading-6 sm:text-base sm:leading-7" style={{ color: 'var(--sf-ink-muted)' }}>
            SpaceFlow gives organizations and their authorized local administrators complete control over how their own
            meeting rooms and shared workspace assets are scheduled.
          </p>
        </div>

        {/* Desktop / Tablet Deliberate User-Controlled Card Stage */}
        <div
          className="mt-12 hidden md:block"
          onKeyDown={handleKeyDown}
        >
          <div className="relative mx-auto h-[380px] max-w-5xl" style={{ perspective: 1400 }}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-[999px] border border-dashed"
              style={{ borderColor: 'rgba(183, 169, 143, 0.48)' }}
            />

            {CAPABILITIES.map((item, index) => {
              const Icon = item.icon;
              const offset = getRelativeOffset(index, activeIndex);
              const isFront = offset === 0;

              let x = 0;
              let y = -6;
              let scale = 1.02;
              let opacity = 1;
              let zIndex = 30;

              if (offset === -1) {
                x = -330;
                y = 28;
                scale = 0.86;
                opacity = 0.68;
                zIndex = 20;
              } else if (offset === 1) {
                x = 330;
                y = 28;
                scale = 0.86;
                opacity = 0.68;
                zIndex = 20;
              } else if (Math.abs(offset) >= 2) {
                x = offset < 0 ? -140 : 140;
                y = 66;
                scale = 0.7;
                opacity = 0.22;
                zIndex = 10;
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectCard(index)}
                  aria-pressed={isFront}
                  aria-label={`${item.title}: ${item.description}`}
                  style={{
                    zIndex,
                    left: '50%',
                    top: '50%',
                    marginLeft: -175,
                    marginTop: -155,
                    width: 350,
                    height: 310,
                    transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
                    opacity,
                    transition: reduceMotion
                      ? 'none'
                      : 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.75s ease, box-shadow 0.35s ease, border-color 0.35s ease',
                    background: isFront
                      ? 'linear-gradient(155deg, rgba(255,255,255,0.98) 0%, rgba(247,248,244,0.95) 100%)'
                      : 'rgba(247, 248, 244, 0.88)',
                    borderColor: isFront
                      ? 'rgba(32, 61, 48, 0.28)'
                      : 'rgba(255, 255, 255, 0.85)',
                    boxShadow: isFront
                      ? '0 24px 52px -14px rgba(22, 43, 34, 0.20), 0 4px 16px -4px rgba(22, 43, 34, 0.08)'
                      : '0 12px 28px -10px rgba(22, 43, 34, 0.1)',
                  }}
                  className="orbit-feature-card absolute flex flex-col justify-between rounded-3xl border p-7 text-left backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-4"
                  data-motion-index={index}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="text-[11px] font-bold uppercase tracking-[0.16em]"
                        style={{ color: isFront ? 'var(--sf-forest)' : 'var(--sf-ink-muted)' }}
                      >
                        {item.eyebrow}
                      </span>
                      <span
                        className="grid h-10 w-10 place-items-center rounded-2xl transition-colors"
                        style={{
                          background: isFront ? 'var(--sf-forest)' : 'var(--sf-sage-soft)',
                          color: isFront ? 'var(--sf-surface)' : 'var(--sf-forest)',
                        }}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl font-bold tracking-[-0.02em]" style={{ color: 'var(--sf-navy)' }}>
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6" style={{ color: 'var(--sf-ink-muted)' }}>
                      {item.description}
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between border-t pt-4 text-xs font-semibold"
                    style={{ borderColor: 'rgba(32, 61, 48, 0.1)', color: 'var(--sf-forest)' }}
                  >
                    <span>{item.detail}</span>
                    {!isFront ? <span className="text-[11px] opacity-75">Select</span> : null}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explicit Card Controls */}
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={selectPrev}
              aria-label="Previous capability card"
              className="grid h-10 w-10 place-items-center rounded-full border bg-white/85 transition-colors hover:bg-white"
              style={{ borderColor: 'var(--sf-sage-line)', color: 'var(--sf-forest)' }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Capability cards">
              {CAPABILITIES.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={item.title}
                    onClick={() => selectCard(idx)}
                    className="h-2.5 rounded-full transition-all"
                    style={{
                      width: active ? 28 : 10,
                      background: active ? 'var(--sf-forest)' : 'rgba(32, 61, 48, 0.22)',
                    }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={selectNext}
              aria-label="Next capability card"
              className="grid h-10 w-10 place-items-center rounded-full border bg-white/85 transition-colors hover:bg-white"
              style={{ borderColor: 'var(--sf-sage-line)', color: 'var(--sf-forest)' }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile / Compact Card Stack */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:hidden">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border p-6"
                style={{
                  background: 'rgba(255, 255, 255, 0.88)',
                  borderColor: 'var(--sf-sage-line)',
                  boxShadow: '0 12px 28px -10px rgba(22, 43, 34, 0.12)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--sf-forest)' }}>
                      {item.eyebrow}
                    </span>
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl"
                      style={{ background: 'var(--sf-sage-soft)', color: 'var(--sf-forest)' }}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold tracking-[-0.02em]" style={{ color: 'var(--sf-navy)' }}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6" style={{ color: 'var(--sf-ink-muted)' }}>
                    {item.description}
                  </p>
                </div>
                <p className="mt-4 border-t pt-3 text-xs font-semibold" style={{ borderColor: 'rgba(32, 61, 48, 0.08)', color: 'var(--sf-forest)' }}>
                  {item.detail}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
