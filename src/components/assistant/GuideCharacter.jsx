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

export function GuideCharacter({ initialState = 'greeting' }) {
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
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const isCompactViewport = viewport.width < 1024;
  const accessibleSections = useMemo(() => getAccessibleSections(session), [session]);
  const currentStep = activeWalkthrough?.steps?.[stepIndex] || null;
  const walkTimerRef = useRef(null);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => () => window.clearTimeout(walkTimerRef.current), []);

  // Re-measure target element whenever walkthrough step or route changes
  // Note: AppShell uses AnimatePresence mode="wait" (~220ms), so also re-measure after transition settles
  const locateTarget = useCallback(() => {
    if (!currentStep?.targetId) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(`[data-guide-id="${currentStep.targetId}"]`);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setTargetRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      right: rect.right,
      bottom: rect.bottom,
    });
  }, [currentStep]);

  useEffect(() => {
    if (!activeWalkthrough || !currentStep) {
      return undefined;
    }

    const raf = window.requestAnimationFrame(() => locateTarget());
    const settleTimer = window.setTimeout(() => locateTarget(), 280);
    window.addEventListener('resize', locateTarget);
    window.addEventListener('scroll', locateTarget, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', locateTarget);
      window.removeEventListener('scroll', locateTarget, true);
    };
  }, [activeWalkthrough, currentStep, location.pathname, locateTarget]);

  const effectiveTargetRect = activeWalkthrough && currentStep ? targetRect : null;

  const startSectionTour = (section) => {
    if (!section?.tourSteps?.length) return;
    const firstStep = section.tourSteps[0];
    setActiveWalkthrough({
      id: section.id,
      title: section.title,
      steps: section.tourSteps,
    });
    setStepIndex(0);
    if (firstStep?.route && location.pathname !== firstStep.route) {
      navigate(firstStep.route);
    }
    if (reduceMotion || isCompactViewport) {
      setState('explaining');
      return;
    }
    setState('walking');
    window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => {
      setState('pointing');
    }, 550);
  };

  const goToStep = (nextIdx) => {
    if (!activeWalkthrough) return;
    const step = activeWalkthrough.steps[nextIdx];
    if (!step) return;
    setStepIndex(nextIdx);
    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
    }
    if (reduceMotion || isCompactViewport) {
      setState('explaining');
      return;
    }
    setState('walking');
    window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => {
      setState('pointing');
    }, 500);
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
    if (reduceMotion || isCompactViewport) {
      setState('greeting');
      return;
    }
    setState('returning');
    window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => {
      setState('greeting');
    }, 500);
  }, [isCompactViewport, reduceMotion]);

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

  // Always compute concrete numeric coordinates so Framer Motion never interpolates to 'auto'
  const isWalkingToTarget = Boolean(
    activeWalkthrough && effectiveTargetRect && !isCompactViewport && !reduceMotion,
  );

  const dockEdge = isCompactViewport ? 16 : 24;
  let charLeft = Math.max(16, viewport.width - 76 - dockEdge);
  let charTop = Math.max(16, viewport.height - 96 - dockEdge);
  let facing = 'left';

  if (isWalkingToTarget && effectiveTargetRect) {
    const placeRight = effectiveTargetRect.right + 104 < viewport.width;
    charLeft = placeRight
      ? Math.min(viewport.width - 96, Math.max(16, effectiveTargetRect.right + 14))
      : Math.max(16, Math.min(viewport.width - 96, effectiveTargetRect.left - 86));
    charTop = Math.min(viewport.height - 116, Math.max(20, effectiveTargetRect.top - 4));
    facing = placeRight ? 'left' : 'right';
  }

  // Keep speech bubble strictly inside viewport bounds
  const placeBubbleBelow = isWalkingToTarget && charTop < 290;
  const bubbleAlignRight = !isWalkingToTarget || charLeft > viewport.width - 360;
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
          className="pointer-events-none fixed z-[44] rounded-[14px] border-2 border-[var(--accent-yellow)] bg-[var(--accent-yellow)]/10 transition-all duration-300"
          style={{
            top: Math.max(4, effectiveTargetRect.top - 4),
            left: Math.max(4, effectiveTargetRect.left - 4),
            width: Math.min(viewport.width - 8, effectiveTargetRect.width + 8),
            height: Math.min(viewport.height - 8, effectiveTargetRect.height + 8),
          }}
        />
      ) : null}

      <motion.aside
        aria-label="SpaceFlow workspace guide"
        className="pointer-events-none fixed z-40"
        style={{ right: dockEdge, bottom: dockEdge }}
        initial={false}
        animate={
          isWalkingToTarget
            ? {
                x: charLeft - (viewport.width - dockEdge - 76),
                y: charTop - (viewport.height - dockEdge - 96),
              }
            : { x: 0, y: 0 }
        }
        transition={{ type: 'spring', stiffness: 170, damping: 22 }}
      >
        <div
          className={`relative flex ${
            placeBubbleBelow ? 'flex-col-reverse' : 'flex-col'
          } ${bubbleAlignRight ? 'items-end' : 'items-start'}`}
        >
          <AnimatePresence>
            {isPanelOpen && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: placeBubbleBelow ? -8 : 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? false : { opacity: 0, y: placeBubbleBelow ? -6 : 6, scale: 0.96 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                className={`pointer-events-auto ${
                  placeBubbleBelow ? 'mt-2.5' : 'mb-2.5'
                } max-h-[min(430px,calc(100vh-140px))] w-[min(330px,calc(100vw-32px))] overflow-y-auto rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-lift`}
              >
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

          <div className="pointer-events-auto flex items-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveWalkthrough(null);
                setAnswerState(null);
                setPanelView('home');
                setState('minimized');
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
                reduceMotion={reduceMotion || isCompactViewport}
              />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
