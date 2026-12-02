import { ArrowUpRight } from 'lucide-react';
import { Logo } from '../Logo';

const groups = [
  { title: 'FEATURES', links: ['Create', 'Product', 'Reserve'] },
  { title: 'GLYPHS', links: ['Learn', 'Tools', 'Keep', 'EU/US'] },
  { title: 'COMMUNITY', links: ['Forums', 'Events', 'Blog', 'Resources'] },
  { title: 'ABOUT', links: ['Contact', 'Press', 'Privacy', 'VAT'] },
];

export function LandingFooterCompact({ onNavigateSection }) {
  const navigate = (event, label) => {
    if (label === 'Reserve') {
      event.preventDefault();
      onNavigateSection?.('login');
    }
  };

  return (
    <footer className="sf-compact-footer" aria-label="SpaceFlow footer">
      <div className="sf-compact-footer-top">
        <div className="sf-compact-brand">
          <Logo className="sf-compact-mark" light />
          <small className="sf-compact-brand-note">Make space for better work.</small>
        </div>

        <div className="sf-compact-links">
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              {group.links.map((label) => (
                <a key={label} href={label === 'Reserve' ? '#login' : `#${label.toLowerCase()}`} onClick={(event) => navigate(event, label)}>
                  {label}
                </a>
              ))}
            </nav>
          ))}
        </div>

        <p className="sf-compact-note">
          The new way to work in sync.<br />
          Less noise. More flow.<br />
          <a href="mailto:hello@spaceflow.work">hello@spaceflow.work <ArrowUpRight aria-hidden="true" /></a>
        </p>
      </div>

      <div className="sf-compact-word" aria-hidden="true">SpaceFlow</div>
      <div className="sf-compact-footer-bottom"><span>© {new Date().getFullYear()} SpaceFlow</span><span>Made for better workdays.</span></div>
    </footer>
  );
}
