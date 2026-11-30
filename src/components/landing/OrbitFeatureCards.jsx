import { useEffect, useRef, useState } from 'react';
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
const STEP_ANGLE = (Math.PI * 2) / COUNT;
const ORBIT_SPEED = 0.24;

export function OrbitFeatureCards() {
  const reduceMotion = useReducedMotion();
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const angleRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const lastTimeRef = useRef(null);

  // Continuous smooth orbital animation via requestAnimationFrame
  useEffect(() => {
    if (reduceMotion) return undefined;

    let rafId;
    const tick = (now) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      if (!isPaused) {
        angleRef.current += ORBIT_SPEED * dt;
      }

      if (Math.abs(targetOffsetRef.current) > 0.001) {
        const step = targetOffsetRef.current * Math.min(1, dt * 8);
        angleRef.current += step;
        targetOffsetRef.current -= step;
      }

      setOrbitAngle(angleRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastTimeRef.current = null;
    };
  }, [isPaused, reduceMotion]);

  const normalizedAngle = ((orbitAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const activeIndex = Math.round((Math.PI * 2 - normalizedAngle) / STEP_ANGLE) % COUNT;

  const selectCard = (targetIndex) => {
    const desiredAngle = -targetIndex * STEP_ANGLE;
    let delta = (desiredAngle - (angleRef.current + targetOffsetRef.current)) % (Math.PI * 2);
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    targetOffsetRef.current += delta;
    if (reduceMotion) {
      angleRef.current = desiredAngle;
      targetOffsetRef.current = 0;
      setOrbitAngle(desiredAngle);
    }
  };

  const selectPrev = () => selectCard((activeIndex - 1 + COUNT) % COUNT);
  const selectNext = () => selectCard((activeIndex + 1) % COUNT);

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
      className="relative overflow-hidden pt-16 pb-16 sm:pt-20 sm:pb-24"
      style={{
        /* 60% warm architectural plaster/off-white -> soft sage-stone at bottom to meet footer waves seamlessly */
        background: 'linear-gradient(180deg, #EDE8DF 0%, #F7F8F4 42%, #E8EEE4 100%)',
        color: 'var(--sf-ink)',
      }}
    >
      {/* Subtle warm architectural glow behind the orbit */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(183, 169, 143, 0.22) 0%, rgba(232, 238, 228, 0.45) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center">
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

        {/* Desktop / Tablet Continuous Orbital Card Stage */}
        <div
          className="mt-8 hidden md:block"
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div className="relative mx-auto h-[390px] max-w-5xl" style={{ perspective: 1400 }}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-[999px] border border-dashed"
              style={{ borderColor: 'rgba(183, 169, 143, 0.55)' }}
            />

            {CAPABILITIES.map((item, index) => {
              const Icon = item.icon;
              const theta = orbitAngle + index * STEP_ANGLE;
              const x = Math.sin(theta) * 340;
              const y = Math.cos(theta) * 58;
              const depth = (Math.cos(theta) + 1) / 2;
              const scale = 0.72 + depth * 0.3;
              const opacity = 0.4 + depth * 0.6;
              const zIndex = Math.round(10 + depth * 20);
              const isFront = depth > 0.85;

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
                    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`,
                    opacity: opacity.toFixed(3),
                    willChange: 'transform, opacity',
                    background: isFront
                      ? 'linear-gradient(155deg, rgba(255,255,255,0.98) 0%, rgba(247,248,244,0.96) 100%)'
                      : 'rgba(255, 255, 255, 0.82)',
                    borderColor: isFront
                      ? 'rgba(32, 61, 48, 0.28)'
                      : 'rgba(213, 221, 208, 0.9)',
                    boxShadow: isFront
                      ? '0 24px 52px -14px rgba(22, 43, 34, 0.18), 0 4px 16px -4px rgba(22, 43, 34, 0.08)'
                      : '0 12px 28px -10px rgba(22, 43, 34, 0.08)',
                  }}
                  className="absolute flex flex-col justify-between rounded-3xl border p-7 text-left backdrop-blur-md transition-[box-shadow,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4"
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
        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:hidden">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border p-6"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderColor: 'var(--sf-sage-line)',
                  boxShadow: '0 12px 28px -10px rgba(22, 43, 34, 0.1)',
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
