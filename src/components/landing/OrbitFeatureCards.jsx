import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const CAPABILITIES = [
  {
    id: 'availability',
    eyebrow: 'Availability',
    title: 'Find the right space',
    description: 'Check room and desk availability before choosing a time.',
    preview: 'availability',
  },
  {
    id: 'booking',
    eyebrow: 'Room booking',
    title: 'Book with confidence',
    description: "Match capacity, location, and timing to your team's needs.",
    preview: 'booking',
  },
  {
    id: 'approvals',
    eyebrow: 'Approvals',
    title: 'Keep approvals moving',
    description: 'Route requests to the right people and track each decision.',
    preview: 'approvals',
  },
  {
    id: 'scheduling',
    eyebrow: 'Team schedule',
    title: 'Stay in sync',
    description: 'See reservations and shared-space schedules in one clear view.',
    preview: 'schedule',
  },
  {
    id: 'utilization',
    eyebrow: 'Workspace insights',
    title: 'Make better use of space',
    description: 'Use utilization insights to spot demand and plan capacity.',
    preview: 'utilization',
  },
];

const COUNT = CAPABILITIES.length;
const STEP_ANGLE = (Math.PI * 2) / COUNT;
const ORBIT_SPEED = 0.24;

function CardPreview({ type }) {
  if (type === 'availability') {
    return (
      <div className="mt-4 rounded-2xl bg-white/55 p-3" aria-hidden="true">
        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#203d30]/55">Open time slots</p>
        <div className="mt-2 flex gap-1.5">
          {['9:30', '11:00', '1:30'].map((time, index) => (
            <span
              key={time}
              className={`rounded-lg px-2 py-1.5 text-[10px] font-bold ${index === 1 ? 'bg-[#203d30] text-white' : 'bg-white/75 text-[#203d30]'}`}
            >
              {time}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'booking') {
    return (
      <div className="mt-4 rounded-2xl bg-white/60 p-3" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#203d30]/55">Meeting room</span>
          <span className="rounded-full bg-white/80 px-2 py-1 text-[9px] font-bold text-[#203d30]">6 seats</span>
        </div>
        <p className="mt-2 text-xs font-bold text-[#203d30]">Focus room · Room 02</p>
        <p className="mt-1 text-[10px] font-medium text-[#203d30]/65">Today · 10:30–11:30</p>
      </div>
    );
  }

  if (type === 'approvals') {
    return (
      <div className="mt-4 rounded-2xl bg-white/60 p-3" aria-hidden="true">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#203d30]/55">Review queue</span>
          <span className="text-sm font-extrabold text-[#203d30]">02</span>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-[#203d30]/10 pt-2">
          <span className="text-[10px] font-semibold text-[#203d30]">Team planning</span>
          <span className="rounded-full bg-[#f4e9d8] px-2 py-1 text-[9px] font-bold text-[#725729]">Pending</span>
        </div>
      </div>
    );
  }

  if (type === 'schedule') {
    return (
      <div className="mt-4 space-y-1.5" aria-hidden="true">
        <div className="flex items-center gap-2 rounded-xl bg-white/60 px-3 py-2">
          <span className="text-[9px] font-bold text-[#203d30]/55">09:00</span>
          <span className="h-4 w-0.5 rounded-full bg-[#2e6b45]" />
          <span className="text-[10px] font-bold text-[#203d30]">Weekly team sync</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white/45 px-3 py-2">
          <span className="text-[9px] font-bold text-[#203d30]/55">11:30</span>
          <span className="h-4 w-0.5 rounded-full bg-[#587b9b]" />
          <span className="text-[10px] font-bold text-[#203d30]">Project review</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-2xl bg-white/55 px-3 pb-2 pt-3" aria-hidden="true">
      <div className="flex h-10 items-end justify-between gap-2">
        {[42, 68, 52, 88, 62].map((height, index) => (
          <span
            key={height}
            className={`w-full rounded-t-md ${index === 3 ? 'bg-[#203d30]' : 'bg-[#6b8d73]/50'}`}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[8px] font-semibold text-[#203d30]/55">
        <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span>
      </div>
    </div>
  );
}

export function OrbitFeatureCards() {
  const reduceMotion = useReducedMotion();
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [pausedCardId, setPausedCardId] = useState(null);

  const angleRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const lastTimeRef = useRef(null);
  const isPaused = pausedCardId !== null;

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
  const orbitRadius = typeof window === 'undefined'
    ? 300
    : Math.min(340, Math.max(160, window.innerWidth * 0.27));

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
      aria-labelledby="capabilities-title"
      className="relative overflow-hidden pt-16 pb-16 sm:pt-20 sm:pb-24"
      style={{
        background: 'linear-gradient(180deg, #EDE8DF 0%, #F7F8F4 42%, #E8EEE4 100%)',
        color: 'var(--sf-ink)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(183, 169, 143, 0.22) 0%, rgba(232, 238, 228, 0.45) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="sf-eyebrow">A better way to work</span>
          <h2
            id="capabilities-title"
            className="mt-4 text-balance text-3xl font-bold tracking-[-0.035em] text-navy-900 sm:text-4xl lg:text-[42px]"
          >
            Everything in its right place.
          </h2>
          <p className="mt-4 text-sm leading-6 text-ink-500 sm:text-base sm:leading-7">
            SpaceFlow brings your workspace into focus, so the day can move with less friction.
          </p>
          <span className="mt-4 hidden items-center gap-2 text-xs font-semibold text-sage-700 md:inline-flex">
            Click a card to pause; move away to resume
          </span>
        </div>

        <div
          className="mt-8 hidden md:block"
          onKeyDown={handleKeyDown}
        >
          <div className="relative mx-auto h-[390px] max-w-5xl" style={{ perspective: 1400 }}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[min(780px,90%)] -translate-x-1/2 -translate-y-1/2 rounded-[999px] border border-dashed"
              style={{ borderColor: 'rgba(183, 169, 143, 0.55)' }}
            />

            {CAPABILITIES.map((item, index) => {
              const theta = orbitAngle + index * STEP_ANGLE;
              const x = Math.sin(theta) * orbitRadius;
              const y = Math.cos(theta) * 58;
              const depth = (Math.cos(theta) + 1) / 2;
              const scale = 0.72 + depth * 0.3;
              const opacity = 0.4 + depth * 0.6;
              const zIndex = Math.round(10 + depth * 20);
              const isFront = index === activeIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPausedCardId(item.id);
                    selectCard(index);
                  }}
                  onMouseLeave={() => setPausedCardId((current) => current === item.id ? null : current)}
                  onBlur={() => setPausedCardId((current) => current === item.id ? null : current)}
                  aria-pressed={isFront}
                  aria-label={`${item.title}: ${item.description}`}
                  style={{
                    zIndex,
                    left: '50%',
                    top: '50%',
                    width: 'min(340px, 34vw)',
                    height: 278,
                    transform: `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`,
                    opacity: opacity.toFixed(3),
                    willChange: 'transform, opacity',
                    background: '#ffffff',
                    borderColor: isFront
                      ? 'rgba(32, 61, 48, 0.34)'
                      : 'rgba(213, 221, 208, 0.9)',
                    boxShadow: isFront
                      ? '0 24px 52px -14px rgba(22, 43, 34, 0.18), 0 4px 16px -4px rgba(22, 43, 34, 0.08)'
                      : '0 12px 28px -10px rgba(22, 43, 34, 0.08)',
                  }}
                  className="absolute flex flex-col items-start rounded-3xl border p-6 text-left transition-[box-shadow,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 sm:p-7"
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#203d30]/65">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2e6b45]" />
                      {item.eyebrow}
                    </span>
                    <span className="text-[10px] font-bold tracking-[0.08em] text-[#203d30]/45">SPACEFLOW</span>
                  </div>
                  <CardPreview type={item.preview} />
                  <div className="mt-auto">
                    <h3 className="mt-4 text-xl font-bold tracking-[-0.03em] text-[#203d30]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#203d30]/75">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={selectPrev}
              aria-label="Previous capability card"
              className="grid h-10 w-10 place-items-center rounded-full border bg-white/85 transition-colors hover:bg-white"
              style={{ borderColor: 'var(--sf-sage-line)', color: 'var(--sf-forest)' }}
            >
              <span className="h-2.5 w-2.5 rotate-45 border-b-2 border-l-2 border-current" aria-hidden="true" />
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
              <span className="h-2.5 w-2.5 -rotate-45 border-r-2 border-t-2 border-current" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:hidden">
          {CAPABILITIES.map((item) => {
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border p-6"
                style={{
                  background: '#ffffff',
                  borderColor: 'rgba(213, 221, 208, 0.9)',
                  boxShadow: '0 12px 28px -10px rgba(22, 43, 34, 0.1)',
                }}
              >
                <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#203d30]/65">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2e6b45]" />
                  {item.eyebrow}
                </span>
                <CardPreview type={item.preview} />
                <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-[#203d30]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#203d30]/75">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
