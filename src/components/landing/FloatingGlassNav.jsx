import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { SpaceFlowMark } from '../Logo';

const SECTION_LINKS = [
  { id: 'hero-arch', label: 'The Space' },
  { id: 'door-entrance', label: 'Entrance' },
  { id: 'story', label: 'Our Approach' },
  { id: 'capabilities', label: 'Spaces' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'faq', label: 'FAQs' },
];

export function FloatingGlassNav({ activeSection = 'hero-arch', onNavigateSection }) {
  const reduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (id) => {
    setMobileOpen(false);
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  const renderLinks = (mobile = false) => SECTION_LINKS.map((link) => {
    const active = activeSection === link.id;
    return (
      <button
        key={link.id}
        type="button"
        onClick={() => navigate(link.id)}
        aria-current={active ? 'location' : undefined}
        className={`relative inline-flex min-h-11 items-center justify-center rounded-[10px] px-3.5 text-[15px] font-medium transition-colors duration-150 ${
          mobile
            ? `w-full justify-start ${active ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]' : 'text-[var(--text-secondary)] hover:bg-[var(--brand-pale)] hover:text-[var(--text-primary)]'}`
            : `${active ? 'bg-[var(--brand-pale)] font-semibold text-[var(--brand-deep)]' : 'text-[var(--text-secondary)] hover:bg-[var(--brand-pale)]/60 hover:text-[var(--text-primary)]'}`
        }`}
      >
        {active && !mobile ? (
          <motion.span
            layoutId={reduceMotion ? undefined : 'landing-nav-active'}
            className="absolute inset-x-3.5 bottom-1 h-[2.5px] rounded-full bg-[var(--accent-yellow)]"
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            aria-hidden="true"
          />
        ) : null}
        {link.label}
      </button>
    );
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-[80] px-4 sm:px-6">
      <nav
        aria-label="Primary landing navigation"
        className="landing-navbar pointer-events-auto mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-4 shadow-soft sm:px-6"
      >
        <button
          type="button"
          onClick={() => navigate('hero-arch')}
          className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl text-left"
          aria-label="SpaceFlow home"
        >
          <SpaceFlowMark className="h-7 w-7" />
          <span className="text-[22px] font-bold tracking-[-0.03em] text-[var(--text-primary)]">
            Space<span className="text-[var(--brand-primary)]">Flow</span>
          </span>
        </button>

        <div className="hidden items-center gap-1.5 lg:flex" aria-label="Page sections">
          {renderLinks()}
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[11px] bg-[var(--accent-yellow)] px-6 text-[15px] font-semibold text-[var(--accent-yellow-ink)] shadow-soft transition-colors duration-150 hover:bg-[var(--accent-yellow-hover)]"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="grid h-11 w-11 place-items-center rounded-[11px] border border-[var(--border)] text-[var(--text-primary)] transition-colors hover:bg-[var(--brand-pale)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="landing-navbar pointer-events-auto mx-auto mt-2 flex w-full max-w-[1440px] flex-col gap-1 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-lift lg:hidden">
          {renderLinks(true)}
        </div>
      ) : null}
    </header>
  );
}
