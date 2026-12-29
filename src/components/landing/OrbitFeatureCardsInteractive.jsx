import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Building2, CalendarCheck2, CheckCircle2, Clock3, UsersRound } from 'lucide-react';

const WORKSPACE_CARDS = [
  {
    id: 'meeting-rooms',
    tag: 'Meeting Rooms',
    title: 'Boardrooms & Project Suites',
    description: 'Reserve executive rooms with live capacity checks, AV equipment details, and buffer-time protection.',
    meta: '4–18 seats · Instant or gated',
    icon: Building2,
  },
  {
    id: 'shared-desks',
    tag: 'Shared Desks',
    title: 'Focused & Collaborative Zones',
    description: 'Book quiet individual desks or team pods by floor and neighborhood without double-booking conflicts.',
    meta: 'Daily & half-day slots',
    icon: UsersRound,
  },
  {
    id: 'approvals',
    tag: 'Booking Approvals',
    title: 'Role-Scoped Governance',
    description: 'Route restricted spaces through Team Leads, Managers, or HODs with clear audit trails and status updates.',
    meta: 'Multi-tenant policies',
    icon: CheckCircle2,
  },
  {
    id: 'availability',
    tag: 'Workspace Availability',
    title: 'Real-Time Schedule Clarity',
    description: 'See confirmed, pending, and open windows across your organization before submitting a request.',
    meta: 'Week & month views',
    icon: CalendarCheck2,
  },
];

function OrbitCard({ card, index, total, scrollYProgress, activeIndex, reduceMotion }) {
  const Icon = card.icon;
  const centerProgress = index / (total - 1);
  const delta = useTransform(scrollYProgress, (v) => v - centerProgress);

  const x = useTransform(delta, [-1, -0.5, -0.25, 0, 0.25, 0.5, 1], [-300, -185, -95, 0, 95, 185, 300]);
  const y = useTransform(delta, [-1, -0.5, 0, 0.5, 1], [72, 28, 0, 28, 72]);
  const rotate = useTransform(delta, [-1, -0.5, 0, 0.5, 1], [-11, -5.5, 0, 5.5, 11]);
  const scale = useTransform(delta, [-1, -0.5, 0, 0.5, 1], [0.82, 0.91, 1.04, 0.91, 0.82]);
  const opacity = useTransform(delta, [-1, -0.5, 0, 0.5, 1], [0.35, 0.72, 1, 0.72, 0.35]);

  const isFocused = activeIndex === index;

  return (
    <motion.article
      style={
        reduceMotion
          ? undefined
          : {
              x,
              y,
              rotate,
              scale,
              opacity,
              zIndex: isFocused ? 30 : 20 - Math.abs(activeIndex - index),
            }
      }
      className={`absolute left-1/2 top-1/2 flex w-[min(86vw,356px)] -translate-x-1/2 -translate-y-1/2 flex-col justify-between rounded-[20px] border p-7 transition-colors duration-200 ${
        isFocused
          ? 'border-[var(--brand-primary)]/45 bg-[var(--surface)] shadow-lift'
          : 'border-[var(--border)] bg-[var(--brand-pale)]/95 shadow-card'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
              isFocused
                ? 'bg-[var(--brand-soft)] text-[var(--brand-deep)]'
                : 'bg-[var(--surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {card.tag}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold tracking-[0.1em] ${
              isFocused
                ? 'bg-[var(--vibrant-accent-soft)] text-[var(--vibrant-accent-deep)]'
                : 'text-[var(--champagne)]'
            }`}
          >
            0{index + 1}
          </span>
        </div>
        <h3 className="mt-5 text-[22px] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
          {card.title}
        </h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {card.description}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4 text-xs font-semibold text-[var(--brand-primary)]">
        <span className="inline-flex items-center gap-2">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{card.meta}</span>
        </span>
        {isFocused ? (
          <span className="h-2 w-2 rounded-full bg-[var(--vibrant-accent)]" aria-hidden="true" />
        ) : null}
      </div>
    </motion.article>
  );
}

export function OrbitFeatureCardsInteractive() {
  const runwayRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(
      WORKSPACE_CARDS.length - 1,
      Math.max(0, Math.round(latest * (WORKSPACE_CARDS.length - 1))),
    );
    setActiveIndex(idx);
  });

  return (
    <section
      id="capabilities"
      ref={runwayRef}
      aria-labelledby="capabilities-title"
      className="relative border-t border-[var(--border)] bg-[var(--surface)] px-4 py-16 sm:px-8 md:min-h-[175vh] md:py-0"
    >
      <div className="mx-auto max-w-6xl md:sticky md:top-20 md:flex md:min-h-[calc(100vh-5rem)] md:flex-col md:justify-center md:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--vibrant-accent)]" aria-hidden="true" />
            Built for architectural clarity
          </p>
          <h2
            id="capabilities-title"
            className="mt-3 font-editorial text-[clamp(2.25rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]"
          >
            Every room, desk, and approval in orbit.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            Scroll through the SpaceFlow system to see how reservations, shared desks, and team governance stay aligned.
          </p>
        </div>

        {/* Desktop scroll-driven orbital showcase */}
        <div className="relative mt-10 hidden min-h-[410px] items-center justify-center md:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[340px] w-[660px] rounded-full border border-[var(--border)]/80 bg-[var(--brand-pale)]/40"
          />
          {WORKSPACE_CARDS.map((card, index) => (
            <OrbitCard
              key={card.id}
              card={card}
              index={index}
              total={WORKSPACE_CARDS.length}
              scrollYProgress={scrollYProgress}
              activeIndex={activeIndex}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>

        {/* Progress indicator for desktop */}
        <div className="mt-6 hidden items-center justify-center gap-2.5 md:flex" aria-hidden="true">
          {WORKSPACE_CARDS.map((card, index) => (
            <span
              key={card.id}
              className={`h-2 rounded-full transition-all duration-200 ${
                activeIndex === index
                  ? 'w-9 bg-[var(--vibrant-accent)]'
                  : 'w-2 bg-[var(--border-strong)]'
              }`}
            />
          ))}
        </div>

        {/* Mobile stacked cards */}
        <div className="mt-10 grid gap-4 md:hidden">
          {WORKSPACE_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-soft"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-deep)]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {card.tag}
                  </span>
                  <span className="rounded-full bg-[var(--vibrant-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--vibrant-accent-deep)]">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{card.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
