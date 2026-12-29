import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';

const THEME_STORAGE_KEY = 'spaceflow-theme';

function readInitialTheme() {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ||
      document.documentElement.classList.contains('dark')
    );
  } catch {
    return false;
  }
}

function applyThemeToDom(isDark) {
  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.dataset.theme = isDark ? 'dark' : 'light';
  root.style.colorScheme = isDark ? 'dark' : 'light';
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch {
    // Ignore storage errors in restricted contexts
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#191714' : '#F6F4EF');
  }
}

export function HangingLightbulbToggle() {
  const [isDark, setIsDark] = useState(readInitialTheme);
  const buttonRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    applyThemeToDom(isDark);
  }, [isDark]);

  const handleToggle = () => {
    const nextDark = !isDark;
    const prefersReduced =
      reduceMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (
      prefersReduced ||
      typeof document === 'undefined' ||
      typeof document.startViewTransition !== 'function' ||
      !buttonRef.current
    ) {
      setIsDark(nextDark);
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height * 0.82;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const root = document.documentElement;
    root.classList.add(nextDark ? 'theme-transition-to-dark' : 'theme-transition-to-light');

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        applyThemeToDom(nextDark);
        setIsDark(nextDark);
      });
    });

    transition.ready
      .then(() => {
        const clipPath = [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ];

        document.documentElement.animate(
          {
            clipPath: nextDark ? clipPath : [...clipPath].reverse(),
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'both',
            pseudoElement: nextDark
              ? '::view-transition-new(root)'
              : '::view-transition-old(root)',
          },
        );
      })
      .catch(() => {
        // Fallback already applied inside startViewTransition
      });

    transition.finished.finally(() => {
      root.classList.remove('theme-transition-to-dark', 'theme-transition-to-light');
    });
  };

  return (
    <div className="pointer-events-none fixed right-3 top-0 z-[95] sm:right-6">
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-pressed={isDark}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Turn on the pendant light (Light mode)' : 'Dim the pendant light (Dark mode)'}
        whileHover={reduceMotion ? undefined : { rotate: [0, -3.5, 2.5, 0] }}
        whileTap={reduceMotion ? undefined : { y: 3 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-auto group flex flex-col items-center rounded-b-2xl px-1.5 pb-2 pt-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-yellow)]"
      >
        <svg
          width="44"
          height="86"
          viewBox="0 0 44 86"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-sm"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="sf-pendant-glow" cx="50%" cy="25%" r="65%">
              <stop offset="0%" stopColor={isDark ? '#D9B65E' : '#F2C94C'} stopOpacity="0.48" />
              <stop offset="100%" stopColor={isDark ? '#D9B65E' : '#F2C94C'} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sf-shade-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isDark ? '#5E4932' : '#365D70'} />
              <stop offset="100%" stopColor={isDark ? '#302A23' : '#254454'} />
            </linearGradient>
          </defs>

          {/* Subtle ambient light cone in light mode */}
          <path
            d="M11 67L3 86H41L33 67H11Z"
            fill="url(#sf-pendant-glow)"
            className={`transition-opacity duration-300 ${
              isDark ? 'opacity-20 group-hover:opacity-45' : 'opacity-85 group-hover:opacity-100'
            }`}
          />

          {/* Slim ceiling cord */}
          <line
            x1="22"
            y1="0"
            x2="22"
            y2="44"
            stroke="var(--text-secondary)"
            strokeWidth="1.6"
          />

          {/* Brushed copper finial collar */}
          <rect
            x="18.5"
            y="43"
            width="7"
            height="5"
            rx="2"
            fill="var(--champagne)"
            stroke="var(--border-strong)"
            strokeWidth="0.9"
          />

          {/* Minimalist architectural pendant shade */}
          <path
            d="M17.5 48H26.5L36 66C36.3 66.6 35.8 67.2 35.1 67.2H8.9C8.2 67.2 7.7 66.6 8 66L17.5 48Z"
            fill="url(#sf-shade-grad)"
            stroke={isDark ? '#E4C69A' : '#254454'}
            strokeWidth="1.3"
          />

          {/* Subtle copper rim highlight */}
          <line
            x1="9.2"
            y1="66.2"
            x2="34.8"
            y2="66.2"
            stroke="var(--champagne)"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />

          {/* Glowing bulb peeking under shade */}
          <path
            d="M16.8 67.2C16.8 70.2 19.1 72.4 22 72.4C24.9 72.4 27.2 70.2 27.2 67.2H16.8Z"
            fill={isDark ? '#D9B65E' : '#F2C94C'}
            fillOpacity={isDark ? '0.65' : '1'}
            stroke={isDark ? '#D9B65E' : '#E5B935'}
            strokeWidth="1"
          />
        </svg>
      </motion.button>
    </div>
  );
}
