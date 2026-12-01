import { useCallback, useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown, ArrowRight } from 'lucide-react';

const ARCH_CUTOUT_PATH = 'M 384 694 L 384 285 A 304 203 0 0 1 992 285 L 992 694 Z';
const ARCH_VIEWBOX = { width: 1376, height: 768 };
const ARCH_OPENING = { x: 384, y: 82, width: 608, height: 612, radiusX: 304, radiusY: 203 };
// Interior clip extends this far (viewBox units) beyond the cutout so no seam shows.
const ARCH_BLEED = 18;
// A wider feather lets the room tone carry into the upper inner arch on both sides.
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
        gsap.set(interiorToneRef.current, { opacity: 0.08 });
        gsap.set(bgRef.current, { opacity: 0 });
        gsap.set(interiorClipRef.current, FULL_STAGE_CLIP);
        gsap.set(roomScrimRef.current, { opacity: 0 });
        gsap.set([headingRef.current, subtextRef.current, ctaRef.current], { opacity: 0, y: 0 });

        gsap.to(bgRef.current, { opacity: 1, duration: 0.8, ease: 'power2.out' });
        gsap.to(roomScrimRef.current, { opacity: 1, duration: 0.8, ease: 'power2.out' });
        gsap.to([headingRef.current, subtextRef.current, ctaRef.current], {
          opacity: 1,
          duration: 0.6,
          stagger: 0.15,
          ease: 'power2.out',
        });
        return;
      }

      gsap.set(interiorImageRef.current, { scale: 1.15, filter: 'blur(2px)' });
      gsap.set(interiorToneRef.current, { opacity: 0.2 });
      gsap.set(interiorClipRef.current, getArchClipGeometry());
      gsap.set(frontRigRef.current, { scale: 1, transformOrigin: '50% 48%' });
      gsap.set(leftDoorRef.current, { xPercent: 0 });
      gsap.set(rightDoorRef.current, { xPercent: 0 });
      gsap.set(roomScrimRef.current, { opacity: 0 });
      gsap.set([headingRef.current, subtextRef.current, ctaRef.current], { opacity: 0, y: 30 });

      gsap.fromTo(section, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' });
      gsap.fromTo(
        introCopyRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.12, ease: 'power2.out' },
      );
      gsap.fromTo(
        scrollHintRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.22, ease: 'power2.out' },
      );

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          stageRef.current = 'room';
          setStage('room');
        },
        onReverseComplete: () => {
          stageRef.current = 'lounge';
          setStage('lounge');
        },
      });

      tl.to(introCopyRef.current, { opacity: 0, y: -18, duration: 0.28, ease: 'power2.out' }, 0)
        .to(scrollHintRef.current, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 0)
        .to(frontRigRef.current, { scale: 1.75, duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(interiorClipRef.current, { ...FULL_STAGE_CLIP, duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(interiorImageRef.current, { scale: 1, filter: 'blur(0px)', duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(interiorToneRef.current, { opacity: 0.06, duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(leftDoorRef.current, { xPercent: -100, duration: 0.45, ease: 'power2.inOut' }, 0.48)
        .to(rightDoorRef.current, { xPercent: 100, duration: 0.45, ease: 'power2.inOut' }, 0.48)
        .to(interiorImageRef.current, { scale: 1.05, duration: 0.45, ease: 'power1.inOut' }, 0.48)
        .to(roomScrimRef.current, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.88)
        .to(headingRef.current, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.95)
        .to(subtextRef.current, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 1.10)
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 1.25);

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
  }, [getArchClipGeometry]);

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

    const handleWheel = (e) => {
      if (stageRef.current === 'animating') {
        e.preventDefault();
        return;
      }
      if (stageRef.current === 'lounge' && window.scrollY <= 4) {
        if (e.deltaY > 6) {
          e.preventDefault();
          enterRoom();
        } else if (e.deltaY < 0) {
          e.preventDefault();
        }
        return;
      }
      if (stageRef.current === 'room' && window.scrollY <= 4 && e.deltaY < -8) {
        e.preventDefault();
        returnToLounge();
      }
    };

    const handleTouchStart = (e) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e) => {
      if (stageRef.current === 'animating' || (stageRef.current === 'lounge' && window.scrollY <= 4)) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e) => {
      if (touchStartYRef.current === null || stageRef.current === 'animating') return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;

      if (stageRef.current === 'lounge' && deltaY > 24) {
        enterRoom();
      } else if (stageRef.current === 'room' && window.scrollY <= 4 && deltaY < -28) {
        returnToLounge();
      }
    };

    const handleKeyDown = (e) => {
      if (stageRef.current === 'animating') return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (stageRef.current === 'lounge' && ['ArrowDown', 'PageDown', 'Space'].includes(e.code)) {
        e.preventDefault();
        enterRoom();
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
    };
  }, [enterRoom, returnToLounge]);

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
      className="relative isolate block m-0 h-[100svh] min-h-screen w-full overflow-hidden border-0 p-0"
      style={{
        height: '100svh',
        minHeight: '100vh',
        width: '100%',
        margin: 0,
        padding: 0,
        border: 0,
        display: 'block',
        background: '#EDE8DF',
      }}
    >
      <div ref={bgRef} className="absolute inset-0 z-[1]" style={{ background: 'transparent' }}>
        <div ref={interiorClipRef} className="arch-interior-clip">
          <img
            ref={interiorImageRef}
            src="/images/workspace-hero.jpg"
            alt="Sunlit meeting room with green wall, long white table, green chairs, plants, and glass windows"
            className="block h-full w-full object-cover object-center"
          />
          <div
            ref={interiorToneRef}
            aria-hidden="true"
            className="arch-interior-tone"
          />
        </div>
      </div>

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

      <div
        ref={introCopyRef}
        className="pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center px-6 text-center"
        style={{ willChange: 'transform, opacity' }}
      >
        <div
          className="max-w-2xl rounded-3xl px-6 py-7 sm:px-10 sm:py-9"
          style={{
            background: 'linear-gradient(155deg, rgba(247,248,244,0.88) 0%, rgba(232,238,228,0.68) 100%)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            border: '1px solid rgba(255,255,255,0.82)',
            boxShadow: '0 24px 56px -14px rgba(22,43,34,0.18)',
          }}
        >
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]"
            style={{
              background: 'rgba(255,255,255,0.76)',
              borderColor: 'var(--sf-sage-line)',
              color: 'var(--sf-forest)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--sf-forest)' }} />
            SpaceFlow · Workspace Scheduling
          </span>
          <h2
            className="mt-5 text-balance font-bold leading-[1.04] tracking-[-0.04em]"
            style={{ fontSize: 'clamp(2rem, 4.8vw, 3.6rem)', color: 'var(--sf-navy)' }}
          >
            Make room for your best work.
          </h2>
          <p
            className="mx-auto mt-4 max-w-lg text-sm leading-6 sm:text-base sm:leading-7"
            style={{ color: 'var(--sf-ink-muted)' }}
          >
            Reserve meeting rooms, shared desks, and workspace resources managed by your organization.
          </p>
        </div>
      </div>

      <div
        ref={roomScrimRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          opacity: 0,
          willChange: 'opacity',
          background:
            'radial-gradient(ellipse at center, rgba(16, 28, 22, 0.5) 0%, rgba(16, 28, 22, 0.3) 55%, rgba(16, 28, 22, 0.58) 100%)',
        }}
      />

      <div className="pointer-events-none absolute inset-0 z-[4] flex flex-col items-center justify-center px-6 text-center">
        <div className="mx-auto max-w-3xl">
          <h1
            ref={headingRef}
            className="text-balance font-bold leading-[1.06] tracking-[-0.03em] text-white drop-shadow-sm"
            style={{
              fontSize: 'clamp(2.1rem, 5vw, 3.9rem)',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            Step inside your workspace.
          </h1>
          <p
            ref={subtextRef}
            className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/90 sm:text-base sm:leading-7"
            style={{ opacity: 0, willChange: 'transform, opacity' }}
          >
            Reserve meeting rooms, shared desks, and collaborative spaces built around your team&apos;s rhythm.
          </p>
          <div
            ref={ctaRef}
            className={`${stage === 'room' ? 'pointer-events-auto' : 'pointer-events-none'} mt-7 flex justify-center`}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
          >
            <button
              type="button"
              onClick={onExploreMore}
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#1E2A24] shadow-xl transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>Explore More</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <button
        ref={scrollHintRef}
        type="button"
        onClick={enterRoom}
        aria-label="Scroll to enter architectural lounge"
        className="absolute bottom-6 left-1/2 z-[5] -translate-x-1/2 text-center"
        style={{ willChange: 'transform, opacity' }}
      >
        <span
          className="inline-block rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{
            background: 'rgba(247, 248, 244, 0.9)',
            color: 'var(--sf-forest, #203D30)',
            backdropFilter: 'blur(8px)',
          }}
        >
          Scroll to enter
        </span>
        <ChevronDown
          className="scroll-hint-chevron mx-auto mt-1.5 h-5 w-5"
          style={{ color: 'var(--sf-forest, #203D30)' }}
          aria-hidden="true"
        />
      </button>
    </section>
  );
}
