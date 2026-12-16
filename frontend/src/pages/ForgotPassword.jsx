import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
  EnvelopeIcon,
  LockClosedIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

const ForgotPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { forgotPassword, resetPassword } = useAuth();

  const tokenParam = searchParams.get('token') || '';

  // Mode: 'request' (enter email) or 'reset' (enter token + new password)
  const [mode, setMode] = useState(tokenParam ? 'reset' : 'request');

  // Step 1: Request reset states
  const [email, setEmail] = useState('');
  const [obtainedToken, setObtainedToken] = useState('');

  // Step 2: Reset states
  const [token, setToken] = useState(tokenParam);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Common states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Sync token param if URL changes
  useEffect(() => {
    if (tokenParam) {
      setToken(tokenParam);
      setMode('reset');
    }
  }, [tokenParam]);

  // Handle Request Reset Link (Step 1)
  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await forgotPassword(email.trim());
      setMessage(
        response.message || 'Password reset instructions generated successfully.'
      );

      // If token returned in development mode, save it for quick testing
      if (response.token) {
        setObtainedToken(response.token);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to send reset link.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Switch to Reset step with prefilled token
  const handleProceedToReset = (tokenToUse) => {
    setToken(tokenToUse || obtainedToken);
    setMode('reset');
    setError('');
    setMessage('');
  };

  // Handle Set New Password (Step 2)
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('A valid reset token is required.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await resetPassword({
        token: token.trim(),
        newPassword,
      });
      setResetSuccess(true);
      setMessage(
        response.message || 'Your password has been reset successfully!'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to reset password. The link or token may have expired.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full flex flex-col items-center justify-center p-4 pt-28 sm:pt-32 lg:pt-36 pb-12 relative overflow-x-hidden">
      {/* Full Screen Background Image */}
      <img
        src="/images/video/vide05.webp"
        alt=""
        className="fixed inset-0 w-full h-full object-fill full-screen-bg z-0 pointer-events-none"
      />

      <Navbar />

      {/* 50/50 Split Container - Exact same width & height as Login page */}
      <div className="w-full max-w-4xl backdrop-blur-md bg-white/15 rounded-3xl shadow-2xl relative z-10 border border-white/20 overflow-hidden my-auto">
        <div className="flex flex-col md:flex-row md:min-h-[530px]">

          {/* Left Side - Welcoming Reader Branding (Matching Login 1:1) */}
          <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col justify-between relative min-h-[420px] overflow-hidden">
            {/* Complete Card Background Image */}
            <img
              src="/images/Home/background2.avif"
              alt=""
              className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0"
            />
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-white/20 rounded-2xl shadow-lg mb-5 backdrop-blur-md border border-white/30 relative">
                <KeyIcon className="w-7 h-7 text-white" />
                <div className="absolute -top-1 -right-1">
                  <SparklesIcon className="w-4 h-4 text-yellow-300 animate-bounce" />
                </div>
              </div>

              <h1 className="text-3xl font-extrabold mb-3 leading-tight">
                <span className="text-yellow-300">Account</span>
                <span className="text-white"> Recovery </span>
                <span className="text-pink-300">Kahani</span>
                <span className="text-blue-300">Land</span>
              </h1>

              <p className="text-white/90 text-sm leading-relaxed mb-6">
                Safely reset your password and regain access to all your favorite bedtime stories and audiobooks.
              </p>

              <div className="space-y-2.5 text-xs text-white/85 font-medium">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-yellow-300"></div>
                  <span>Secure 15-minute encrypted reset tokens</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-300"></div>
                  <span>Verified account protection & safety</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-pink-300"></div>
                  <span>Bcrypt-encrypted secure password storage</span>
                </div>
              </div>
            </div>

            {/* Encouraging reader message */}
            <div className="relative z-10 pt-6 mt-4 border-t border-white/20 flex items-center space-x-2 text-xs text-white/80">
              <SparklesIcon className="w-4 h-4 text-yellow-300" />
              <span>Need help? Contact our friendly support anytime!</span>
            </div>
          </div>

          {/* Right Side - Modern Form */}
          <div className="w-full md:w-1/2 p-8 md:p-10 bg-white/90 backdrop-blur-xl flex flex-col justify-center">
            {resetSuccess ? (
              // Reset Success View
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <CheckCircleIcon className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Password Updated!</h2>
                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                  Your password has been changed successfully. You can now log into your KahaniLand account.
                </p>
                <button
                  onClick={() => navigate('/login', { replace: true })}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition shadow-lg hover:shadow-green-500/30 text-sm flex items-center justify-center space-x-2"
                >
                  <span>Go to Sign In</span>
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {mode === 'request' ? 'Forgot Password?' : 'Set New Password'}
                  </h2>
                  <p className="text-gray-600 text-sm mt-1">
                    {mode === 'request'
                      ? 'Enter your email to receive a password reset link'
                      : 'Enter your verification token and your new chosen password'}
                  </p>
                </div>

                {/* Clean Mode Switcher Tabs inside right panel */}
                <div className="flex bg-gray-100 rounded-xl p-1 mb-4 border border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('request');
                      setError('');
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition ${
                      mode === 'request'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    1. Request Link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError('');
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition ${
                      mode === 'reset'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    2. Set Password
                  </button>
                </div>

                {error && (
                  <div className="mb-3 p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs sm:text-sm flex items-start space-x-2">
                    <span className="mt-0.5 text-sm">⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {message && (
                  <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm flex flex-col space-y-2">
                    <div className="flex items-start space-x-2">
                      <CheckCircleIcon className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="font-medium">{message}</span>
                    </div>
                    {obtainedToken && (
                      <div className="pt-2 border-t border-emerald-200/60 flex flex-col space-y-1.5">
                        <span className="text-xs text-emerald-700 font-medium">Development reset token ready:</span>
                        <button
                          type="button"
                          onClick={() => handleProceedToReset(obtainedToken)}
                          className="w-full py-2 px-3 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition shadow"
                        >
                          👉 Proceed to Set New Password Now
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'request' ? (
                  // Step 1: Request Reset Link Form
                  <form onSubmit={handleRequestSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <EnvelopeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                          required
                          disabled={loading}
                          autoFocus
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Sending Reset Link...</span>
                        </>
                      ) : (
                        <>
                          <KeyIcon className="w-5 h-5" />
                          <span>Generate Reset Link</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  // Step 2: Reset Password Form with 2-col password row for clean height
                  <form onSubmit={handleResetSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Reset Token
                      </label>
                      <div className="relative">
                        <KeyIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          placeholder="Paste verification token"
                          className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition text-xs font-mono text-gray-900 placeholder-gray-400 shadow-sm"
                          required
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          New Password
                        </label>
                        <div className="relative">
                          <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Min 6 chars"
                            className="w-full pl-9 pr-8 py-2 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition text-xs sm:text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                            required
                            disabled={loading}
                            minLength={6}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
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
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repeat password"
                            className="w-full pl-9 pr-8 py-2 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition text-xs sm:text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                            required
                            disabled={loading}
                            minLength={6}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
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

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 mt-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Resetting Password...</span>
                        </>
                      ) : (
                        <>
                          <KeyIcon className="w-5 h-5" />
                          <span>Update Password</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

                <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
                  <Link
                    to="/login"
                    className="flex items-center space-x-1 text-green-600 hover:text-green-700 font-semibold"
                  >
                    <ArrowLeftIcon className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="text-gray-500 hover:text-gray-700 font-medium"
                  >
                    Create Account
                  </Link>
                </div>

                <div className="mt-3.5 text-center">
                  <p className="text-[11px] text-gray-500">
                    🔒 Protected with 256-bit SSL encryption &bull; KahaniLand
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
