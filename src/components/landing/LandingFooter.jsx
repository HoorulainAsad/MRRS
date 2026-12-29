import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { Globe, Linkedin, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { SpaceFlowMark } from '../Logo';

export function LandingFooter({ onNavigateSection }) {
  const reduceMotion = useReducedMotion();

  const scrollTo = (id) => {
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <footer
      className="sf-footer relative isolate overflow-hidden"
      style={{
        /* Starts with var(--surface-secondary) (matching the bottom of #capabilities) so NO dividing line appears — only the floating waves rise into deep forest */
        background: 'linear-gradient(180deg, var(--surface-secondary) 0%, var(--surface-secondary) 18%, var(--text-primary) 52%, var(--action-primary-hover) 100%)',
        color: 'var(--background)',
      }}
    >
      {/* Multi-layered Depth-Animated Sage SVG Waves spanning the full footer composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-hidden"
      >
        <span className="footer-float-orb footer-float-orb-one" />
        <span className="footer-float-orb footer-float-orb-two" />
        <span className="footer-float-orb footer-float-orb-three" />
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="sf-sage-wave-1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(var(--brand-accent-rgb) / 0.55)" />
              <stop offset="100%" stopColor="rgb(var(--text-primary-rgb) / 0.82)" />
            </linearGradient>
            <linearGradient id="sf-sage-wave-2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(var(--text-primary-rgb) / 0.45)" />
              <stop offset="100%" stopColor="rgb(var(--action-primary-hover-rgb) / 0.90)" />
            </linearGradient>
            <linearGradient id="sf-sage-wave-3" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(var(--text-primary-rgb) / 0.92)" />
              <stop offset="100%" stopColor="rgb(var(--action-primary-hover-rgb) / 0.98)" />
            </linearGradient>
            <path
              id="wave"
              d="M-360,110 C-180,45 0,175 180,110 C360,45 540,175 720,110 C900,45 1080,175 1260,110 C1440,45 1620,175 1800,110 L1800,440 L-360,440 Z"
            />
          </defs>

          <g opacity="0.65">
            <use href="#wave" x="0" y="18" fill="url(#sf-sage-wave-2)">
              {!reduceMotion && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="0 0"
                  to="-360 0"
                  dur="16s"
                  repeatCount="indefinite"
                />
              )}
            </use>
          </g>

          <g opacity="0.78">
            <use href="#wave" x="0" y="95" fill="url(#sf-sage-wave-1)">
              {!reduceMotion && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="-360 0"
                  to="0 0"
                  dur="12s"
                  repeatCount="indefinite"
                />
              )}
            </use>
          </g>

          <g opacity="0.9">
            <use href="#wave" x="0" y="175" fill="url(#sf-sage-wave-3)">
              {!reduceMotion && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="0 0"
                  to="-360 0"
                  dur="9s"
                  repeatCount="indefinite"
                />
              )}
            </use>
          </g>
        </svg>
      </div>

      {/* Footer Content integrated directly inside the layered wave composition */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* Brand & Social Column */}
          <div>
            <div className="inline-flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl border bg-white/85 shadow-sm"
                style={{ borderColor: 'rgb(var(--text-primary-rgb) / 0.16)' }}
              >
                <SpaceFlowMark className="h-6 w-6" />
              </span>
              <span className="text-lg font-semibold tracking-[-0.03em] text-[var(--background)]">
                Space<span className="text-[var(--brand-accent)]">Flow</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#E4E1DC]">
              Architectural workspace reservation and meeting room scheduling built for organizations, teams, and
              role-scoped approvals.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="mailto:concierge@spaceflow.app"
                aria-label="Email SpaceFlow"
                className="grid h-9 w-9 place-items-center rounded-full border bg-white/10 text-[var(--surface-secondary)] transition-colors hover:bg-white/20"
                style={{ borderColor: 'rgb(var(--text-primary-rgb) / 0.16)' }}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to="/register-organization"
                aria-label="Organization Portal"
                className="grid h-9 w-9 place-items-center rounded-full border bg-white/10 text-[var(--surface-secondary)] transition-colors hover:bg-white/20"
                style={{ borderColor: 'rgb(var(--text-primary-rgb) / 0.16)' }}
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                aria-label="Workspace Governance"
                className="grid h-9 w-9 place-items-center rounded-full border bg-white/10 text-[var(--surface-secondary)] transition-colors hover:bg-white/20"
                style={{ borderColor: 'rgb(var(--text-primary-rgb) / 0.16)' }}
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Product Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--background)]">
              Product
            </h3>
            <ul className="mt-4 flex list-none flex-col gap-2.5 p-0 text-sm">
              {[
                { id: 'hero-arch', label: 'The Space' },
                { id: 'door-entrance', label: 'Architectural Entrance' },
                { id: 'capabilities', label: 'Capabilities' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(item.id)}
                    className="bg-transparent p-0 text-left font-medium text-[#E4E1DC] transition-colors hover:text-[var(--background)]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <Link to="/login" className="font-medium text-[#E4E1DC] transition-colors hover:text-[var(--background)]">
                  Workspace Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Access */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--background)]">
              Company
            </h3>
            <ul className="mt-4 flex list-none flex-col gap-2.5 p-0 text-sm">
              <li>
                <Link to="/login" className="font-medium text-[#E4E1DC] transition-colors hover:text-[var(--background)]">
                  Sign in to workspace
                </Link>
              </li>
              <li>
                <Link
                  to="/register-organization"
                  className="font-medium text-[#E4E1DC] transition-colors hover:text-[var(--background)]"
                >
                  Organization registration
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('capabilities')}
                  className="bg-transparent p-0 text-left font-medium text-[#E4E1DC] transition-colors hover:text-[var(--background)]"
                >
                  Role-scoped governance
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--background)]">
              Contact
            </h3>
            <ul className="mt-4 flex list-none flex-col gap-3 p-0 text-sm text-[#E4E1DC]">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                <a
                  href="mailto:concierge@spaceflow.app"
                  className="font-medium transition-colors hover:text-[var(--background)]"
                >
                  concierge@spaceflow.app
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                <span>Mon–Fri · 8:00 AM – 6:00 PM Workspace Operations</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                <span>Multi-tenant isolated architecture</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 text-xs text-[var(--border-strong)] sm:flex-row sm:items-center">
          <p className="m-0 font-medium">&copy; {new Date().getFullYear()} SpaceFlow. All rights reserved.</p>
          <p className="m-0">Organization-managed rooms, desks, and approval workflows</p>
        </div>
      </div>
    </footer>
  );
}
