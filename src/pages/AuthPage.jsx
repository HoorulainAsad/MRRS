import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { getDemoAccounts } from '../services/sessionService';
import '../styles/authPortal.css';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useSession();
  const demoAccounts = useMemo(() => getDemoAccounts(), []);
  const [mode, setMode] = useState('signin');
  const [curtainMode, setCurtainMode] = useState('signin');
  const [leavingMode, setLeavingMode] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [fullName, setFullName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerFeedback, setRegisterFeedback] = useState('');

  const switchTimerRef = useRef(null);
  const unlockTimerRef = useRef(null);

  useEffect(() => () => {
    if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
  }, []);

  const setAuthMode = (nextMode) => {
    if (isTransitioning || nextMode === mode) return;

    setIsTransitioning(true);
    setLeavingMode(mode);
    setCurtainMode(nextMode);
    setLoginError('');
    setRegisterFeedback('');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMode(nextMode);
      setLeavingMode('');
      setIsTransitioning(false);
      return;
    }

    if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);

    switchTimerRef.current = window.setTimeout(() => {
      setMode(nextMode);
      setLeavingMode('');
    }, 390);
    unlockTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 840);
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    if (isTransitioning || loginSubmitting) return;
    setLoginError('');

    const identifier = loginUsername.trim();
    if (!identifier) {
      setLoginError('Please enter your username or email.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Please enter your password.');
      return;
    }

    setLoginSubmitting(true);
    try {
      await login({ email: identifier, password: loginPassword });
      navigate(location.state?.from || '/app/dashboard', { replace: true });
    } catch (error) {
      setLoginError(error?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleRegisterSubmit = (event) => {
    event.preventDefault();
    setRegisterFeedback('');

    if (fullName.trim().length < 2) {
      setRegisterFeedback('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerEmail.trim())) {
      setRegisterFeedback('Please enter a valid work email address.');
      return;
    }
    if (registerPassword.length < 8) {
      setRegisterFeedback('Password must be at least 8 characters.');
      return;
    }

    setRegisterFeedback(
      'Account creation is unavailable in this demo. You can still sign in with a demo account.',
    );
  };

  const fillDemoAccount = (account) => {
    setAuthMode('signin');
    setLoginUsername(account.email);
    setLoginPassword('demo123');
    setLoginError('');
  };

  return (
    <div className="sf-auth-page">
      <header className="auth-header">
        <button type="button" onClick={() => navigate('/?scene=door')} className="auth-back">
          <ArrowLeft aria-hidden="true" />
          <span>Back to SpaceFlow</span>
        </button>
        <span className="auth-brand">Space<span>Flow</span></span>
      </header>

      <main className="portal" id="portal" data-mode={mode} data-curtain={curtainMode}>
        <section
          className={`pane pane--in${leavingMode === 'signin' ? ' is-leaving' : ''}`}
          id="inP"
          aria-label="Sign in"
          inert={mode !== 'signin'}
        >
          <h1 className="welcome-heading">Welcome back.</h1>
          <p className="auth-intro">Sign in to manage room and desk reservations.</p>
          <form id="loginForm" onSubmit={handleLoginSubmit} noValidate>
            <label htmlFor="loginUsername">Username or email</label>
            <input
              id="loginUsername"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="alex.rivera"
              value={loginUsername}
              onChange={(event) => setLoginUsername(event.target.value)}
              required
            />
            <label htmlFor="loginPassword">Password</label>
            <input
              id="loginPassword"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              required
            />
            {loginError ? <p className="auth-feedback" role="alert">{loginError}</p> : null}
            <button
              type="submit"
              className="btn"
              aria-label="Sign In"
              disabled={loginSubmitting || isTransitioning}
            >
              {loginSubmitting ? 'Signing In…' : 'Log In'}
            </button>
          </form>
          <p className="mobile-auth-switch">
            New to SpaceFlow?{' '}
            <button type="button" className="link" onClick={() => setAuthMode('signup')}>
              Create account
            </button>
          </p>
        </section>

        <section
          className={`pane pane--up${leavingMode === 'signup' ? ' is-leaving' : ''}`}
          id="upP"
          aria-label="Create account"
          inert={mode !== 'signup'}
        >
          <h1>Create account.</h1>
          <p className="sub">Set up your profile to book shared spaces.</p>
          <form onSubmit={handleRegisterSubmit} noValidate>
            <label htmlFor="registerName">Full Name</label>
            <input
              id="registerName"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Alex Rivera"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
            <label htmlFor="registerEmail">Work Email</label>
            <input
              id="registerEmail"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="alex@studio.io"
              value={registerEmail}
              onChange={(event) => setRegisterEmail(event.target.value)}
              required
            />
            <label htmlFor="registerPassword">Password</label>
            <input
              id="registerPassword"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={registerPassword}
              onChange={(event) => setRegisterPassword(event.target.value)}
              required
            />
            {registerFeedback ? <p className="auth-feedback" role="alert">{registerFeedback}</p> : null}
            <button type="submit" className="btn" disabled={isTransitioning}>
              Create Account
            </button>
            <p className="organization-link">
              Need a company workspace? <Link to="/register-organization">Register an organization</Link>
            </p>
          </form>
          <p className="mobile-auth-switch">
            Already registered?{' '}
            <button type="button" className="link" onClick={() => setAuthMode('signin')}>
              Sign in
            </button>
          </p>
        </section>

        <div className="curtain" aria-hidden="true">
          <svg
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            className="curtain-svg"
          >
            <defs>
              <linearGradient id="sf-liquid-panel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--brand-primary)" />
                <stop offset="100%" stopColor="var(--brand-deep)" />
              </linearGradient>
            </defs>
            <path
              d="M 110 0 C 10 140, 150 280, 55 435 C 15 510, 65 570, 105 600 L 895 600 C 990 455, 850 315, 945 165 C 985 85, 935 30, 895 0 Z"
              fill="url(#sf-liquid-panel)"
            />
          </svg>
        </div>
        <aside
          className={`cp cp--in${leavingMode === 'signin' ? ' is-leaving' : ''}`}
          id="cIn"
          aria-hidden={mode !== 'signin'}
          inert={mode !== 'signin'}
        >
          <h2 className="ctitle">Step into your space.</h2>
          <p className="ccopy">Reserve meeting rooms, shared desks, and team areas in one place.</p>
          <button type="button" className="cbtn" onClick={() => setAuthMode('signup')}>
            Create account
            <ArrowRight aria-hidden="true" />
          </button>
        </aside>
        <aside
          className={`cp cp--up${leavingMode === 'signup' ? ' is-leaving' : ''}`}
          id="cUp"
          aria-hidden={mode !== 'signup'}
          inert={mode !== 'signup'}
        >
          <h2 className="ctitle">Welcome back.</h2>
          <p className="ccopy">Sign in to return to the spaces and resources your organization has set aside for you.</p>
          <button type="button" className="cbtn" onClick={() => setAuthMode('signin')}>
            Back to sign in
            <ArrowRight aria-hidden="true" />
          </button>
        </aside>
      </main>

      {demoAccounts.length > 0 ? (
        <div className="demo-accounts" aria-label="Demo workspace accounts">
          {demoAccounts.slice(0, 3).map((account) => (
            <button key={account.id} type="button" onClick={() => fillDemoAccount(account)}>
              {account.role} · {account.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
