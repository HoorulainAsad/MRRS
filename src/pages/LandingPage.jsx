import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { DoorOpen } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArchEntranceHero } from '../components/landing/ArchEntranceHero';
import { FloatingGlassNav } from '../components/landing/FloatingGlassNav';
import { OrbitFeatureCardsInteractive } from '../components/landing/OrbitFeatureCardsInteractive';
import { ReservationFaqCards } from '../components/landing/ReservationFaqCards';
import { LandingFooterCompact as LandingFooter } from '../components/landing/LandingFooterCompact';
import { useSession } from '../hooks/useSession';

const SECTION_ANCHORS = {
  'hero-arch': 'anchor-hero-arch',
  'door-entrance': 'anchor-door-entrance',
  story: 'anchor-story',
  capabilities: 'anchor-capabilities',
  'how-it-works': 'anchor-how-it-works',
  faq: 'anchor-faq',
};

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { session } = useSession();

  const isPageReload = window.performance.getEntriesByType('navigation')[0]?.type === 'reload';
  const initialScene = searchParams.get('scene') === 'door' && !isPageReload ? 'door' : 'hero';

  const doorTimelineRef = useRef(null);
  const isDoorOpeningRef = useRef(false);

  const [activeSection, setActiveSection] = useState(initialScene === 'door' ? 'door-entrance' : 'hero-arch');
  const [doorClickedOpen, setDoorClickedOpen] = useState(false);

  const scrollToAnchor = useCallback((id, behavior = 'smooth') => {
    if (id === 'hero-arch') {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const anchorId = SECTION_ANCHORS[id] || id;
    const anchor = document.getElementById(anchorId);
    if (anchor) {
      let top = anchor.getBoundingClientRect().top + window.scrollY;
      if (id === 'faq') {
        const flow = document.getElementById('how-it-works');
        const flowAnchor = document.getElementById(SECTION_ANCHORS['how-it-works']);
        if (flow && flowAnchor) {
          top = flowAnchor.getBoundingClientRect().top + window.scrollY +
            anchor.getBoundingClientRect().top - flow.getBoundingClientRect().top;
        }
      }
      window.scrollTo({ top, behavior });
    }
  }, []);

  useEffect(() => {
    if (initialScene === 'door') {
      window.requestAnimationFrame(() => scrollToAnchor('door-entrance', 'auto'));
    } else if (isPageReload) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return () => {
      doorTimelineRef.current?.kill();
    };
  }, [initialScene, isPageReload, scrollToAnchor]);

  // Continuous scroll spy using normal-flow anchor markers
  useEffect(() => {
    const handleScroll = () => {
      const triggerLine = window.innerHeight * 0.45;
      const faqAnchor = document.getElementById(SECTION_ANCHORS.faq);
      const flowAnchor = document.getElementById(SECTION_ANCHORS['how-it-works']);
      const capAnchor = document.getElementById(SECTION_ANCHORS.capabilities);
      const storyAnchor = document.getElementById(SECTION_ANCHORS.story);
      const doorAnchor = document.getElementById(SECTION_ANCHORS['door-entrance']);

      if (faqAnchor && faqAnchor.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('faq');
      } else if (flowAnchor && flowAnchor.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('how-it-works');
      } else if (capAnchor && capAnchor.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('capabilities');
      } else if (storyAnchor && storyAnchor.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('story');
      } else if (doorAnchor && doorAnchor.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('door-entrance');
      } else {
        setActiveSection('hero-arch');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDoorClick = useCallback(() => {
    if (session) {
      navigate('/app/dashboard');
      return;
    }
    if (isDoorOpeningRef.current) return;
    if (reduceMotion) {
      window.history.replaceState(null, '', '/?scene=door');
      navigate('/login', { state: { fromDoor: true } });
      return;
    }

    isDoorOpeningRef.current = true;
    setDoorClickedOpen(true);
    doorTimelineRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        isDoorOpeningRef.current = false;
        window.history.replaceState(null, '', '/?scene=door');
        navigate('/login', { state: { fromDoor: true } });
      },
    });
    doorTimelineRef.current = tl;

    tl.to('.door-wall-copy', { opacity: 0, y: -14, duration: 0.35, ease: 'power2.out' }, 0)
      .to('.door-leaf-hinge', { rotateY: -82, duration: 0.72, ease: 'power2.inOut' }, 0)
      .to('.door-leaf-hinge', { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0.56)
      .to('.door-camera-rig', { scale: 3.1, transformOrigin: '71.43% 51.72%', duration: 0.85, ease: 'power2.in' }, 0.96)
      .to('.door-dark-veil', { opacity: 1, duration: 0.42, ease: 'power1.in' }, 1.38);
  }, [navigate, reduceMotion, session]);

  const navigateToSection = useCallback(
    (id) => {
      const behavior = reduceMotion ? 'auto' : 'smooth';
      if (id === 'login') {
        if (session) {
          navigate('/app/dashboard');
          return;
        }
        scrollToAnchor('door-entrance', 'auto');
        window.setTimeout(() => handleDoorClick(), reduceMotion ? 0 : 80);
        return;
      }
      if (id in SECTION_ANCHORS) {
        scrollToAnchor(id, behavior);
      }
    },
    [handleDoorClick, navigate, reduceMotion, scrollToAnchor, session],
  );
  const continueToEntrance = useCallback(
    () => navigateToSection('door-entrance'),
    [navigateToSection],
  );

  return (
    <div className="sf-deck relative min-h-screen overflow-x-clip" style={{ background: 'var(--sf-canvas)' }}>
      <FloatingGlassNav activeSection={activeSection} onNavigateSection={navigateToSection} />

      {/* Layer 1: Arch entrance hero */}
      <div id={SECTION_ANCHORS['hero-arch']} className="sf-deck-anchor" aria-hidden="true" />
      <ArchEntranceHero onExploreMore={continueToEntrance} />

      {/* Layer 2: Architectural meeting-room entrance */}
      <div id={SECTION_ANCHORS['door-entrance']} className="sf-deck-anchor" aria-hidden="true" />
      <section
        id="door-entrance"
        aria-label="Meeting room architectural entrance"
        className="sf-deck-layer sf-deck-layer--door sf-stack-panel door-stage-wrapper flex items-center justify-center"
      >
        <div className="door-camera-rig door-stage-frame" style={{ perspective: 1200 }}>
          <img
            src="/images/door-scene-open.jpg"
            alt="Warm ivory architectural wall with a cocoa meeting room door open into a paneled interior"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <img
            src="/images/door-scene-closed.jpg"
            alt="Warm ivory architectural wall with a closed cocoa meeting room door and clay-colored details"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{ opacity: doorClickedOpen ? 0 : 1, transition: 'opacity 0.08s linear' }}
          />
          <div className="door-leaf-hinge" aria-hidden="true">
            <img src="/images/door-scene-closed.jpg" alt="" />
          </div>
          <button
            type="button"
            onClick={handleDoorClick}
            className="door-hotspot"
            aria-label={
              doorClickedOpen
                ? 'Opening meeting room door to sign in'
                : 'Click the cocoa-colored door to open it and enter SpaceFlow'
            }
          >
            <span className="sr-only">
              {doorClickedOpen ? 'Entering workspace portal' : 'Open meeting room door'}
            </span>
          </button>
        </div>

        {/* Clean editorial wall copy (no decorative box/eyebrow) */}
        <div className="door-wall-copy pointer-events-none absolute inset-x-0 top-24 z-10 mx-auto max-w-6xl px-6 sm:top-auto sm:px-10">
          <div className="pointer-events-auto max-w-md">
            <h2
              className="text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-4xl"
              style={{ color: 'var(--sf-teal)' }}
            >
              Sign in to your organization portal.
            </h2>
            <p className="mt-3 text-sm leading-6 sm:text-base" style={{ color: 'var(--sf-ink-muted)' }}>
              Open the door to access your company&apos;s room schedules, desk reservations, and approval queue.
            </p>
            <button
              type="button"
              onClick={handleDoorClick}
              className="forest-pill-button mt-6 inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 text-xs"
            >
              <DoorOpen className="h-4 w-4" aria-hidden="true" />
              <span>{doorClickedOpen ? 'Opening door…' : 'Open the door'}</span>
            </button>
          </div>
        </div>

        {/* Dark threshold veil */}
        <div
          aria-hidden="true"
          className="door-dark-veil pointer-events-none absolute inset-0 z-20 opacity-0"
          style={{
            background: 'radial-gradient(circle at 71.43% 51.72%, rgb(var(--sf-deep-rgb) / 0.94) 0%, rgb(var(--sf-deep-rgb) / 0.99) 72%)',
          }}
        />
      </section>

      {/* Layer 3: Workspace arrangement */}
      <div id={SECTION_ANCHORS.story} className="sf-deck-anchor" aria-hidden="true" />
      <section
        id="story"
        className="sf-deck-layer sf-deck-layer--story sf-stack-panel sf-story-section"
        aria-labelledby="story-title"
      >
        <div className="sf-story-image sf-card-3d">
          <img
            src="/assets/spaces/the-studio.jpg"
            alt="Sunlit studio workspace with shared tables and meeting areas"
            loading="lazy"
          />
          <span className="sf-story-image-caption">Shared desks &amp; meeting rooms</span>
        </div>
        <div className="sf-story-copy">
          <h2 id="story-title">Every shared space in one schedule.</h2>
          <p>
            From focused individual desks to multi-person boardrooms, teams can check live room availability,
            review seating capacity, and reserve time without back-and-forth messages.
          </p>
          <a
            href="#faq"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('faq');
            }}
            className="sf-story-link"
          >
            See how reservations work <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      {/* Solution & Value: Scroll-driven orbital cards */}
      <div id={SECTION_ANCHORS.capabilities} className="sf-deck-anchor" aria-hidden="true" />
      <div className="relative z-[45]">
        <OrbitFeatureCardsInteractive />
      </div>

      {/* Layer 4: Reservation workflow and FAQs */}
      <div id={SECTION_ANCHORS['how-it-works']} className="sf-deck-anchor" aria-hidden="true" />
      <section
        id="how-it-works"
        className="sf-deck-layer sf-deck-layer--flow sf-stack-panel sf-flow-section flex flex-col justify-center"
        aria-labelledby="flow-title"
      >
        <div className="sf-flow-heading">
          <h2 id="flow-title">How reservations work</h2>
          <p>Three clear steps from checking room availability to arriving on site.</p>
        </div>
        <div className="sf-flow-steps">
          {[
            ['01', 'Check availability', 'Filter rooms and desks by date, time, seating capacity, and floor.'],
            ['02', 'Submit a booking', 'Reserve immediately or route requests through your organization approval chain.'],
            ['03', 'Check in on arrival', 'Confirm attendance at the room or desk so team schedules stay accurate.'],
          ].map(([number, title, description]) => (
            <article className="sf-flow-step" key={number}>
              <span className="sf-flow-number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div id={SECTION_ANCHORS.faq} className="sf-deck-anchor" aria-hidden="true" />
        <ReservationFaqCards />

        {/* Call to action */}
        <div className="mx-auto mt-16 w-full max-w-[860px] rounded-[20px] border border-[var(--brand-primary)]/25 bg-[var(--surface)] p-8 text-center shadow-soft sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
            Ready when your team is
          </p>
          <h3 className="mt-2 font-editorial text-[clamp(1.75rem,3vw,2.35rem)] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Bring calm order to every shared room and desk.
          </h3>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateToSection('login')}
              className="inline-flex min-h-12 items-center justify-center rounded-[11px] bg-[var(--accent-yellow)] px-6 text-[15px] font-semibold text-[var(--accent-yellow-ink)] shadow-soft transition-colors hover:bg-[var(--accent-yellow-hover)]"
            >
              Sign in to workspace
            </button>
            <button
              type="button"
              onClick={() => navigate('/register-organization')}
              className="inline-flex min-h-12 items-center justify-center rounded-[11px] border border-[var(--border)] bg-[var(--surface)] px-6 text-[15px] font-semibold text-[var(--brand-deep)] transition-colors hover:bg-[var(--brand-pale)]"
            >
              Register organization
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="relative z-[70]">
        <LandingFooter onNavigateSection={navigateToSection} />
      </div>
    </div>
  );
}
