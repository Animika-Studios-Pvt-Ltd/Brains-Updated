import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User, ArrowLeft } from 'lucide-react';
import {
  verifyAuthToken,
  getApiOrigin,
  notifyMobileAppAuth,
  isMobileAppLoginFlow,
  isMobileAppWebView,
  closeMobileAppWebView,
} from '../../utils/api';
import { notifyUserStorageUpdated } from '../../utils/authStorage';
import { getDashboardPathForUser } from '../../utils/roleRedirect';
import './AuthModern.css';

const Login = ({ initialMode = 'signin' }) => {
  const { userType } = useParams();
  const navigate = useNavigate();

  // Slide toggle state: false = Sign In, true = Sign Up
  const [isSignUpActive, setIsSignUpActive] = useState(initialMode === 'signup');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Intro drawer animation states (Welcome card appears first, then Sign In slides out from under it)
  const [drawerOpen, setDrawerOpen] = useState(initialMode !== 'signin');
  const [introSettled, setIntroSettled] = useState(initialMode !== 'signin');

  useEffect(() => {
    if (initialMode !== 'signin') {
      setDrawerOpen(true);
      setIntroSettled(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {

      setDrawerOpen(true);
      setIntroSettled(true);
      return;
    }

    // Phase 1: Welcome card enters bottom-to-up (0ms to 850ms)
    // Phase 2: After 950ms, the drawer smoothly slides out from under the Welcome section
    const drawerTimer = setTimeout(() => {
      setDrawerOpen(true);
    }, 950);

    // Phase 3: Settle animation and enable standard interaction
    const settleTimer = setTimeout(() => {
      setIntroSettled(true);
    }, 2200);

    return () => {
      clearTimeout(drawerTimer);
      clearTimeout(settleTimer);
    };
  }, [initialMode]);

  // Touch swipe support for mobile sliding
  const touchStartCoords = useRef({ x: 0, y: 0 });

  const handleTouchStart = (e) => {
    if (e.touches && e.touches[0]) {
      touchStartCoords.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e) => {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const deltaX = e.changedTouches[0].clientX - touchStartCoords.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartCoords.current.y;

    // Only trigger if horizontal swipe is significantly larger than vertical scroll
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 45) {
      if (deltaX < 0 && !isSignUpActive) {
        // Swiped left on Sign In -> slide to Sign Up
        handleToggleMode(true);
      } else if (deltaX > 0 && isSignUpActive) {
        // Swiped right on Sign Up -> slide to Sign In
        handleToggleMode(false);
      }
    }
  };

  const handleToggleMode = (signUp) => {
    if (isTransitioning || isSignUpActive === signUp) return;
    setIsTransitioning(true);
    setIsSignUpActive(signUp);
    setTimeout(() => {
      setIsTransitioning(false);
    }, 620);
  };

  // Sign In states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Sign Up states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  const [mobileHandoff, setMobileHandoff] = useState(false);

  // Sync mode if initialMode prop changes (e.g. navigation)
  useEffect(() => {
    setIsSignUpActive(initialMode === 'signup');
  }, [initialMode]);

  const completeAuthForClient = (token, user) => {
    notifyUserStorageUpdated();
    notifyMobileAppAuth(token, user);
    if (isMobileAppLoginFlow() || isMobileAppWebView()) {
      return;
    }
    navigate(getDashboardPathForUser(user), { replace: true });
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const oauthErr = urlParams.get('error');
    if (oauthErr === 'google_auth_failed') {
      setError('Google sign-in was cancelled or failed. Try again or use email and password.');
      const clean = `${window.location.pathname}`;
      window.history.replaceState({}, '', clean);
      return;
    }

    const token = urlParams.get('token');
    if (!token) return;

    let cancelled = false;
    (async () => {
      localStorage.setItem('token', token);
      const result = await verifyAuthToken();
      if (cancelled) return;
      if (!result.success) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.history.replaceState({}, '', window.location.pathname);
        setError(
          result.message ||
          'Could not complete Google sign-in. Your account may be inactive or the session expired.'
        );
        return;
      }
      completeAuthForClient(token, result.user);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('token')) return;
    if (isMobileAppLoginFlow()) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    let cancelled = false;
    (async () => {
      const result = await verifyAuthToken();
      if (cancelled || !result.success) return;
      completeAuthForClient(token, result.user);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Handle Sign In submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoginLoading(true);
    try {
      const origin = getApiOrigin();
      const response = await fetch(`${origin}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      let data;
      try {
        data = await response.json();
      } catch {
        setError(
          `The server at ${origin} did not return JSON (HTTP ${response.status}). Check that the backend is running.`
        );
        setLoginLoading(false);
        return;
      }
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        completeAuthForClient(data.token, data.user);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError(
        err?.message
          ? `Failed to connect to server (${err.message})`
          : `Failed to connect to server at ${getApiOrigin()}`
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // Handle Sign Up (Registration) submission
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegLoading(true);
    try {
      const origin = getApiOrigin();
      const res = await fetch(`${origin}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim().toLowerCase(),
          password: regPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const base = data.message || 'Registration failed';
        const detail = data.detail || data.error;
        setRegError(detail && import.meta.env.DEV ? `${base} (${detail})` : base);
        setRegLoading(false);
        return;
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      notifyUserStorageUpdated();
      notifyMobileAppAuth(data.token, data.user);
      if (isMobileAppLoginFlow()) {
        setRegLoading(false);
        return;
      }
      navigate(getDashboardPathForUser(data.user), { replace: true });
    } catch {
      setRegError('Could not reach the server. Is the API running?');
    } finally {
      setRegLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const pageHost = window.location.hostname;
    const isLocalPage =
      !pageHost || pageHost === 'localhost' || pageHost === '127.0.0.1';
    const isLanPage =
      /^192\.168\.\d{1,3}\.\d{1,3}$/.test(pageHost) ||
      /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(pageHost);
    const mobileFlow = isMobileAppLoginFlow();

    let origin;
    if (isLocalPage && !mobileFlow) {
      origin = 'http://localhost:8000';
    } else {
      origin = getApiOrigin();
      if (isLanPage) {
        try {
          const u = new URL(origin);
          if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
            origin = `${window.location.protocol}//${pageHost}:8000`;
          }
        } catch {
          origin = `${window.location.protocol}//${pageHost}:8000`;
        }
      }
    }

    const type = encodeURIComponent(userType || 'patient');
    const returnOrigin =
      isLocalPage && !mobileFlow
        ? 'http://localhost:5173'
        : window.location.origin;
    const returnTo = encodeURIComponent(returnOrigin);
    const mobileQ = mobileFlow ? '&mobile=1' : '';
    window.location.href = `${origin}/api/auth/google?type=${type}&returnTo=${returnTo}${mobileQ}`;
  };

  if (mobileHandoff) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#e6f4fb] px-6 text-center">
        <div className="mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#134e97] border-t-transparent" />
        <p className="text-lg font-semibold text-[#134e97]">Signing you in…</p>
        <p className="mt-2 text-sm text-slate-500">Please wait a moment.</p>
      </div>
    );
  }

  return (
    <div className="brains-auth-page">
      {/* Background ambient lighting */}
      <div className="brains-auth-glow-1" />
      <div className="brains-auth-glow-2" />

      {/* Main Sliding Card Container */}
      <div
        className={`brains-auth-container ${isSignUpActive ? 'active' : ''} ${!drawerOpen ? 'drawer-closed' : 'drawer-opened'
          } ${introSettled ? 'intro-settled' : 'intro-animating'}`}
        id="container">

        {/* Mobile segmented tabs (visible on <768px) */}
        <div className="brains-auth-mobile-tabs">
          <div
            className={`brains-auth-mobile-tab-indicator ${
              isSignUpActive ? 'right' : 'left'
            }`}
          />
          <button
            type="button"
            disabled={isTransitioning}
            className={`brains-auth-mobile-tab ${!isSignUpActive ? 'active' : ''}`}
            onClick={() => handleToggleMode(false)}>
            Sign In
          </button>
          <button
            type="button"
            disabled={isTransitioning}
            className={`brains-auth-mobile-tab ${isSignUpActive ? 'active' : ''}`}
            onClick={() => handleToggleMode(true)}>
            Sign Up
          </button>
        </div>

        {/* Viewport & sliding track for responsive mobile swiping & desktop contents wrapper */}
        <div
          className="brains-forms-viewport"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}>
          <div className="brains-forms-slider">
            {/* 1. Sign In Form Container */}
          <div className="form-container sign-in">
            <form className="brains-auth-form" onSubmit={handleLogin}>
              <h1 className="brains-auth-title">Sign In</h1>
              <p className="brains-auth-subtitle">Access your appointments & health profile</p>

              <div className="brains-auth-social-wrap">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="brains-google-btn">
                  <img src="https://www.svgrepo.com/show/355037/google.svg" className="h-4 w-4" alt="Google" />
                  <span>Login with Google</span>
                </button>
              </div>

              <div className="brains-auth-divider">
                <span>or use your email & password</span>
              </div>

              {error && <div className="brains-auth-error">{error}</div>}

              <div className="brains-input-group">
                <label className="brains-input-label">Email Address</label>
                <div className="brains-input-wrapper">
                  <Mail className="brains-input-icon" />
                  <input
                    type="email"
                    className="brains-input-field"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="brains-input-group">
                <label className="brains-input-label">Password</label>
                <div className="brains-input-wrapper">
                  <Lock className="brains-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="brains-input-field"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="brains-eye-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Link
                to={`/forgot-password${window.location.search}`}
                className="brains-auth-forgot">
                Forgot Your Password?
              </Link>

              <button
                type="submit"
                disabled={loginLoading}
                className="brains-auth-submit-btn">
                <span>{loginLoading ? 'Signing In…' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="brains-auth-mobile-switch">
                <span>Don't have an account?</span>
                <button
                  type="button"
                  disabled={isTransitioning}
                  onClick={() => handleToggleMode(true)}
                  className="brains-auth-mobile-switch-btn">
                  Sign Up
                </button>
              </div>

              <a
                href="/"
                onClick={(e) => {
                  if (isMobileAppLoginFlow()) {
                    e.preventDefault();
                    closeMobileAppWebView();
                  }
                }}
                className="brains-auth-back-link">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to home</span>
              </a>
            </form>
          </div>

          {/* 2. Sign Up (Create Account) Form Container */}
          <div className="form-container sign-up">
            <form className="brains-auth-form" onSubmit={handleRegister}>
              <h1 className="brains-auth-title">Create Account</h1>
              <p className="brains-auth-subtitle">Join Brains Hospital Portal in seconds</p>

              <div className="brains-auth-social-wrap">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="brains-google-btn">
                  <img src="https://www.svgrepo.com/show/355037/google.svg" className="h-4 w-4" alt="Google" />
                  <span>Sign up with Google</span>
                </button>
              </div>

              <div className="brains-auth-divider">
                <span>or use your email for registration</span>
              </div>

              {regError && <div className="brains-auth-error">{regError}</div>}

              <div className="brains-input-group">
                <label className="brains-input-label">Full Name</label>
                <div className="brains-input-wrapper">
                  <User className="brains-input-icon" />
                  <input
                    type="text"
                    className="brains-input-field"
                    placeholder="e.g. John Doe"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="brains-input-group">
                <label className="brains-input-label">Email Address</label>
                <div className="brains-input-wrapper">
                  <Mail className="brains-input-icon" />
                  <input
                    type="email"
                    className="brains-input-field"
                    placeholder="you@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="brains-input-group">
                <label className="brains-input-label">Password</label>
                <div className="brains-input-wrapper">
                  <Lock className="brains-input-icon" />
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    className="brains-input-field"
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="brains-eye-btn"
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}>
                    {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="brains-auth-submit-btn">
                <span>{regLoading ? 'Creating Account…' : 'Sign Up'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="brains-auth-mobile-switch">
                <span>Already have an account?</span>
                <button
                  type="button"
                  disabled={isTransitioning}
                  onClick={() => handleToggleMode(false)}
                  className="brains-auth-mobile-switch-btn">
                  Sign In
                </button>
              </div>

              <a
                href="/"
                onClick={(e) => {
                  if (isMobileAppLoginFlow()) {
                    e.preventDefault();
                    closeMobileAppWebView();
                  }
                }}
                className="brains-auth-back-link">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to home</span>
              </a>
            </form>
          </div>
        </div>
      </div>

        {/* 3. Sliding Overlay Toggle Container */}
        <div className="toggle-container">
          <div className="toggle">
            {/* Left toggle panel: visible when active (in Sign Up mode), invites back to Sign In */}
            <div className="toggle-panel toggle-left">
              <span className="brains-toggle-badge">BRAINS APPOINTMENTS</span>
              <h1 className="brains-toggle-h1">Welcome!</h1>
              <p className="brains-toggle-p">
                Book and manage appointments in seconds.
              </p>
              <button
                type="button"
                className="brains-toggle-btn"
                id="login"
                disabled={isTransitioning}
                onClick={() => handleToggleMode(false)}>
                Sign In
              </button>
            </div>

            {/* Right toggle panel: visible when inactive (in Sign In mode), invites to Sign Up */}
            <div className="toggle-panel toggle-right">
              <span className="brains-toggle-badge">BRAINS APPOINTMENTS</span>
              <h1 className="brains-toggle-h1">Welcome!</h1>
              <p className="brains-toggle-p">
                Book and manage appointments in seconds.
              </p>
              <button
                type="button"
                className="brains-toggle-btn"
                id="register"
                disabled={isTransitioning}
                onClick={() => handleToggleMode(true)}>
                Sign Up
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
