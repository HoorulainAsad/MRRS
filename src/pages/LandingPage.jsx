import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, DoorOpen } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SpaceFlowMark } from '../components/Logo';
import { FloatingGlassNav } from '../components/landing/FloatingGlassNav';
import { OrbitFeatureCards } from '../components/landing/OrbitFeatureCards';
import { LandingFooter } from '../components/landing/LandingFooter';
import { useSession } from '../hooks/useSession';

const EASE = [0.22, 1, 0.36, 1];

function IntroLoader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center"
      style={{ background: 'var(--sf-canvas)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      role="status"
      aria-label="Loading SpaceFlow"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-3">
          <span className="flex h-11 w-10 shrink-0 items-center justify-center">
            <SpaceFlowMark className="h-7 w-7" />
          </span>
          <span className="text-xl font-semibold tracking-[-0.03em]" style={{ color: 'var(--sf-ink)' }}>
            Space<span style={{ color: 'var(--sf-sage)' }}>Flow</span>
          </span>
        </span>
        <div
          className="mx-auto mt-6 h-[3px] w-52 overflow-hidden rounded-full"
          style={{ background: 'rgba(32, 61, 48, 0.14)' }}
        >
          <div className="intro-loader-bar h-full w-full rounded-full" style={{ background: 'var(--sf-forest)' }} />
        </div>
        <p className="mt-3 text-xs font-medium" style={{ color: 'var(--sf-ink-muted)' }}>
          Preparing your workspace…
        </p>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { session } = useSession();

  const initialScene = searchParams.get('scene') === 'door' ? 'door' : 'hero';

  const rootRef = useRef(null);
  const activeTimelineRef = useRef(null);
  const stageRef = useRef(initialScene);
  const isTransitioningRef = useRef(false);
  const touchStartYRef = useRef(null);

  const [introDone, setIntroDone] = useState(Boolean(reduceMotion) || initialScene === 'door');
  const [stage, setStage] = useState(initialScene);
  const [activeSection, setActiveSection] = useState(initialScene === 'door' ? 'door-entrance' : 'hero-arch');
  const [doorClickedOpen, setDoorClickedOpen] = useState(false);

  const updateStage = useCallback((nextStage) => {
    stageRef.current = nextStage;
    setStage(nextStage);
    if (nextStage === 'hero') {
      setActiveSection('hero-arch');
    } else if (nextStage === 'door' || nextStage === 'door-opening') {
      setActiveSection('door-entrance');
    }
  }, []);

  useEffect(() => {
    if (reduceMotion || initialScene === 'door') return undefined;
    const timer = window.setTimeout(() => setIntroDone(true), 950);
    return () => window.clearTimeout(timer);
  }, [reduceMotion, initialScene]);

  // Apply initial visual state
  useEffect(() => {
    if (!rootRef.current) return;
    if (initialScene === 'door' || reduceMotion) {
      gsap.set('.hero-lounge-bg', { scale: 1.55, opacity: 0 });
      gsap.set('.hero-room-reveal', { opacity: 1, scale: 1 });
      gsap.set('.hero-copy-layer', { opacity: 0, y: -24 });
      gsap.set('.hero-scroll-hint', { opacity: 0 });
      gsap.set('.door-stage-wrapper', { opacity: 1 });
    } else {
      gsap.set('.hero-lounge-bg', { scale: 1, opacity: 1 });
      gsap.set('.hero-room-reveal', { opacity: 0, scale: 1.08 });
      gsap.set('.hero-copy-layer', { opacity: 0, y: 16 });
      gsap.set('.hero-scroll-hint', { opacity: 0, y: 8 });
      gsap.set('.door-stage-wrapper', { opacity: 0 });
    }
    gsap.set('.door-leaf-hinge', { rotateY: 0, opacity: 1 });
    gsap.set('.door-camera-rig', { scale: 1 });
    gsap.set('.door-dark-veil', { opacity: 0 });
    gsap.set('.door-wall-copy', { opacity: 1, y: 0 });
  }, [initialScene, reduceMotion]);

  useEffect(() => {
    if (!introDone || reduceMotion || initialScene === 'door' || stageRef.current !== 'hero') return undefined;

    const timeline = gsap.timeline({ delay: 0.45 });
    activeTimelineRef.current = timeline;

    timeline
      .to(
        '.hero-lounge-bg',
        { scale: 1.1, opacity: 0, duration: 1.2, ease: 'power3.inOut' },
        0,
      )
      .to(
        '.hero-room-reveal',
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.inOut' },
        0.08,
      )
      .to('.hero-copy-layer', { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' }, 1.28)
      .to('.hero-scroll-hint', { opacity: 1, y: 0, duration: 0.4, ease: 'power1.out' }, 1.5);

    return () => timeline.kill();
  }, [introDone, initialScene, reduceMotion]);

  // HERO → DOOR: arch zooms forward (walk-in), inside room fades in
  const triggerHeroToDoor = useCallback(() => {
    if (isTransitioningRef.current || stageRef.current !== 'hero') return;

    if (reduceMotion) {
      gsap.set('.hero-lounge-bg', { scale: 1.55, opacity: 0 });
      gsap.set('.hero-room-reveal', { opacity: 1, scale: 1 });
      gsap.set('.hero-copy-layer', { opacity: 0 });
      gsap.set('.hero-scroll-hint', { opacity: 0 });
      gsap.set('.door-stage-wrapper', { opacity: 1 });
      updateStage('door');
      return;
    }

    isTransitioningRef.current = true;
    updateStage('expanding');
    activeTimelineRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false;
        updateStage('door');
      },
    });
    activeTimelineRef.current = tl;

    tl.to('.hero-copy-layer', { opacity: 0, y: -20, duration: 0.3, ease: 'power2.out' }, 0)
      .to('.hero-scroll-hint', { opacity: 0, y: 8, duration: 0.22, ease: 'power1.out' }, 0)
      // Arch bg zooms forward — walls fly out of frame
      .to('.hero-lounge-bg', { scale: 1.55, opacity: 0, duration: 1.1, ease: 'power3.inOut' }, 0.04)
      // Interior room fades in simultaneously
      .to('.hero-room-reveal', { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.inOut' }, 0.12)
      // Door stage appears
      .to('.door-stage-wrapper', { opacity: 1, duration: 0.52, ease: 'power2.inOut' }, 1.05);
  }, [reduceMotion, updateStage]);

  // DOOR → HERO: reverse walk-in
  const triggerDoorToHero = useCallback(() => {
    if (isTransitioningRef.current || stageRef.current !== 'door') return;

    if (reduceMotion) {
      gsap.set('.door-stage-wrapper', { opacity: 0 });
      gsap.set('.hero-lounge-bg', { scale: 1, opacity: 1 });
      gsap.set('.hero-room-reveal', { opacity: 0, scale: 1.08 });
      gsap.set('.hero-copy-layer', { opacity: 1, y: 0 });
      gsap.set('.hero-scroll-hint', { opacity: 1 });
      updateStage('hero');
      return;
    }

    isTransitioningRef.current = true;
    updateStage('expanding');
    activeTimelineRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false;
        updateStage('hero');
      },
    });
    activeTimelineRef.current = tl;

    tl.to('.door-stage-wrapper', { opacity: 0, duration: 0.38, ease: 'power2.out' }, 0)
      .to('.hero-room-reveal', { opacity: 0, scale: 1.08, duration: 0.8, ease: 'power2.inOut' }, 0.1)
      .to('.hero-lounge-bg', { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.inOut' }, 0.18)
      .to('.hero-copy-layer', { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }, 0.72)
      .to('.hero-scroll-hint', { opacity: 1, y: 0, duration: 0.28, ease: 'power1.out' }, 0.78);
  }, [reduceMotion, updateStage]);

  // Deterministic stage-based scroll, touch, and keyboard controller
  useEffect(() => {
    const handleWheel = (e) => {
      if (isTransitioningRef.current || stageRef.current === 'door-opening') {
        e.preventDefault();
        return;
      }
      if (stageRef.current === 'hero') {
        e.preventDefault();
        if (e.deltaY > 10) triggerHeroToDoor();
        return;
      }
      if (stageRef.current === 'door' && window.scrollY <= 2 && e.deltaY < -14) {
        e.preventDefault();
        triggerDoorToHero();
      }
    };

    const handleTouchStart = (e) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e) => {
      if (isTransitioningRef.current || stageRef.current === 'hero' || stageRef.current === 'door-opening') {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e) => {
      if (touchStartYRef.current === null || isTransitioningRef.current || stageRef.current === 'door-opening') return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (stageRef.current === 'hero' && deltaY > 32) {
        triggerHeroToDoor();
      } else if (stageRef.current === 'door' && window.scrollY <= 2 && deltaY < -40) {
        triggerDoorToHero();
      }
    };

    const handleKeyDown = (e) => {
      if (isTransitioningRef.current || stageRef.current === 'door-opening') return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (stageRef.current === 'hero' && ['ArrowDown', 'PageDown', 'Space'].includes(e.code)) {
        e.preventDefault();
        triggerHeroToDoor();
      } else if (stageRef.current === 'door' && window.scrollY <= 2 && ['ArrowUp', 'PageUp'].includes(e.code)) {
        e.preventDefault();
        triggerDoorToHero();
      }
    };

    const handleScroll = () => {
      if (window.scrollY > window.innerHeight * 0.45) {
        setActiveSection('capabilities');
      } else {
        setActiveSection(stageRef.current === 'hero' ? 'hero-arch' : 'door-entrance');
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
      activeTimelineRef.current?.kill();
    };
  }, [triggerHeroToDoor, triggerDoorToHero]);

  const navigateToSection = (id) => {
    if (id === 'login') {
      // Sign-in always starts at the second door so the door transition is
      // never skipped by a navigation control.
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (stageRef.current === 'hero') triggerHeroToDoor();
      return;
    }
    if (id === 'hero-arch') {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (stageRef.current === 'door') triggerDoorToHero();
      return;
    }
    if (id === 'door-entrance') {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (stageRef.current === 'hero') triggerHeroToDoor();
      return;
    }
    if (id === 'capabilities') {
      if (stageRef.current === 'hero') {
        gsap.set('.hero-lounge-bg', { scale: 1.55, opacity: 0 });
        gsap.set('.hero-room-reveal', { opacity: 1, scale: 1 });
        gsap.set('.hero-copy-layer', { opacity: 0 });
        gsap.set('.hero-scroll-hint', { opacity: 0 });
        gsap.set('.door-stage-wrapper', { opacity: 1 });
        updateStage('door');
      }
      document.getElementById('capabilities')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleDoorClick = () => {
    if (session) {
      navigate('/app/dashboard');
      return;
    }
    if (isTransitioningRef.current || stageRef.current === 'door-opening') return;
    if (reduceMotion) {
      window.history.replaceState(null, '', '/?scene=door');
      navigate('/login', { state: { fromDoor: true } });
      return;
    }

    isTransitioningRef.current = true;
    updateStage('door-opening');
    setDoorClickedOpen(true);
    activeTimelineRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false;
        window.history.replaceState(null, '', '/?scene=door');
        navigate('/login', { state: { fromDoor: true } });
      },
    });
    activeTimelineRef.current = tl;

    tl.to('.door-wall-copy', { opacity: 0, y: -14, duration: 0.35, ease: 'power2.out' }, 0)
      .to('.door-leaf-hinge', { rotateY: -82, duration: 0.72, ease: 'power2.inOut' }, 0)
      .to('.door-leaf-hinge', { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0.56)
      .to('.door-camera-rig', { scale: 3.15, transformOrigin: '65.6% 49%', duration: 0.85, ease: 'power2.in' }, 1.04)
      .to('.door-dark-veil', { opacity: 1, duration: 0.45, ease: 'power1.in' }, 1.44);
  };

  const isDoorInteractive = stage === 'door' || stage === 'door-opening';

  return (
    <div ref={rootRef} className="relative min-h-screen overflow-x-clip" style={{ background: 'var(--sf-canvas)' }}>
      <AnimatePresence>{!introDone ? <IntroLoader /> : null}</AnimatePresence>

      <FloatingGlassNav activeSection={activeSection} onNavigateSection={navigateToSection} session={session} />

      {/* ══════════════════════════════════════════════════════════
          ARCHITECTURAL OPENING — Full-Frame Arch → Walk-in → Door
         ══════════════════════════════════════════════════════════ */}
      <div
        id="hero-arch"
        className="arch-stage-vars relative h-screen w-full overflow-hidden"
        style={{ background: '#EDE8DF' }}
      >
        {/* ── STAGE 1: FULL-VIEWPORT ARCH LOUNGE IMAGE ── */}
        <section
          aria-label="SpaceFlow architectural lounge entrance"
          className="landing-grain absolute inset-0 z-[1] overflow-hidden"
        >
          {/*
            LAYER A — Arch image: fills entire screen at start (scale 1).
            On scroll: zooms forward (scale → 1.55) and fades out,
            simulating the camera walking through the arch into the lounge.
          */}
          <div
            className="hero-lounge-bg absolute inset-0"
            style={{ willChange: 'transform, opacity', transformOrigin: '50% 48%' }}
          >
            <img
              src="/images/hero-arch-lounge.jpg"
              alt="Warm architectural arch entrance with sunlit wooden floor"
              className="h-full w-full object-cover object-center"
              style={{ display: 'block' }}
            />
          </div>

          {/*
            LAYER B — Interior room: hidden at start (opacity 0).
            Fades in as the arch zooms out, completing the walk-through.
          */}
          <div
            className="hero-room-reveal absolute inset-0"
            style={{ willChange: 'transform, opacity', transformOrigin: '50% 48%', opacity: 0 }}
          >
            <img
              src="/images/workspace-hero.jpg"
              alt="Sunlit SpaceFlow conference room interior"
              className="h-full w-full object-cover object-center"
              style={{ display: 'block' }}
            />
          </div>

          {/* Warm depth vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 100%, rgba(18,26,22,0.26) 0%, transparent 60%), linear-gradient(to bottom, rgba(18,26,22,0.06) 0%, transparent 32%, transparent 62%, rgba(18,26,22,0.14) 100%)',
            }}
          />

          {/* Hero frosted-glass copy */}
          <div className="hero-copy-layer pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
            <div
              className="max-w-2xl rounded-3xl px-6 py-7 sm:px-10 sm:py-9"
              style={{
                background: 'linear-gradient(155deg, rgba(247,248,244,0.86) 0%, rgba(232,238,228,0.65) 100%)',
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
                border: '1px solid rgba(255,255,255,0.82)',
                boxShadow: '0 24px 56px -14px rgba(22,43,34,0.18)',
              }}
            >
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{
                  background: 'rgba(255,255,255,0.72)',
                  borderColor: 'var(--sf-sage-line)',
                  color: 'var(--sf-forest)',
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--sf-forest)' }} />
                SpaceFlow · Workspace Scheduling
              </span>
              <h1
                className="mt-5 text-balance font-bold leading-[1.04] tracking-[-0.04em]"
                style={{ fontSize: 'clamp(2rem, 4.8vw, 3.6rem)', color: 'var(--sf-navy)' }}
              >
                Make room for your best work.
              </h1>
              <p
                className="mx-auto mt-4 max-w-lg text-sm leading-6 sm:text-base sm:leading-7"
                style={{ color: 'var(--sf-ink-muted)' }}
              >
                Reserve meeting rooms, shared desks, and workspace resources managed by your organization.
              </p>
            </div>
          </div>

          {/* Scroll hint */}
          <button
            type="button"
            onClick={triggerHeroToDoor}
            className="hero-scroll-hint absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-center"
            aria-label="Scroll to enter architectural entrance"
          >
            <span
              className="rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{
                background: 'rgba(247,248,244,0.88)',
                color: 'var(--sf-forest)',
                backdropFilter: 'blur(8px)',
              }}
            >
              Scroll to enter
            </span>
            <ChevronDown className="scroll-hint-chevron mx-auto mt-1.5 h-5 w-5" style={{ color: 'var(--sf-forest)' }} />
          </button>
        </section>

        {/* ── STAGE 2: EMERALD DOOR ENTRANCE ── */}
        <section
          id="door-entrance"
          aria-label="Meeting room architectural entrance"
          className="door-stage-wrapper absolute inset-0 z-[15] flex items-center justify-center overflow-hidden"
          style={{
            opacity: initialScene === 'door' || reduceMotion ? 1 : 0,
            pointerEvents: isDoorInteractive ? 'auto' : 'none',
          }}
        >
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
              <button
                type="button"
                onClick={() => document.getElementById('capabilities')?.scrollIntoView({
                  behavior: reduceMotion ? 'auto' : 'smooth',
                  block: 'start',
                })}
                className="ml-3 inline-flex min-h-[42px] items-center rounded-full border border-[#203D30]/20 bg-white/55 px-4 py-2 text-xs font-semibold text-[#203D30] transition-colors hover:bg-white"
              >
                Explore more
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
      </div>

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
