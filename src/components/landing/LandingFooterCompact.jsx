import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../Logo';

const EASE = [0.22, 1, 0.36, 1];

const GROUPS = [
  {
    title: 'EXPERIENCE',
    links: [
      { label: 'The Space', section: 'hero-arch' },
      { label: 'Entrance', section: 'door-entrance' },
      { label: 'Our Approach', section: 'story' },
      { label: 'Capabilities', section: 'capabilities' },
      { label: 'How It Works', section: 'how-it-works' },
    ],
  },
  {
    title: 'WORKSPACE',
    links: [
      { label: 'Meeting Rooms', section: 'capabilities' },
      { label: 'Shared Desks', section: 'capabilities' },
      { label: 'Approval Flows', section: 'how-it-works' },
      { label: 'Live Availability', section: 'how-it-works' },
      { label: 'FAQs', section: 'faq' },
    ],
  },
  {
    title: 'PORTAL',
    links: [
      { label: 'Sign In', section: 'login' },
      { label: 'Register Organization', to: '/register-organization' },
      { label: 'Workspace Dashboard', to: '/app/dashboard' },
      { label: 'Reservations', to: '/app/reservations' },
    ],
  },
  {
    title: 'SUPPORT',
    links: [
      { label: 'hello@spaceflow.work', href: 'mailto:hello@spaceflow.work' },
      { label: 'Privacy Policy', section: 'story' },
      { label: 'Terms of Service', section: 'how-it-works' },
    ],
  },
];

function BotanicalSprig() {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="sf-footer-botanical"
      aria-hidden="true"
    >
      <path
        d="M12 74C34 56 58 38 96 14"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M42 52C36 39 42 26 56 22C58 36 52 47 42 52Z"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="rgb(var(--accent-yellow-rgb) / 0.14)"
      />
      <path
        d="M66 35C64 22 72 12 86 10C86 24 77 33 66 35Z"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path
        d="M54 44C68 42 80 48 84 61C71 63 59 56 54 44Z"
        stroke="currentColor"
        strokeWidth="1.15"
      />
    </svg>
  );
}

export function LandingFooterCompact({ onNavigateSection }) {
  const reduceMotion = useReducedMotion();

  const handleSectionClick = (event, section) => {
    event.preventDefault();
    onNavigateSection?.(section);
  };

  const reveal = (delay = 0) => (
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.18 },
          transition: { duration: 0.55, delay, ease: EASE },
        }
  );

  return (
    <footer className="sf-compact-footer" aria-label="SpaceFlow footer">
      <div className="sf-compact-footer-inner">
        <div className="sf-compact-footer-promo">
          <div className="sf-compact-footer-promo-copy">
            <span className="sf-compact-footer-eyebrow">SpaceFlow for teams</span>
            <h2>Make room for better work.</h2>
            <p>
              Find the right room or desk, see what is available, and keep every reservation in sync.
            </p>
          </div>
          <div className="sf-compact-footer-promo-actions">
            <button
              type="button"
              onClick={() => onNavigateSection?.('capabilities')}
              className="sf-compact-footer-primary"
            >
              Explore SpaceFlow
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection?.('login')}
              className="sf-compact-footer-secondary"
            >
              Open workspace
            </button>
          </div>
          <span className="sf-compact-footer-promo-orbit" aria-hidden="true" />
        </div>

        <div className="sf-compact-footer-top">
          <motion.div className="sf-compact-brand" {...reveal(0)}>
            <Logo className="sf-compact-mark" />
            <p className="sf-compact-brand-note">
              Calm, intentional scheduling for shared rooms, desks, and team spaces.
            </p>
            <BotanicalSprig />
          </motion.div>

          <div className="sf-compact-links">
            {GROUPS.map((group, idx) => (
              <motion.nav
                key={group.title}
                aria-label={group.title}
                {...reveal(0.06 + idx * 0.05)}
              >
                <h2>{group.title}</h2>
                {group.links.map((item) => {
                  if (item.to) {
                    return (
                      <Link key={item.label} to={item.to}>
                        <span>{item.label}</span>
                      </Link>
                    );
                  }
                  if (item.href) {
                    return (
                      <a key={item.label} href={item.href}>
                        <span>{item.label}</span>
                        <ArrowUpRight className="sf-footer-ext-icon" aria-hidden="true" />
                      </a>
                    );
                  }
                  return (
                    <a
                      key={item.label}
                      href={`#${item.section}`}
                      onClick={(event) => handleSectionClick(event, item.section)}
                    >
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </motion.nav>
            ))}
          </div>
        </div>

        <div className="sf-compact-word-wrap" aria-hidden="true">
          <div className="sf-compact-word">SpaceFlow</div>
        </div>

        <motion.div className="sf-compact-footer-bottom" {...reveal(0.18)}>
          <div className="sf-compact-bottom-left">
            <span>© {new Date().getFullYear()} SpaceFlow. All rights reserved.</span>
          </div>
          <div className="sf-compact-bottom-right">
            <span className="sf-compact-status">
              <span className="sf-compact-status-dot" aria-hidden="true" />
              Workspace reservations &amp; approvals
            </span>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
