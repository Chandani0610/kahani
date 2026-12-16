import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
  PhoneIcon,
  EyeIcon,
  EyeSlashIcon,
  BookOpenIcon,
  SparklesIcon,
  UserPlusIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || '',
        password: formData.password,
      });

      navigate('/', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch =
    formData.password &&
    formData.confirmPassword &&
    formData.password === formData.confirmPassword;
  const passwordsMismatch =
    formData.password &&
    formData.confirmPassword &&
    formData.password !== formData.confirmPassword;

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full flex flex-col items-center justify-center p-4 pt-28 sm:pt-32 lg:pt-36 pb-12 relative overflow-x-hidden">
      {/* Background Image with Cinematic Dark Glass Overlay */}
      <img
        src="/images/video/vide05.webp"
        alt=""
        className="fixed inset-0 w-full h-full object-cover full-screen-bg z-0 pointer-events-none"
      />
      <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-[4px] z-[1] pointer-events-none" />

      {/* Ambient Glowing Orbs */}
      <div className="fixed top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none z-[2]" />
      <div className="fixed bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl pointer-events-none z-[2]" />

      <Navbar />

      {/* Main 50/50 Split Container matching Login 1:1 */}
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
            {/* Deep Rich Gradient Overlay for High Contrast */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-teal-950/85 to-slate-950/90 backdrop-blur-[2px] z-[1]" />

            {/* Content */}
            <div className="relative z-10">
              {/* Brand Logo Badge with Glow */}
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/30 to-amber-400/30 backdrop-blur-md border border-white/30 shadow-lg shadow-emerald-950/40 mb-6 relative group">
                <BookOpenIcon className="w-7 h-7 text-amber-300 drop-shadow-sm" />
                <div className="absolute -top-1.5 -right-1.5">
                  <SparklesIcon className="w-5 h-5 text-yellow-300 animate-bounce drop-shadow" />
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black mb-3 leading-tight tracking-tight text-white drop-shadow-sm">
                Join the Magic at{' '}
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
                  <span>Free instant access to captivating stories</span>
                </div>
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-2.5 rounded-xl shadow-sm">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-300 flex-shrink-0" />
                  <span>Interactive quizzes & child learning tracking</span>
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
                <span className="font-medium">Free family account</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold border border-emerald-400/30">
                100% Kid Safe
              </span>
            </div>
          </div>

          {/* Right Side - Modern Registration Form */}
          <div className="w-full md:w-1/2 p-8 md:p-10 bg-white/95 backdrop-blur-2xl flex flex-col justify-center">
            {/* Header */}
            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200/70 mb-2 shadow-xs">
                <UserPlusIcon className="w-3.5 h-3.5 text-emerald-600" />
                New Reader
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Create Account
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                Fill in your details to start your journey
              </p>
            </div>

            {error && (
              <div className="mb-3.5 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs sm:text-sm flex items-start gap-2 shadow-sm animate-fadeIn">
                <span className="text-sm leading-none mt-0.5">⚠️</span>
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3" autoComplete="off">
              {/* Row 1: Full Name & Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <div className="relative group">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Phone <span className="text-gray-400 font-normal lowercase">(optional)</span>
                  </label>
                  <div className="relative group">
                    <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Phone number"
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Email Address */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative group">
                  <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Row 3: Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Password
                  </label>
                  <div className="relative group">
                    <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min 6 chars"
                      className="w-full pl-9 pr-8 py-2.5 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                      required
                      minLength={6}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded transition-colors"
                      disabled={loading}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat password"
                      className="w-full pl-9 pr-8 py-2.5 bg-gray-50/90 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 shadow-xs outline-none"
                      required
                      minLength={6}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded transition-colors"
                      disabled={loading}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? (
                        <EyeSlashIcon className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Match Status Helper */}
              {passwordsMatch && (
                <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 animate-fadeIn">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  <span>Passwords match</span>
                </div>
              )}
              {passwordsMismatch && (
                <div className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 animate-fadeIn">
                  <span>⚠️ Passwords do not match yet</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <UserPlusIcon className="w-5 h-5" />
                    <span>Create Account</span>
                    <ArrowRightIcon className="w-4 h-4 ml-0.5" />
                  </>
                )}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-emerald-600 hover:text-emerald-700 font-bold transition-colors hover:underline"
                >
                  Sign in here
                </Link>
              </p>
            </div>

            {/* Security Footer */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-center gap-2 text-[11px] text-gray-400">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Protected with 256-bit SSL encryption &bull; KahaniLand</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
