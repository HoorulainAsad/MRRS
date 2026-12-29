import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronDown } from 'lucide-react';

const ARCH_CUTOUT_PATH = 'M 384 694 L 384 285 A 304 203 0 0 1 992 285 L 992 694 Z';
const ARCH_VIEWBOX = { width: 1376, height: 768 };
const ARCH_OPENING = { x: 384, y: 82, width: 608, height: 612, radiusX: 304, radiusY: 203 };
const ARCH_BLEED = 18;
const ARCH_EDGE_FEATHER = 18;

const FULL_STAGE_CLIP = {
  left: 0,
  top: 0,
  width: '100%',
  height: '100%',
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
  borderBottomRightRadius: 0,
  borderBottomLeftRadius: 0,
  clipPath: 'none',
  WebkitClipPath: 'none',
};

export function ArchEntranceHero({ onExploreMore }) {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const interiorClipRef = useRef(null);
  const interiorImageRef = useRef(null);
  const interiorToneRef = useRef(null);
  const frontRigRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const introCopyRef = useRef(null);
  const roomScrimRef = useRef(null);
  const headingRef = useRef(null);
  const subtextRef = useRef(null);
  const ctaRef = useRef(null);
  const scrollHintRef = useRef(null);

  const timelineRef = useRef(null);
  const stageRef = useRef('lounge');
  const touchStartYRef = useRef(null);
  const wheelGestureActiveRef = useRef(false);
  const roomSettledAtRef = useRef(0);
  const [stage, setStage] = useState('lounge');

  const rawId = useId().replace(/:/g, '');
  const leftMaskId = `arch-mask-left-${rawId}`;
  const rightMaskId = `arch-mask-right-${rawId}`;
  const leftFeatherId = `arch-feather-left-${rawId}`;
  const rightFeatherId = `arch-feather-right-${rawId}`;

  const getArchClipGeometry = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return FULL_STAGE_CLIP;

    const { width, height } = section.getBoundingClientRect();
    if (!width || !height) return FULL_STAGE_CLIP;

    const scale = Math.max(width / ARCH_VIEWBOX.width, height / ARCH_VIEWBOX.height);
    const offsetX = (width - ARCH_VIEWBOX.width * scale) / 2;
    const offsetY = (height - ARCH_VIEWBOX.height * scale) / 2;

    const b = ARCH_BLEED * scale;
    const rx = ARCH_OPENING.radiusX * scale + b;
    const ry = ARCH_OPENING.radiusY * scale + b;
    const widthPx = ARCH_OPENING.width * scale + b * 2;
    const heightPx = ARCH_OPENING.height * scale + b * 2;
    const horizontalRadius = `${rx}px ${ry}px`;
    const path = `path('M 0 ${heightPx} L 0 ${ry} A ${rx} ${ry} 0 0 1 ${widthPx} ${ry} L ${widthPx} ${heightPx} Z')`;

    return {
      left: offsetX + ARCH_OPENING.x * scale - b,
      top: offsetY + ARCH_OPENING.y * scale - b,
      width: widthPx,
      height: heightPx,
      borderTopLeftRadius: horizontalRadius,
      borderTopRightRadius: horizontalRadius,
      borderBottomRightRadius: 0,
      borderBottomLeftRadius: 0,
      clipPath: path,
      WebkitClipPath: path,
    };
  }, []);

  useLayoutEffect(() => {
    if (interiorClipRef.current && stageRef.current === 'lounge') {
      gsap.set(interiorClipRef.current, getArchClipGeometry());
    }
  }, [getArchClipGeometry]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    let removeResizeListener = () => {};

    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        stageRef.current = 'room';
        setStage('room');
        gsap.set([leftDoorRef.current, rightDoorRef.current], { opacity: 0 });
        gsap.set(introCopyRef.current, { opacity: 0 });
        gsap.set(scrollHintRef.current, { opacity: 0 });
        gsap.set(interiorImageRef.current, { scale: 1, filter: 'blur(0px)' });
        gsap.set(interiorToneRef.current, { opacity: 0.06 });
        gsap.set(bgRef.current, { opacity: 1 });
        gsap.set(interiorClipRef.current, FULL_STAGE_CLIP);
        gsap.set(roomScrimRef.current, { opacity: 1 });
        gsap.set([headingRef.current, subtextRef.current, ctaRef.current], { opacity: 1, y: 0 });
        return;
      }

      gsap.set(interiorImageRef.current, { scale: 1.12, filter: 'blur(1.5px)' });
      gsap.set(interiorToneRef.current, { opacity: 0.18 });
      gsap.set(interiorClipRef.current, getArchClipGeometry());
      gsap.set(frontRigRef.current, { scale: 1, transformOrigin: '50% 48%' });
      gsap.set(leftDoorRef.current, { xPercent: 0 });
      gsap.set(rightDoorRef.current, { xPercent: 0 });
      gsap.set(roomScrimRef.current, { opacity: 0 });
      gsap.set([headingRef.current, subtextRef.current, ctaRef.current], { opacity: 0, y: 24 });

      gsap.fromTo(introCopyRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' });
      gsap.fromTo(scrollHintRef.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.65, delay: 0.1, ease: 'power2.out' });

      // Continuous, zero-pause timeline from lounge arch into full-screen boardroom
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          stageRef.current = 'room';
          roomSettledAtRef.current = performance.now();
          setStage('room');
        },
        onReverseComplete: () => {
          stageRef.current = 'lounge';
          roomSettledAtRef.current = performance.now();
          setStage('lounge');
        },
      });

      tl.to(introCopyRef.current, { opacity: 0, y: -16, duration: 0.25, ease: 'power2.out' }, 0)
        .to(scrollHintRef.current, { opacity: 0, duration: 0.18, ease: 'power1.out' }, 0)
        .to(frontRigRef.current, { scale: 1.75, duration: 0.62, ease: 'power2.inOut' }, 0)
        .to(interiorClipRef.current, { ...FULL_STAGE_CLIP, duration: 0.62, ease: 'power2.inOut' }, 0)
        .to(interiorImageRef.current, { scale: 1, filter: 'blur(0px)', duration: 0.62, ease: 'power2.inOut' }, 0)
        .to(interiorToneRef.current, { opacity: 0.05, duration: 0.62, ease: 'power2.inOut' }, 0)
        .to(leftDoorRef.current, { xPercent: -100, duration: 0.44, ease: 'power2.inOut' }, 0.34)
        .to(rightDoorRef.current, { xPercent: 100, duration: 0.44, ease: 'power2.inOut' }, 0.34)
        .to(interiorImageRef.current, { scale: 1.03, duration: 0.44, ease: 'power1.inOut' }, 0.34)
        .to(roomScrimRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.56)
        .to(headingRef.current, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.64)
        .to(subtextRef.current, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.72)
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.26, ease: 'power2.out' }, 0.8);

      timelineRef.current = tl;

      const handleResize = () => {
        if (stageRef.current === 'lounge') {
          gsap.set(interiorClipRef.current, getArchClipGeometry());
          timelineRef.current?.invalidate();
        } else if (stageRef.current === 'room') {
          gsap.set(interiorClipRef.current, FULL_STAGE_CLIP);
        }
      };

      window.addEventListener('resize', handleResize);
      removeResizeListener = () => window.removeEventListener('resize', handleResize);
    }, sectionRef);

    return () => {
      removeResizeListener();
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, [getArchClipGeometry, onExploreMore]);

  const enterRoom = useCallback(() => {
    if (stageRef.current !== 'lounge' || !timelineRef.current) return;
    stageRef.current = 'animating';
    setStage('animating');
    timelineRef.current.timeScale(1).play();
  }, []);

  const returnToLounge = useCallback(() => {
    if (stageRef.current !== 'room' || !timelineRef.current) return;
    stageRef.current = 'animating';
    setStage('animating');
    timelineRef.current.timeScale(1.15).reverse();
  }, []);

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    let wheelQuietTimeout;
    const releaseWheelGestureWhenIdle = () => {
      window.clearTimeout(wheelQuietTimeout);
      wheelQuietTimeout = window.setTimeout(() => {
        if (stageRef.current === 'animating') {
          releaseWheelGestureWhenIdle();
        } else {
          wheelGestureActiveRef.current = false;
        }
      }, 240);
    };

    const handleWheel = (e) => {
      if (
        window.scrollY > 4 ||
        !['lounge', 'animating', 'room'].includes(stageRef.current)
      ) {
        return;
      }

      // Always prevent native scroll while hero is in lounge/animating/top-of-room
      // so touchpad momentum cannot leak into the next section mid-sequence.
      e.preventDefault();

      // Ignore tiny sub-pixel touchpad noise before a gesture is locked
      if (!wheelGestureActiveRef.current && Math.abs(e.deltaY) < 4) {
        return;
      }

      if (wheelGestureActiveRef.current) {
        releaseWheelGestureWhenIdle();
        return;
      }

      if (stageRef.current === 'animating') {
        wheelGestureActiveRef.current = true;
        releaseWheelGestureWhenIdle();
        return;
      }

      // Enforce a brief settle window after the opening animation finishes
      // so the opened boardroom stays visible before the next gesture advances.
      if (performance.now() - roomSettledAtRef.current < 550) {
        wheelGestureActiveRef.current = true;
        releaseWheelGestureWhenIdle();
        return;
      }

      if (stageRef.current === 'lounge' && e.deltaY >= 4) {
        wheelGestureActiveRef.current = true;
        releaseWheelGestureWhenIdle();
        enterRoom();
        return;
      }

      if (stageRef.current === 'room') {
        if (e.deltaY >= 6) {
          wheelGestureActiveRef.current = true;
          releaseWheelGestureWhenIdle();
          onExploreMore?.();
        } else if (e.deltaY <= -6) {
          wheelGestureActiveRef.current = true;
          releaseWheelGestureWhenIdle();
          returnToLounge();
        }
      }
    };

    const handleTouchStart = (e) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e) => {
      if (
        stageRef.current === 'animating' ||
        (window.scrollY <= 4 && ['lounge', 'room'].includes(stageRef.current))
      ) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;

      if (stageRef.current === 'lounge' && deltaY > 20) {
        enterRoom();
      } else if (stageRef.current === 'room' && window.scrollY <= 4 && deltaY > 24) {
        onExploreMore?.();
      } else if (stageRef.current === 'room' && window.scrollY <= 4 && deltaY < -24) {
        returnToLounge();
      }
    };

    const handleKeyDown = (e) => {
      if (stageRef.current === 'animating') {
        if (['ArrowDown', 'PageDown', 'Space'].includes(e.code) && !timelineRef.current?.reversed()) {
          e.preventDefault();
        }
        return;
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (stageRef.current === 'lounge' && ['ArrowDown', 'PageDown', 'Space'].includes(e.code)) {
        e.preventDefault();
        enterRoom();
      } else if (stageRef.current === 'room' && window.scrollY <= 4 && ['ArrowDown', 'PageDown', 'Space'].includes(e.code)) {
        e.preventDefault();
        onExploreMore?.();
      } else if (stageRef.current === 'room' && window.scrollY <= 4 && ['ArrowUp', 'PageUp'].includes(e.code)) {
        e.preventDefault();
        returnToLounge();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(wheelQuietTimeout);
      wheelGestureActiveRef.current = false;
    };
  }, [enterRoom, onExploreMore, returnToLounge]);

  const renderArchSvg = (maskId, featherId) => (
    <svg
      viewBox="0 0 1376 768"
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <filter
          id={featherId}
          x="-48"
          y="-48"
          width="1472"
          height="864"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={ARCH_EDGE_FEATHER} />
        </filter>
        <mask id={maskId}>
          <rect x="0" y="0" width="1376" height="768" fill="white" />
          <path d={ARCH_CUTOUT_PATH} fill="black" filter={`url(#${featherId})`} />
        </mask>
      </defs>
      <image
        href="/images/archway-entry.jpg"
        x="0"
        y="0"
        width="1376"
        height="768"
        mask={`url(#${maskId})`}
      />
    </svg>
  );

  return (
    <section
      id="hero-arch"
      ref={sectionRef}
      aria-label="SpaceFlow architectural lounge entrance"
      className="sf-deck-layer sf-deck-layer--hero"
      style={{ background: 'var(--sf-canvas)' }}
    >
      {/* Layer 1: Boardroom behind the untouched archway */}
      <div ref={bgRef} className="absolute inset-0 z-[1]">
        <div ref={interiorClipRef} className="arch-interior-clip">
          <img
            ref={interiorImageRef}
            src="/assets/spaces/the-boardroom.jpg"
            alt="Contemporary architectural boardroom with warm ivory walls, cocoa-toned chairs, a pale travertine table, and clay pendant lighting"
            className="block h-full w-full object-cover object-center"
            fetchPriority="high"
          />
          <div ref={interiorToneRef} aria-hidden="true" className="arch-interior-tone" />
        </div>
      </div>

      {/* Layer 2: Untouched archway split doors */}
      <div
        ref={frontRigRef}
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{ willChange: 'transform', transformOrigin: '50% 48%' }}
      >
        <div
          ref={leftDoorRef}
          className="absolute top-0 left-0 h-full w-1/2 overflow-hidden"
          style={{ willChange: 'transform' }}
        >
          <div className="absolute top-0 left-0 h-full w-[200%]">{renderArchSvg(leftMaskId, leftFeatherId)}</div>
        </div>
        <div
          ref={rightDoorRef}
          className="absolute top-0 right-0 h-full w-1/2 overflow-hidden"
          style={{ willChange: 'transform' }}
        >
          <div className="absolute top-0 left-[-100%] h-full w-[200%]">{renderArchSvg(rightMaskId, rightFeatherId)}</div>
        </div>
      </div>

      {/* Layer 3: Clean, unobstructed initial hero typography (no card/box background) */}
      <div
        ref={introCopyRef}
        className="arch-intro-copy pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center px-6 text-center"
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="relative z-[1] max-w-2xl">
          <h1
            className="text-balance font-extrabold leading-[1.04] tracking-[-0.04em]"
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.85rem)',
              color: 'var(--sf-teal)',
              textShadow: '0 2px 24px rgb(var(--sf-surface-rgb) / 0.92)',
            }}
          >
            Reserve rooms and desks with clarity
          </h1>
          <p
            className="mx-auto mt-4 max-w-lg text-sm font-medium leading-6 sm:text-base sm:leading-7"
            style={{
              color: 'var(--sf-teal)',
              textShadow: '0 1px 18px rgb(var(--sf-surface-rgb) / 0.95)',
            }}
          >
            Schedule meeting rooms, shared desks, and organization resources in one unified booking system.
          </p>
        </div>
      </div>

      {/* Scrim for revealed boardroom */}
      <div
        ref={roomScrimRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          opacity: 0,
          willChange: 'opacity',
          background:
            'radial-gradient(ellipse at center, rgb(var(--sf-ink-rgb) / 0.56) 0%, rgb(var(--sf-ink-rgb) / 0.34) 55%, rgb(var(--sf-deep-rgb) / 0.68) 100%)',
        }}
      />

      {/* Revealed boardroom typography */}
      <div className="pointer-events-none absolute inset-0 z-[4] flex flex-col items-center justify-center px-6 text-center">
        <div className="mx-auto max-w-3xl">
          <h2
            ref={headingRef}
            className="text-balance font-extrabold leading-[1.06] tracking-[-0.035em]"
            style={{
              fontSize: 'clamp(2.1rem, 5vw, 3.9rem)',
              color: 'var(--sf-surface)',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            Built around how your team meets.
          </h2>
          <p
            ref={subtextRef}
            className="mx-auto mt-4 max-w-xl text-sm leading-6 sm:text-base sm:leading-7"
            style={{ color: 'rgb(var(--sf-surface-rgb) / 0.9)', opacity: 0, willChange: 'transform, opacity' }}
          >
            See real-time room availability, seating capacity, and approval requirements before you book.
          </p>
          <div
            ref={ctaRef}
            className={`${stage === 'room' ? 'pointer-events-auto' : 'pointer-events-none'} mt-7 flex justify-center`}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
          >
            <button
              type="button"
              onClick={onExploreMore}
              className="sf-copper-pill-btn"
            >
              <span>Explore More</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Separate room reveal from the following page scroll. */}
      <button
        ref={scrollHintRef}
        type="button"
        onClick={enterRoom}
        aria-label="Scroll to open the meeting room"
        className="absolute bottom-6 left-1/2 z-[5] -translate-x-1/2 text-center"
        style={{ willChange: 'transform, opacity' }}
      >
        <span
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] shadow-sm"
          style={{
            background: 'rgb(var(--sf-surface-rgb) / 0.94)',
            color: 'var(--brand-deep)',
            border: '1px solid rgb(var(--sf-ink-rgb) / 0.14)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span className="h-2 w-2 rounded-full bg-[var(--vibrant-accent)]" aria-hidden="true" />
          Scroll to open
        </span>
        <ChevronDown
          className="scroll-hint-chevron mx-auto mt-1.5 h-5 w-5"
          style={{ color: 'var(--brand-deep)' }}
          aria-hidden="true"
        />
      </button>
    </section>
  );
}
