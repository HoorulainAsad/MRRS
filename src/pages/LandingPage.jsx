import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { DoorOpen } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArchEntranceHero } from '../components/landing/ArchEntranceHero';
import { FloatingGlassNav } from '../components/landing/FloatingGlassNav';
import { OrbitFeatureCards } from '../components/landing/OrbitFeatureCards';
import { LandingFooterCompact as LandingFooter } from '../components/landing/LandingFooterCompact';
import { useSession } from '../hooks/useSession';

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

  // Keep the door return link working, but start at the top after a browser reload.
  useEffect(() => {
    if (initialScene === 'door') {
      document.getElementById('door-entrance')?.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else if (isPageReload) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return () => {
      doorTimelineRef.current?.kill();
    };
  }, [initialScene, isPageReload]);

  // Single continuous scroll spy across Arch Hero -> Emerald Door -> Capabilities
  useEffect(() => {
    const handleScroll = () => {
      const capabilitiesEl = document.getElementById('capabilities');
      const doorEl = document.getElementById('door-entrance');
      const triggerLine = window.innerHeight * 0.45;

      if (capabilitiesEl && capabilitiesEl.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('capabilities');
      } else if (doorEl && doorEl.getBoundingClientRect().top <= triggerLine) {
        setActiveSection('door-entrance');
      } else {
        setActiveSection('hero-arch');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDoorClick = () => {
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
      .to('.door-camera-rig', { scale: 3.15, transformOrigin: '65.6% 49%', duration: 0.85, ease: 'power2.in' }, 1.04)
      .to('.door-dark-veil', { opacity: 1, duration: 0.45, ease: 'power1.in' }, 1.44);
  };

  const navigateToSection = useCallback(
    (id) => {
      const behavior = reduceMotion ? 'auto' : 'smooth';
      if (id === 'login') {
        if (session) {
          navigate('/app/dashboard');
          return;
        }

        document.getElementById('door-entrance')?.scrollIntoView({ behavior: 'auto', block: 'start' });
        window.setTimeout(() => handleDoorClick(), reduceMotion ? 0 : 80);
        return;
      }
      if (id === 'hero-arch') {
        window.scrollTo({ top: 0, behavior });
        return;
      }
      if (id === 'door-entrance' || id === 'capabilities') {
        document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
      }
    },
    [navigate, reduceMotion, session],
  );

  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: 'var(--sf-canvas)' }}>
      <FloatingGlassNav activeSection={activeSection} onNavigateSection={navigateToSection} />

      {/* ══════════════════════════════════════════════════════════
          STAGE 1: SCROLL-DRIVEN ARCH LOUNGE -> MEETING ROOM
         ══════════════════════════════════════════════════════════ */}
      <ArchEntranceHero onExploreMore={() => navigateToSection('door-entrance')} />

      {/* ══════════════════════════════════════════════════════════
          STAGE 2: EMERALD DOOR ENTRANCE
         ══════════════════════════════════════════════════════════ */}
      <section
        id="door-entrance"
        aria-label="Meeting room architectural entrance"
        className="door-stage-wrapper relative flex h-screen w-full items-center justify-center overflow-hidden"
      >
        {/* Top & bottom architectural gradient feathers for seamless section blending */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-28"
          style={{
            background: 'linear-gradient(180deg, rgba(14, 24, 19, 0.34) 0%, rgba(14, 24, 19, 0.12) 45%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, #EDE8DF 100%)',
          }}
        />
        <div className="door-camera-rig door-stage-frame" style={{ perspective: 1200 }}>
          <img
            src="/images/door-scene-open.png"
            alt="Architectural room with the emerald meeting room door open into a dark interior"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <img
            src="/images/door-scene-closed.jpg"
            alt="Architectural cream wall with closed emerald-green and brass meeting room door"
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
                : 'Click the emerald door to open it and enter SpaceFlow'
            }
          >
            <span className="sr-only">
              {doorClickedOpen ? 'Entering workspace portal' : 'Open meeting room door'}
            </span>
          </button>
        </div>

        {/* Architectural Wall Copy */}
        <div className="door-wall-copy pointer-events-none absolute inset-x-0 top-24 z-10 mx-auto max-w-6xl px-5 sm:top-auto sm:px-10">
          <div
            className="pointer-events-auto max-w-md rounded-3xl p-6 sm:p-7"
            style={{
              background: 'linear-gradient(145deg, rgba(247,248,244,0.86) 0%, rgba(232,238,228,0.66) 100%)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              border: '1px solid rgba(255,255,255,0.78)',
              boxShadow: '0 22px 48px -12px rgba(22,43,34,0.16)',
            }}
          >
            <span
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: 'var(--sf-forest)' }}
            >
              <span className="h-px w-6" style={{ background: 'var(--sf-forest)' }} />
              Your Space Awaits
            </span>
            <h2
              className="mt-3 text-balance text-2xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-3xl"
              style={{ color: 'var(--sf-navy)' }}
            >
              One door away from a calmer workday.
            </h2>
            <p className="mt-3 text-sm leading-6" style={{ color: 'var(--sf-ink-muted)' }}>
              Click the emerald door to step inside your organization&apos;s workspace portal, or scroll down to
              explore SpaceFlow&apos;s capabilities.
            </p>
            <button
              type="button"
              onClick={handleDoorClick}
              className="forest-pill-button mt-5 inline-flex min-h-[42px] items-center gap-2 px-5 py-2.5 text-xs"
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
            background: 'radial-gradient(circle at 65.6% 49%, rgba(8,14,11,0.92) 0%, rgba(4,9,7,0.98) 72%)',
          }}
        />
      </section>

      {/* ══════════════════════════════════════════════════════════
          CAPABILITY CARDS
         ══════════════════════════════════════════════════════════ */}
      <OrbitFeatureCards />

      {/* ══════════════════════════════════════════════════════════
          FOOTER
         ══════════════════════════════════════════════════════════ */}
      <LandingFooter onNavigateSection={navigateToSection} />
    </div>
  );
}
