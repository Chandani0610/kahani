import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  BookOpenIcon,
  SparklesIcon,
  UserCircleIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  // Clear any browser autofilled admin credentials on page mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setEmail('');
      setPassword('');
    }, 120);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await login({
        email: email.trim(),
        password,
      });

      // Role-based redirect: Admin goes to /Admin dashboard, normal user goes to Home
      if (response?.user?.role === 'admin' || response?.user?.role === 'superadmin') {
        navigate('/Admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        err.message ||
        'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full flex flex-col items-center justify-center p-4 pt-28 sm:pt-32 lg:pt-36 pb-12 relative overflow-x-hidden">
      {/* Background Image with Cinematic Dark Glass Overlay */}
      <img
        src="/images/video/vide05.webp"
        alt=""
        className="fixed inset-0 w-full h-full object-cover full-screen-bg z-0 pointer-events-none"
      />
      <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-[4px] z-[1] pointer-events-none" />

      {/* Ambient Glowing Orbs for Magical Story Feel */}
      <div className="fixed top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none z-[2]" />
      <div className="fixed bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl pointer-events-none z-[2]" />

      <Navbar />

      {/* Main 50/50 Split Container with Modern Glassmorphism */}
      <div className="w-full max-w-4xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] relative z-10 border border-white/25 overflow-hidden my-auto backdrop-blur-2xl ring-1 ring-white/10 transition-all">
        <div className="flex flex-col md:flex-row md:min-h-[550px]">

          {/* Left Side - Welcoming Reader Branding */}
          <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col justify-between relative min-h-[440px] overflow-hidden">
            {/* Card Background Image with Gradient Overlay */}
            <img
              src="/images/Home/background2.avif"
              alt=""
              className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
            />
            {/* Deep Rich Gradient Overlay for High Contrast & Readability */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-teal-950/85 to-slate-950/90 backdrop-blur-[2px] z-[1]" />

            {/* Left Content */}
            <div className="relative z-10">
              {/* Brand Logo Badge with Glow */}
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/30 to-amber-400/30 backdrop-blur-md border border-white/30 shadow-lg shadow-emerald-950/40 mb-6 relative group">
                <BookOpenIcon className="w-7 h-7 text-amber-300 drop-shadow-sm" />
                <div className="absolute -top-1.5 -right-1.5">
                  <SparklesIcon className="w-5 h-5 text-yellow-300 animate-bounce drop-shadow" />
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black mb-3 leading-tight tracking-tight text-white drop-shadow-sm">
                Welcome Back to{' '}
                <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 bg-clip-text text-transparent">
                  KahaniLand
                </span>
              </h1>

              <p className="text-white/85 text-sm leading-relaxed mb-6 font-normal">
                Discover immersive bedtime stories, enchanting tales, and video adventures created for curious minds.
              </p>

              {/* Feature Highlights with Modern Badges */}
              <div className="space-y-3 text-xs text-white/90 font-medium">
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-2.5 rounded-xl shadow-sm">
                  <CheckCircleIcon className="w-5 h-5 text-amber-300 flex-shrink-0" />
                  <span>Thousands of captivating stories & audiobooks</span>
                </div>
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-2.5 rounded-xl shadow-sm">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-300 flex-shrink-0" />
                  <span>Personal reading bookmarks & history</span>
                </div>
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-2.5 rounded-xl shadow-sm">
                  <CheckCircleIcon className="w-5 h-5 text-pink-300 flex-shrink-0" />
                  <span>Kid-friendly, safe & certified content</span>
                </div>
              </div>
            </div>

            {/* Encouraging reader message */}
            <div className="relative z-10 pt-5 mt-4 border-t border-white/15 flex items-center justify-between text-xs text-white/80">
              <div className="flex items-center gap-2">
                <SparklesIcon className="w-4 h-4 text-amber-300" />
                <span className="font-medium">Magical stories awaiting you</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold border border-emerald-400/30">
                100% Kid Safe
              </span>
            </div>
          </div>

          {/* Right Side - Modern Login Form */}
          <div className="w-full md:w-1/2 p-8 md:p-10 bg-white/95 backdrop-blur-2xl flex flex-col justify-center">
            {/* Header Badge & Title */}
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200/70 mb-2.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Reader Portal
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                User Login
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                Enter your credentials to continue your journey
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-start gap-2.5 shadow-sm animate-fadeIn">
                <span className="text-base leading-none mt-0.5">⚠️</span>
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              {/* Hidden dummy fields to prevent aggressive browser autofill of saved admin credentials */}
              <input
                type="text"
                name="prevent_autofill_user"
                style={{ display: 'none', position: 'absolute', opacity: 0 }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <input
                type="password"
                name="prevent_autofill_pass"
                style={{ display: 'none', position: 'absolute', opacity: 0 }}
                tabIndex={-1}
                autoComplete="new-password"
                aria-hidden="true"
              />

              {/* Email Input */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative group">
                  <EnvelopeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                  <input
                    type="email"
                    name="reader_login_email"
                    id="reader_login_email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-11 pr-4 py-3 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                    required
                    disabled={loading}
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold hover:underline transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <LockClosedIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="reader_login_password"
                    id="reader_login_password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-11 pr-11 py-3 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                    required
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                    disabled={loading}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="w-5 h-5" />
                    ) : (
                      <EyeIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 transition cursor-pointer"
                    disabled={loading}
                  />
                  <span className="text-xs text-gray-600 font-medium group-hover:text-gray-900 transition-colors">
                    Remember my session
                  </span>
                </label>
              </div>

              {/* Modern Action Button with Hover Lift */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <UserCircleIcon className="w-5 h-5" />
                    <span>Sign In</span>
                    <ArrowRightIcon className="w-4 h-4 ml-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Create Account Link */}
            <div className="mt-5 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-emerald-600 hover:text-emerald-700 font-bold transition-colors hover:underline"
                >
                  Create one here
                </Link>
              </p>
            </div>

            {/* Security Footer */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-center gap-2 text-[11px] text-gray-400">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Protected with 256-bit SSL encryption &bull; KahaniLand</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
