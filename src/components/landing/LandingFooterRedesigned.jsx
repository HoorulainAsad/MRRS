import { ArrowUpRight, Linkedin, Mail, MoveUp, Twitter } from 'lucide-react';

const productLinks = [
  { label: 'Capabilities', id: 'capabilities' },
  { label: 'Enter workspace', id: 'login' },
];

function FooterMark() {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="SpaceFlow">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow-sm">
        <span className="h-3.5 w-3.5 rounded-[5px] border-[3px] border-current" aria-hidden="true" />
      </span>
      <span className="text-[1.05rem] font-semibold tracking-[-0.03em] text-white">SpaceFlow</span>
    </span>
  );
}

export function LandingFooterRedesigned({ onNavigateSection }) {
  const handleNavigation = (event, id) => {
    event.preventDefault();
    onNavigateSection?.(id);
  };

  return (
    <footer className="sf-footer" aria-label="SpaceFlow footer">
      <div className="sf-footer-inner">
        <div className="sf-footer-grid">
          <div className="sf-footer-brand">
            <FooterMark />
            <p>A calmer way to coordinate the spaces, people, and rituals that make your best work possible.</p>
            <a className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--surface-secondary)] transition hover:text-white" href="mailto:hello@spaceflow.work">
              <Mail className="h-4 w-4" aria-hidden="true" /> hello@spaceflow.work <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <nav aria-label="Product links">
            <h2 className="sf-footer-heading">Product</h2>
            <div className="sf-footer-links">
              {productLinks.map((link) => <a key={link.label} href={`#${link.id}`} className="sf-footer-link" onClick={(event) => handleNavigation(event, link.id)}>{link.label}</a>)}
            </div>
          </nav>
          <nav aria-label="Company links">
            <h2 className="sf-footer-heading">Company</h2>
            <div className="sf-footer-links">
              <a className="sf-footer-link" href="#capabilities">Our approach</a>
              <a className="sf-footer-link" href="mailto:hello@spaceflow.work">Contact us</a>
            </div>
          </nav>
          <div>
            <h2 className="sf-footer-heading">Stay connected</h2>
            <p className="max-w-[14rem] text-sm leading-6 text-[var(--surface-secondary)]/65">Thoughtful updates for better workspaces.</p>
            <div className="mt-4 flex items-center gap-2" aria-label="Social links">
              <a className="sf-icon-button text-[var(--surface-secondary)]/70 hover:text-[var(--action-primary-hover)]" href="https://www.linkedin.com" aria-label="LinkedIn"><Linkedin className="h-4 w-4" aria-hidden="true" /></a>
              <a className="sf-icon-button text-[var(--surface-secondary)]/70 hover:text-[var(--action-primary-hover)]" href="https://twitter.com" aria-label="Twitter"><Twitter className="h-4 w-4" aria-hidden="true" /></a>
              <a className="sf-icon-button text-[var(--surface-secondary)]/70 hover:text-[var(--action-primary-hover)]" href="#hero-arch" aria-label="Back to top"><MoveUp className="h-4 w-4" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <div className="sf-footer-rule" />
        <div className="sf-footer-bottom">
          <span>© {new Date().getFullYear()} SpaceFlow. Built for better workdays.</span>
          <div className="sf-footer-legal"><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div>
        </div>
      </div>
    </footer>
  );
}
