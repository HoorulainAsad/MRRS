import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  HelpCircle,
  MapPin,
  Minimize2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';
import {
  answerGuideQuestion,
  getAccessibleSections,
} from './guideWalkthroughs';

function CharacterSvg({ state = 'idle', facing = 'left', reduceMotion = false }) {
  const isWalking = !reduceMotion && (state === 'walking' || state === 'returning');
  const isGreeting = !reduceMotion && state === 'greeting';
  const isPointing = state === 'pointing' || state === 'explaining';

  return (
    <motion.svg
      viewBox="0 0 84 98"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-20 w-[68px] select-none drop-shadow-sm"
      style={{ transform: facing === 'right' ? 'scaleX(-1)' : undefined }}
      animate={
        reduceMotion
          ? undefined
          : state === 'idle' || state === 'explaining'
            ? { y: [0, -2.5, 0] }
            : isWalking
              ? { y: [0, -4, 0, -4, 0] }
              : undefined
      }
      transition={{ duration: isWalking ? 0.55 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="42" cy="93" rx="18" ry="3.5" fill="var(--brand-deep)" fillOpacity="0.18" />

      {/* Left leg */}
      <motion.rect
        x="31"
        y="68"
        width="8"
        height="19"
        rx="4"
        fill="var(--brand-deep)"
        style={{ originX: '35px', originY: '68px' }}
        animate={isWalking ? { rotate: [-22, 22, -22] } : { rotate: 0 }}
        transition={{ duration: 0.5, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
      />
      {/* Right leg */}
      <motion.rect
        x="45"
        y="68"
        width="8"
        height="19"
        rx="4"
        fill="var(--brand-primary)"
        style={{ originX: '49px', originY: '68px' }}
        animate={isWalking ? { rotate: [22, -22, 22] } : { rotate: 0 }}
        transition={{ duration: 0.5, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
      />

      {/* Torso (porcelain coat with vibrant yellow & petrol accents) */}
      <rect
        x="24"
        y="42"
        width="36"
        height="30"
        rx="13"
        fill="var(--surface)"
        stroke="var(--brand-primary)"
        strokeWidth="2.5"
      />
      {/* Vibrant yellow collar trim */}
      <path
        d="M32 43.5H52"
        stroke="var(--accent-yellow)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Coral & yellow chest pins */}
      <circle cx="50" cy="54" r="3.6" fill="var(--vibrant-accent)" />
      <rect x="31" y="52.5" width="12" height="3.2" rx="1.6" fill="var(--accent-yellow)" />

      {/* Left arm (waves in greeting, points in pointing/explaining) */}
      <motion.g
        style={{ originX: '24px', originY: '48px' }}
        animate={
          isGreeting
            ? { rotate: [0, 38, 12, 38, 0] }
            : isPointing
              ? { rotate: 52 }
              : isWalking
                ? { rotate: [-18, 18, -18] }
                : { rotate: 0 }
        }
        transition={{
          duration: isGreeting ? 1.1 : isWalking ? 0.5 : 0.25,
          repeat: isGreeting || isWalking ? Infinity : 0,
          ease: 'easeInOut',
        }}
      >
        <rect x="14" y="46" width="10" height="19" rx="5" fill="var(--brand-primary)" />
        <circle cx="19" cy="63" r="3" fill="var(--accent-yellow)" />
      </motion.g>

      {/* Right arm */}
      <motion.g
        style={{ originX: '60px', originY: '48px' }}
        animate={isWalking ? { rotate: [18, -18, 18] } : { rotate: 0 }}
        transition={{ duration: 0.5, repeat: isWalking ? Infinity : 0, ease: 'easeInOut' }}
      >
        <rect x="60" y="46" width="10" height="19" rx="5" fill="var(--brand-deep)" />
        <circle cx="65" cy="63" r="3" fill="var(--brand-soft)" />
      </motion.g>

      {/* Antenna with subtle botanical leaf & yellow beacon */}
      <line x1="42" y1="11" x2="42" y2="18" stroke="var(--brand-primary)" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M42 14C46 10 51 10 53 13C50 16 45 16 42 14Z"
        fill="var(--success)"
      />
      <circle cx="42" cy="8.5" r="3.8" fill="var(--accent-yellow)" stroke="var(--brand-deep)" strokeWidth="1.2" />

      {/* Head */}
      <rect
        x="21"
        y="17"
        width="42"
        height="27"
        rx="12.5"
        fill="var(--surface)"
        stroke="var(--brand-primary)"
        strokeWidth="2.5"
      />
      {/* Visor */}
      <rect x="26" y="22.5" width="32" height="15.5" rx="7.75" fill="var(--brand-deep)" />

      {/* Expressive blinking eyes with vibrant yellow glow */}
      <motion.g
        style={{ originX: '42px', originY: '30px' }}
        animate={reduceMotion ? undefined : { scaleY: [1, 1, 0.12, 1, 1] }}
        transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }}
      >
        <circle cx="35" cy="30" r="2.8" fill="var(--accent-yellow)" />
        <circle cx="49" cy="30" r="2.8" fill="var(--accent-yellow)" />
      </motion.g>
    </motion.svg>
  );
}

const GUIDE_EDGE = 12;
const GUIDE_TARGET_GAP = 14;

function findGuideTarget(targetId) {
  const targets = Array.from(document.querySelectorAll('[data-guide-id]'))
    .filter((element) => element.dataset.guideId === targetId);
  return targets.find((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }) || targets[0] || null;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function areRectsEqual(first, second) {
  return first && Object.keys(second).every((key) => Math.abs(first[key] - second[key]) < 0.5);
}

function getGuidePlacement(targetRect, viewport, guideSize, narrowViewport) {
  const width = Math.min(guideSize.width, Math.max(0, viewport.width - GUIDE_EDGE * 2));
  const height = Math.min(guideSize.height, Math.max(0, viewport.height - GUIDE_EDGE * 2));
  const maxLeft = Math.max(GUIDE_EDGE, viewport.width - width - GUIDE_EDGE);
  const maxTop = Math.max(GUIDE_EDGE, viewport.height - height - GUIDE_EDGE);

  if (!targetRect) {
    return {
      x: maxLeft,
      y: maxTop,
      side: 'docked',
      avatarAtRight: false,
    };
  }

  const centerX = targetRect.left + targetRect.width / 2;
  const centerY = targetRect.top + targetRect.height / 2;
  const preferredSide = centerX > viewport.width / 2 ? 'left' : 'right';
  const candidates = [
    ...(narrowViewport ? [] : [
      { side: 'left', x: targetRect.left - width - GUIDE_TARGET_GAP, y: centerY - height / 2 },
      { side: 'right', x: targetRect.right + GUIDE_TARGET_GAP, y: centerY - height / 2 },
    ]),
    { side: 'top', x: centerX - width / 2, y: targetRect.top - height - GUIDE_TARGET_GAP },
    { side: 'bottom', x: centerX - width / 2, y: targetRect.bottom + GUIDE_TARGET_GAP },
  ].map((candidate) => {
    const x = clamp(candidate.x, GUIDE_EDGE, maxLeft);
    const y = clamp(candidate.y, GUIDE_EDGE, maxTop);
    const overlapWidth = Math.max(0, Math.min(x + width, targetRect.right) - Math.max(x, targetRect.left));
    const overlapHeight = Math.max(0, Math.min(y + height, targetRect.bottom) - Math.max(y, targetRect.top));
    const priority = candidate.side === preferredSide ? 0 : candidate.side === 'left' || candidate.side === 'right' ? 1 : 2;
    return {
      ...candidate,
      x,
      y,
      overlap: overlapWidth * overlapHeight,
      priority,
    };
  });

  candidates.sort((a, b) => a.overlap - b.overlap || a.priority - b.priority);
  const placement = candidates[0];
  const avatarWidth = Math.min(110, width);
  const avatarAtRight = placement.side === 'left' ||
    (placement.side !== 'right' && Math.abs(placement.x + width - avatarWidth / 2 - centerX) <
      Math.abs(placement.x + avatarWidth / 2 - centerX));
  const avatarCenterX = avatarAtRight
    ? placement.x + width - avatarWidth / 2
    : placement.x + avatarWidth / 2;

  return {
    x: placement.x,
    y: placement.y,
    side: placement.side,
    avatarAtRight,
    facing: centerX >= avatarCenterX ? 'right' : 'left',
  };
}

export function GuideCharacter({ initialState = 'greeting', onOpenMobileNavigation, onCloseMobileNavigation }) {
  const reduceMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const { session } = useSession();

  const [state, setState] = useState(initialState); // idle | greeting | walking | pointing | explaining | returning | minimized
  const [panelView, setPanelView] = useState('home'); // home | help | explore | goto | answer
  const [questionInput, setQuestionInput] = useState('');
  const [answerState, setAnswerState] = useState(null); // { query, reply, matchedSection, offerTour, suggestNavigate }
  const [activeWalkthrough, setActiveWalkthrough] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [lastGuideTargetRect, setLastGuideTargetRect] = useState(null);
  const [guideSize, setGuideSize] = useState({ width: 430, height: 520 });
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const guideRef = useRef(null);

  const isMinimized = state === 'minimized';
  const isNarrowViewport = viewport.width < 640;
  const accessibleSections = useMemo(() => getAccessibleSections(session), [session]);
  const currentStep = activeWalkthrough?.steps?.[stepIndex] || null;
  const effectiveTargetRect = activeWalkthrough && currentStep ? targetRect : null;
  const placementTargetRect = activeWalkthrough
    ? effectiveTargetRect || lastGuideTargetRect
    : null;
  const guidePlacement = useMemo(
    () => getGuidePlacement(placementTargetRect, viewport, guideSize, isNarrowViewport),
    [guideSize, isNarrowViewport, placementTargetRect, viewport],
  );

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    if (isMinimized) return undefined;
    const element = guideRef.current;
    if (!element) return undefined;

    const measure = () => {
      const nextSize = { width: element.offsetWidth, height: element.offsetHeight };
      if (!nextSize.width || !nextSize.height) return;
      setGuideSize((previous) => (
        previous.width === nextSize.width && previous.height === nextSize.height
          ? previous
          : nextSize
      ));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isMinimized]);

  // Re-measure target element whenever walkthrough step or route changes
  // Note: AppShell uses AnimatePresence mode="wait" (~220ms), so also re-measure after transition settles
  const locateTarget = useCallback((ensureVisible = false) => {
    if (!currentStep?.targetId) {
      setTargetRect(null);
      return;
    }
    const el = findGuideTarget(currentStep.targetId);
    if (!el) {
      setTargetRect(null);
      return;
    }
    let rect = el.getBoundingClientRect();
    const topInset = 88;
    const bottomInset = Math.min(128, viewport.height * 0.24);
    if (
      ensureVisible === true &&
      typeof el.scrollIntoView === 'function' &&
      (rect.top < topInset ||
        rect.bottom > viewport.height - bottomInset ||
        rect.left < 4 ||
        rect.right > viewport.width - 4)
    ) {
      const targetFitsHorizontally = rect.width <= viewport.width - 8;
      el.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center',
        inline: targetFitsHorizontally ? 'center' : 'nearest',
      });
      rect = el.getBoundingClientRect();
    }

    const left = Math.max(4, Math.min(viewport.width - 4, rect.left));
    const top = Math.max(4, Math.min(viewport.height - 4, rect.top));
    const right = Math.max(left, Math.min(viewport.width - 4, rect.right));
    const bottom = Math.max(top, Math.min(viewport.height - 4, rect.bottom));
    const nextRect = {
      top,
      left,
      width: right - left,
      height: bottom - top,
      right,
      bottom,
    };
    setLastGuideTargetRect((previous) => (
      areRectsEqual(previous, nextRect) ? previous : nextRect
    ));
    setTargetRect((previous) => {
      return areRectsEqual(previous, nextRect) ? previous : nextRect;
    });
  }, [currentStep, reduceMotion, viewport.height, viewport.width]);

  useEffect(() => {
    if (!activeWalkthrough || !currentStep) {
      return undefined;
    }

    const targetObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => locateTarget());
    const targetMutationObserver = typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(() => {
        if (observeTarget()) {
          targetMutationObserver.disconnect();
          locateTarget(true);
        }
      });
    const observeTarget = () => {
      const target = findGuideTarget(currentStep.targetId);
      if (target && targetObserver) {
        targetObserver.disconnect();
        targetObserver.observe(target);
      }
      return target;
    };
    const refreshTarget = () => {
      locateTarget();
      if (!observeTarget() && targetMutationObserver) {
        targetMutationObserver.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-guide-id'],
        });
      }
    };
    let autoScrollTimer;
    let isAutoScrolling = false;
    const handleScroll = () => {
      const target = findGuideTarget(currentStep.targetId);
      if (target) {
        const rect = target.getBoundingClientRect();
        const targetFitsViewport =
          rect.width <= viewport.width - 8 &&
          rect.height <= viewport.height - 88 - Math.min(128, viewport.height * 0.24);
        const outsideComfortZone =
          rect.top < 88 ||
          rect.bottom > viewport.height - Math.min(128, viewport.height * 0.24) ||
          rect.left < 4 ||
          rect.right > viewport.width - 4;
        if (targetFitsViewport && outsideComfortZone && !isAutoScrolling) {
          isAutoScrolling = true;
          locateTarget(true);
          autoScrollTimer = window.setTimeout(() => {
            isAutoScrolling = false;
          }, 600);
          return;
        }
        if (!outsideComfortZone) {
          isAutoScrolling = false;
          window.clearTimeout(autoScrollTimer);
        }
      }
      locateTarget();
    };
    const raf = window.requestAnimationFrame(() => {
      locateTarget(true);
      refreshTarget();
    });
    const settleTimer = window.setTimeout(refreshTarget, 400);
    window.addEventListener('resize', refreshTarget);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.clearTimeout(autoScrollTimer);
      targetObserver?.disconnect();
      targetMutationObserver?.disconnect();
      window.removeEventListener('resize', refreshTarget);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [activeWalkthrough, currentStep, location.pathname, locateTarget, viewport.height, viewport.width]);

  const startSectionTour = (section) => {
    if (!section?.tourSteps?.length) return;
    const firstStep = section.tourSteps[0];
    setLastGuideTargetRect(null);
    setTargetRect(null);
    setActiveWalkthrough({
      id: section.id,
      title: section.title,
      steps: section.tourSteps,
    });
    setStepIndex(0);
    if (firstStep?.route && location.pathname !== firstStep.route) {
      navigate(firstStep.route);
    }
    if (firstStep.targetId?.startsWith('nav-') && viewport.width < 1024) {
      onOpenMobileNavigation?.();
    } else {
      onCloseMobileNavigation?.();
    }
    setState('pointing');
  };

  const goToStep = (nextIdx) => {
    if (!activeWalkthrough) return;
    const step = activeWalkthrough.steps[nextIdx];
    if (!step) return;
    setTargetRect(null);
    setStepIndex(nextIdx);
    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
    }
    if (step.targetId?.startsWith('nav-') && viewport.width < 1024) {
      onOpenMobileNavigation?.();
    } else {
      onCloseMobileNavigation?.();
    }
    setState('pointing');
  };

  const handleNext = () => {
    if (!activeWalkthrough) return;
    if (stepIndex < activeWalkthrough.steps.length - 1) {
      goToStep(stepIndex + 1);
    } else {
      endWalkthrough();
    }
  };

  const handleBack = () => {
    if (!activeWalkthrough || stepIndex === 0) return;
    goToStep(stepIndex - 1);
  };

  const endWalkthrough = useCallback(() => {
    setActiveWalkthrough(null);
    setStepIndex(0);
    setTargetRect(null);
    setPanelView('home');
    setAnswerState(null);
    setState('greeting');
    onCloseMobileNavigation?.();
  }, [onCloseMobileNavigation]);

  useEffect(() => {
    if (!activeWalkthrough) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        endWalkthrough();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeWalkthrough, endWalkthrough]);

  const handleAskQuestion = (rawText) => {
    const query = String(rawText ?? questionInput).trim();
    if (!query) return;
    const response = answerGuideQuestion(query, session);
    setAnswerState({ query, ...response });
    setPanelView('answer');
    setQuestionInput('');
    setState('explaining');
  };

  const handleOpenSection = (path) => {
    setActiveWalkthrough(null);
    setAnswerState(null);
    setPanelView('home');
    navigate(path);
    setState('idle');
  };

  if (state === 'minimized') {
    return (
      <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={() => {
            setPanelView('home');
            setAnswerState(null);
            setState('greeting');
          }}
          className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--brand-deep)] shadow-card transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)]"
          aria-label="Open SpaceFlow guide"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--accent-yellow)] text-[var(--accent-yellow-ink)]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>Guide</span>
        </button>
      </div>
    );
  }

  const isTouring = Boolean(activeWalkthrough);
  const avatarAtRight = isTouring && guidePlacement.avatarAtRight;
  const facing = guidePlacement.facing || 'left';
  const isPanelOpen =
    state === 'greeting' ||
    state === 'pointing' ||
    state === 'explaining' ||
    Boolean(activeWalkthrough);

  return (
    <>
      {/* Subtle highlight ring around active walkthrough target */}
      {activeWalkthrough && effectiveTargetRect ? (
        <div
          aria-hidden="true"
          data-guide-highlight
          className="pointer-events-none fixed z-[55] rounded-[14px] border-2 border-[var(--accent-yellow)] bg-[var(--accent-yellow)]/10 shadow-[0_0_0_9999px_rgba(15,23,42,0.22)] transition-all duration-300"
          style={{
            top: Math.max(4, effectiveTargetRect.top - 4),
            left: Math.max(4, effectiveTargetRect.left - 4),
            width: Math.max(
              0,
              Math.min(viewport.width - 4, effectiveTargetRect.right + 4) -
                Math.max(4, effectiveTargetRect.left - 4),
            ),
            height: Math.max(
              0,
              Math.min(viewport.height - 4, effectiveTargetRect.bottom + 4) -
                Math.max(4, effectiveTargetRect.top - 4),
            ),
          }}
        />
      ) : null}

      <motion.aside
        ref={guideRef}
        aria-label="SpaceFlow workspace guide"
        data-guide-placement={guidePlacement.side}
        className="pointer-events-none fixed left-0 top-0 z-[60]"
        initial={false}
        animate={{ x: guidePlacement.x, y: guidePlacement.y }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 82, damping: 22, mass: 0.85 }}
      >
        <div
          className={`relative flex ${
            isTouring
              ? isNarrowViewport
                ? 'flex-col items-stretch gap-2'
                : 'flex-row items-center gap-2'
              : 'flex-col items-end'
          }`}
        >
          <AnimatePresence>
            {isPanelOpen && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                className={`pointer-events-auto ${
                  isTouring
                    ? `relative max-h-[min(430px,calc(100dvh-24px))] overflow-x-hidden overflow-y-auto rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-lift ${
                      isNarrowViewport
                        ? 'max-h-[min(330px,calc(100dvh-140px))] w-[min(330px,calc(100vw-24px))]'
                        : 'w-[min(330px,calc(100vw-448px))]'
                    } ${
                      isNarrowViewport
                        ? guidePlacement.side === 'top' ? 'order-1' : 'order-2'
                        : avatarAtRight ? 'order-1' : 'order-2'
                    }`
                    : 'mb-2.5 max-h-[min(430px,calc(100dvh-140px))] w-[min(330px,calc(100vw-32px))] overflow-y-auto rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-lift'
                }`}
              >
                {isTouring ? (
                  <span
                    aria-hidden="true"
                    className={`absolute h-3 w-3 rotate-45 border-[var(--border)] bg-[var(--surface)] ${
                      isNarrowViewport
                        ? guidePlacement.side === 'top'
                          ? 'bottom-1.5 left-1/2 border-b border-r'
                          : 'left-1/2 top-1.5 border-l border-t'
                        : `top-1/2 -translate-y-1/2 ${
                          avatarAtRight
                            ? 'right-1.5 border-r border-t'
                            : 'left-1.5 border-b border-l'
                        }`
                    }`}
                  />
                ) : null}
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--accent-yellow)] text-[var(--accent-yellow-ink)]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {activeWalkthrough ? currentStep?.title : 'SpaceFlow Guide'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveWalkthrough(null);
                      setAnswerState(null);
                      setPanelView('home');
                      setState('minimized');
                      onCloseMobileNavigation?.();
                    }}
                    aria-label="Close guide"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-pale)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Active Tour View */}
                {activeWalkthrough && currentStep ? (
                  <>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
                      {currentStep.explanation}
                    </p>
                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                      <span className="text-xs font-semibold text-[var(--text-muted)]">
                        Step {stepIndex + 1} of {activeWalkthrough.steps.length}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {stepIndex > 0 ? (
                          <button
                            type="button"
                            onClick={handleBack}
                            className="inline-flex items-center gap-1 rounded-[9px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--brand-pale)]"
                          >
                            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                            Back
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={endWalkthrough}
                          className="rounded-[9px] px-2 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--brand-pale)]"
                        >
                          End
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex items-center gap-1 rounded-[9px] bg-[var(--accent-yellow)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-yellow-ink)] hover:bg-[var(--accent-yellow-hover)]"
                        >
                          {stepIndex < activeWalkthrough.steps.length - 1 ? 'Next' : 'Done'}
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Home / Greeting View */}
                    {panelView === 'home' && (
                      <>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
                          Hi! Welcome to SpaceFlow. How can I help you today?
                        </p>
                        <div className="mt-3 flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPanelView('help')}
                            className="flex items-center justify-between rounded-[11px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <HelpCircle className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                              Need help with something?
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPanelView('explore')}
                            className="flex items-center justify-between rounded-[11px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Compass className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                              Explore dashboard features
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPanelView('goto')}
                            className="flex items-center justify-between rounded-[11px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                              Take me to a section
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}

                    {/* Help View */}
                    {panelView === 'help' && (
                      <div className="mt-2.5">
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          Ask a question below in your own words, or tap a common question:
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {[
                            'How do I book a room?',
                            'Where are my reservations?',
                            ...(accessibleSections.some((s) => s.id === 'audit-logs')
                              ? ['What are Audit Logs?']
                              : []),
                            ...(accessibleSections.some((s) => s.id === 'approvals')
                              ? ['How do approvals work?']
                              : []),
                          ].map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => handleAskQuestion(prompt)}
                              className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)]"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setPanelView('home')}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                          Back to options
                        </button>
                      </div>
                    )}

                    {/* Explore Features View */}
                    {panelView === 'explore' && (
                      <div className="mt-2.5">
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          Pick any section to see what it does or start a quick guided tour:
                        </p>
                        <div className="mt-2.5 flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-0.5">
                          {accessibleSections.map((section) => (
                            <div
                              key={section.id}
                              className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--background)] px-2.5 py-2"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setAnswerState({
                                    query: section.title,
                                    reply: section.plainSummary,
                                    matchedSection: section,
                                    offerTour: true,
                                  });
                                  setPanelView('answer');
                                }}
                                className="min-w-0 flex-1 text-left text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                              >
                                {section.title}
                              </button>
                              <button
                                type="button"
                                onClick={() => startSectionTour(section)}
                                className="shrink-0 rounded-md bg-[var(--accent-yellow)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-yellow-ink)] hover:bg-[var(--accent-yellow-hover)]"
                              >
                                Tour
                              </button>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setPanelView('home')}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                          Back to options
                        </button>
                      </div>
                    )}

                    {/* Take Me To A Section View */}
                    {panelView === 'goto' && (
                      <div className="mt-2.5">
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          Choose a section to open right away:
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {accessibleSections.map((section) => (
                            <button
                              key={section.id}
                              type="button"
                              onClick={() => handleOpenSection(section.path)}
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)]"
                            >
                              {section.title}
                              <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setPanelView('home')}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                          Back to options
                        </button>
                      </div>
                    )}

                    {/* Natural Language Answer View */}
                    {panelView === 'answer' && answerState && (
                      <div className="mt-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                          {answerState.query}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                          {answerState.reply}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          {answerState.offerTour && answerState.matchedSection && (
                            <button
                              type="button"
                              onClick={() => startSectionTour(answerState.matchedSection)}
                              className="inline-flex items-center gap-1 rounded-[9px] bg-[var(--accent-yellow)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-yellow-ink)] hover:bg-[var(--accent-yellow-hover)]"
                            >
                              Tour {answerState.matchedSection.title}
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                          {answerState.matchedSection && (
                            <button
                              type="button"
                              onClick={() => handleOpenSection(answerState.matchedSection.path)}
                              className="inline-flex items-center gap-1 rounded-[9px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--brand-pale)]"
                            >
                              Go to {answerState.matchedSection.title}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setAnswerState(null);
                              setPanelView('home');
                            }}
                            className="rounded-[9px] px-2 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--brand-pale)]"
                          >
                            Menu
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Freeform Natural Language Question Input */}
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleAskQuestion();
                      }}
                      className="mt-3 flex items-center gap-1.5 border-t border-[var(--border)] pt-3"
                    >
                      <input
                        type="text"
                        value={questionInput}
                        onChange={(event) => setQuestionInput(event.target.value)}
                        placeholder="Ask a question..."
                        aria-label="Ask SpaceFlow guide a question"
                        className="h-9 min-w-0 flex-1 rounded-[10px] border border-[var(--border)] bg-[var(--background)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--brand-primary)] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!questionInput.trim()}
                        aria-label="Send question"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[var(--brand-primary)] text-white transition-colors hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </form>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`pointer-events-auto flex items-end gap-1.5 ${
              isTouring
                ? isNarrowViewport
                  ? guidePlacement.side === 'top' ? 'order-2 self-end' : 'order-1 self-start'
                  : avatarAtRight ? 'order-2' : 'order-1'
                : ''
            }`}
            style={isTouring && isNarrowViewport && effectiveTargetRect
              ? {
                marginLeft: clamp(
                  effectiveTargetRect.left + effectiveTargetRect.width / 2 -
                    guidePlacement.x - 55,
                  0,
                  Math.max(0, guideSize.width - 110),
                ),
              }
              : undefined}
          >
            <button
              type="button"
              onClick={() => {
                setActiveWalkthrough(null);
                setAnswerState(null);
                setPanelView('home');
                setState('minimized');
                onCloseMobileNavigation?.();
              }}
              aria-label="Minimize SpaceFlow guide"
              title="Minimize guide"
              className="mb-1 grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] shadow-soft transition-colors hover:border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow-soft)] hover:text-[var(--brand-deep)]"
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeWalkthrough) {
                  endWalkthrough();
                } else {
                  setPanelView('home');
                  setAnswerState(null);
                  setState((prev) => (prev === 'idle' ? 'greeting' : 'idle'));
                }
              }}
              aria-label="Toggle SpaceFlow guide"
              className="rounded-full p-1 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <CharacterSvg
                state={state}
                facing={facing}
                reduceMotion={reduceMotion}
              />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
