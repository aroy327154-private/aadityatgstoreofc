import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
  UserPlus,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { LiveAmbientBackdrop } from './LiveAmbientBackdrop';
import { BrandLogo } from './BrandLogo';
import { DigitalFlowShowcase } from './DigitalFlowShowcase';
import { CircularIntroSplash } from './CircularMotionPrimitives';

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const StoreAuth: React.FC = () => {
  const {
    storePage,
    navigateStore,
    loginUser,
    sendAuthOtp,
    registerUser,
    resetPasswordWithOtp,
    loginWithGoogle,
    refreshAuthConfig,
    googleAuthConfig,
    emailOtpConfig,
    theme,
    toggleTheme,
  } = useStore();
  const isDark = theme === 'dark';

  // Guard against blank screen if logged out while storePage holds an authenticated route
  const activeView: 'landing' | 'login' | 'register' =
    storePage === 'login' || storePage === 'register' ? storePage : 'landing';

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginErr, setLoginErr] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [resetSending, setResetSending] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetErr, setResetErr] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [regOtp, setRegOtp] = useState('');
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [forceRegOtp, setForceRegOtp] = useState(false);
  const [regCooldown, setRegCooldown] = useState(0);
  const [regSendingOtp, setRegSendingOtp] = useState(false);
  const [regErr, setRegErr] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const needsRegisterOtp = Boolean(emailOtpConfig.requireOnRegister || forceRegOtp);

  // Reset transient error/forgot state cleanly and sync live OTP/Google auth config on view change
  useEffect(() => {
    setLoginErr('');
    setRegErr('');
    setResetErr('');
    if (activeView !== 'login') {
      setForgotMode(false);
    }
    if (activeView === 'login' || activeView === 'register') {
      void refreshAuthConfig();
    }
  }, [activeView, refreshAuthConfig]);

  useEffect(() => {
    if (regCooldown <= 0) return;
    const t = window.setInterval(() => {
      setRegCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [regCooldown]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const t = window.setInterval(() => {
      setResetCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resetCooldown]);

  const openAuthView = (target: 'landing' | 'login' | 'register') => {
    setLoginErr('');
    setRegErr('');
    setResetErr('');
    setForgotMode(false);
    navigateStore(target);
  };

  const handleGoogleAuth = async (target: 'login' | 'register') => {
    setLoginErr('');
    setRegErr('');
    setGoogleLoading(true);
    const res = await loginWithGoogle();
    setGoogleLoading(false);
    if (!res.ok && res.error) {
      if (target === 'login') setLoginErr(res.error);
      else setRegErr(res.error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr('');
    if (!loginEmail.trim()) {
      setLoginErr('Please enter your Gmail / email address.');
      return;
    }
    if (!loginPass) {
      setLoginErr('Please enter your password.');
      return;
    }
    setLoginLoading(true);
    const res = await loginUser(loginEmail.trim(), loginPass);
    setLoginLoading(false);
    if (!res.ok && res.error) setLoginErr(res.error);
  };

  const handleSendResetOtp = async () => {
    setResetErr('');
    const targetEmail = resetEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setResetErr('Enter your registered Gmail / email address first.');
      return;
    }
    setResetSending(true);
    const res = await sendAuthOtp(targetEmail, 'reset');
    setResetSending(false);
    if (!res.ok) {
      if (res.resendAfterSec && res.resendAfterSec > 0) {
        setResetCooldown(res.resendAfterSec);
      }
      setResetErr(res.error || 'Could not send reset OTP to your Gmail.');
      return;
    }
    setResetOtpSent(true);
    setResetCooldown(res.resendAfterSec || 30);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetErr('');
    if (!resetOtpSent) {
      await handleSendResetOtp();
      return;
    }
    const cleanOtp = resetOtp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setResetErr('Please enter the 6-digit OTP received on your Gmail.');
      return;
    }
    if (resetPass.length < 6) {
      setResetErr('New password must be at least 6 characters.');
      return;
    }
    setResetLoading(true);
    const res = await resetPasswordWithOtp(resetEmail.trim(), cleanOtp, resetPass);
    setResetLoading(false);
    if (!res.ok && res.error) setResetErr(res.error);
  };

  const handleSendRegisterOtp = async () => {
    setRegErr('');
    const targetEmail = regEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setRegErr('Enter a valid Gmail address first.');
      return;
    }
    setRegSendingOtp(true);
    const res = await sendAuthOtp(targetEmail, 'register');
    setRegSendingOtp(false);
    if (!res.ok) {
      if (res.resendAfterSec && res.resendAfterSec > 0) {
        setRegCooldown(res.resendAfterSec);
      }
      setRegErr(res.error || 'Could not send verification OTP to your Gmail.');
      return;
    }
    setRegOtpSent(true);
    setRegCooldown(res.resendAfterSec || 30);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegErr('');
    const cleanName = regName.trim();
    const cleanEmail = regEmail.trim();
    if (!cleanName) {
      setRegErr('Please enter your full name.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setRegErr('Please enter a valid Gmail / email address.');
      return;
    }
    if (regPass.length < 6) {
      setRegErr('Password must be at least 6 characters.');
      return;
    }

    if (needsRegisterOtp && !regOtpSent) {
      await handleSendRegisterOtp();
      return;
    }

    const cleanOtp = regOtp.replace(/\D/g, '').slice(0, 6);
    if (needsRegisterOtp && cleanOtp.length !== 6) {
      setRegErr('Please enter the 6-digit OTP sent to your Gmail inbox.');
      return;
    }

    setRegLoading(true);
    const res = await registerUser(
      cleanName,
      cleanEmail,
      regPass,
      needsRegisterOtp ? cleanOtp : undefined,
    );
    setRegLoading(false);

    if (!res.ok) {
      if (res.otpRequired) {
        setForceRegOtp(true);
        void refreshAuthConfig();
        if (!regOtpSent) {
          await handleSendRegisterOtp();
          return;
        }
      }
      if (res.error) setRegErr(res.error);
    }
  };

  const scrollToSection = (id: string) => {
    if (activeView !== 'landing') {
      openAuthView('landing');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100 flex flex-col">
      <CircularIntroSplash />
      <LiveAmbientBackdrop variant="ambient" theme={theme} className="fixed inset-0 -z-10" />

      <header className="sticky top-0 z-30 glass-header">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => openAuthView('landing')}
            aria-label="AadityaTg.Store"
            className="inline-flex items-center bg-transparent whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 rounded-lg"
          >
            <BrandLogo />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection('flow-showcase')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Infrastructure
            </button>
          </nav>

          {/* Always-visible Theme Toggle + 2 Explicit Home Auth Buttons (Sign In & Register) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              className="min-h-[40px] px-2.5 sm:px-3 rounded-xl border border-slate-200/90 dark:border-white/15 bg-white/90 dark:bg-zinc-950/90 hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-800 dark:text-amber-300 inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 shadow-xs active:scale-[0.96] transition-all cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-300" />
                  <span className="hidden sm:inline text-zinc-200">White</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-900" />
                  <span className="hidden sm:inline text-slate-800">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => openAuthView('login')}
              className={`min-h-[40px] px-3 sm:px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.97] cursor-pointer ${
                activeView === 'login'
                  ? 'bg-slate-950 dark:bg-white border-slate-950 dark:border-white text-white dark:text-black shadow-sm'
                  : 'bg-white/90 dark:bg-zinc-950/90 border-slate-300/90 dark:border-white/15 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => openAuthView('register')}
              className={`min-h-[40px] px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.97] cursor-pointer ${
                activeView === 'register'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'btn-premium'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span>Register</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {activeView === 'landing' && (
            <motion.div
              key="landing"
              id="flow-showcase"
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
              className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-10"
            >
              <DigitalFlowShowcase
                onSelectService={() => openAuthView('register')}
                onPrimaryAction={() => openAuthView('register')}
                onSignIn={() => openAuthView('login')}
                onOpenReseller={() => openAuthView('register')}
                primaryLabel="Register"
                signInLabel="Sign In"
                isDark={isDark}
              />

              <footer className="pt-4 pb-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
                <div>AadityaTg.Store · Telegram Accounts, WhatsApp, App OTP &amp; SMM</div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openAuthView('login')}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-300/80 dark:border-white/15 bg-white/75 dark:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white font-semibold cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthView('register')}
                    className="px-3.5 py-1.5 rounded-lg btn-premium font-semibold cursor-pointer"
                  >
                    Register
                  </button>
                </div>
              </footer>
            </motion.div>
          )}

          {activeView === 'login' && (
            <motion.section
              key="login"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md mx-auto w-full px-5 py-8 sm:py-10"
            >
              <button
                type="button"
                onClick={() => openAuthView('landing')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white mb-5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to home
              </button>

              <div className="glass-card rounded-3xl p-6 sm:p-8">
                {/* Clean Sign In / Register Mode Switcher */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setLoginErr('');
                    }}
                    className="min-h-[38px] rounded-xl text-xs font-bold bg-white dark:bg-white/15 text-slate-950 dark:text-white shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthView('register')}
                    className="min-h-[38px] rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Register
                  </button>
                </div>

                {forgotMode ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Reset Password</h1>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(false);
                          setResetErr('');
                        }}
                        className="text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                      >
                        Back to Sign In
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      Verify your Gmail with a 6-digit OTP to set a new password.
                    </p>

                    <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                      {resetErr && (
                        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                          {resetErr}
                        </div>
                      )}

                      <div>
                        <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          Registered Gmail / Email
                        </label>
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="reset-email"
                              type="email"
                              required
                              value={resetEmail}
                              onChange={(e) => {
                                setResetEmail(e.target.value);
                                setResetOtpSent(false);
                                setResetOtp('');
                              }}
                              placeholder="you@gmail.com"
                              className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={resetSending || resetCooldown > 0 || !resetEmail.includes('@')}
                            onClick={() => void handleSendResetOtp()}
                            className="min-h-[46px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-55 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                          >
                            {resetSending
                              ? 'Sending…'
                              : resetCooldown > 0
                                ? `${resetCooldown}s`
                                : resetOtpSent
                                  ? 'Resend'
                                  : 'Send OTP'}
                          </button>
                        </div>
                      </div>

                      {resetOtpSent && (
                        <>
                          <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-medium truncate">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              OTP sent to {resetEmail.trim()}
                            </span>
                            <button
                              type="button"
                              disabled={resetCooldown > 0 || resetSending}
                              onClick={() => void handleSendResetOtp()}
                              className="font-semibold underline disabled:no-underline disabled:opacity-60 cursor-pointer shrink-0 inline-flex items-center gap-1"
                            >
                              <RefreshCw className={`w-3 h-3 ${resetSending ? 'animate-spin' : ''}`} />
                              {resetCooldown > 0 ? `${resetCooldown}s` : 'Resend'}
                            </button>
                          </div>

                          <div>
                            <label htmlFor="reset-otp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                              6-Digit Gmail OTP
                            </label>
                            <div className="relative">
                              <ShieldCheck className="w-4 h-4 text-emerald-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="reset-otp"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                required
                                value={resetOtp}
                                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="Enter 6-digit code"
                                className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-mono tracking-[0.25em] focus:outline-none transition-colors"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="reset-new-pass" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                              New Password
                            </label>
                            <div className="relative">
                              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="reset-new-pass"
                                type={showResetPass ? 'text' : 'password'}
                                required
                                minLength={6}
                                value={resetPass}
                                onChange={(e) => setResetPass(e.target.value)}
                                placeholder="Minimum 6 characters"
                                className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowResetPass((v) => !v)}
                                aria-label={showResetPass ? 'Hide password' : 'Show password'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
                              >
                                {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </>
                      )}

                      <button
                        type="submit"
                        disabled={resetSending || resetLoading}
                        className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-60 font-semibold text-sm cursor-pointer"
                      >
                        {!resetOtpSent
                          ? resetSending
                            ? 'Sending Gmail OTP…'
                            : 'Send Gmail OTP'
                          : resetLoading
                            ? 'Verifying & Resetting…'
                            : 'Verify OTP & Reset Password'}
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      Sign in to access your wallet and orders.
                    </p>

                    {googleAuthConfig.enabled ? (
                      <div className="mt-5">
                        <button
                          type="button"
                          disabled={googleLoading || loginLoading}
                          onClick={() => handleGoogleAuth('login')}
                          className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white dark:bg-zinc-950/95 hover:bg-slate-50 dark:hover:bg-zinc-900 disabled:opacity-60 border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-100 font-semibold text-sm inline-flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-2xs cursor-pointer"
                        >
                          <GoogleIcon className="w-5 h-5 shrink-0" />
                          <span>{googleLoading ? 'Connecting Google…' : 'Continue with Google'}</span>
                        </button>

                        <div className="relative my-5 flex items-center">
                          <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                          <span className="mx-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                            or sign in with email
                          </span>
                          <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-5" />
                    )}

                    <form onSubmit={handleLogin} className="space-y-4">
                      {loginErr && (
                        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                          {loginErr}
                        </div>
                      )}

                      <div>
                        <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          Email / Gmail address
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="login-email"
                            type="email"
                            required
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            placeholder="you@gmail.com"
                            autoComplete="email"
                            className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="login-pass" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="login-pass"
                            type={showLoginPass ? 'text' : 'password'}
                            required
                            value={loginPass}
                            onChange={(e) => setLoginPass(e.target.value)}
                            placeholder="••••••••"
                            autoComplete="current-password"
                            className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPass((v) => !v)}
                            aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
                          >
                            {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>

                        {/* Forgot Password button positioned cleanly BELOW the Password input box */}
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setResetEmail(loginEmail.trim());
                              setResetOtp('');
                              setResetOtpSent(false);
                              setResetErr('');
                              setForgotMode(true);
                            }}
                            className="text-xs font-semibold text-sky-700 dark:text-amber-300 hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loginLoading}
                        className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-60 font-semibold text-sm cursor-pointer"
                      >
                        {loginLoading ? 'Signing in…' : 'Sign In'}
                      </button>
                    </form>

                    <div className="mt-5 pt-5 border-t border-slate-200/70 dark:border-white/10 text-center">
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        New here?{' '}
                        <button
                          type="button"
                          onClick={() => openAuthView('register')}
                          className="text-sky-700 dark:text-amber-300 font-semibold hover:underline cursor-pointer"
                        >
                          Register an account
                        </button>
                      </p>
                    </div>
                  </>
                )}
              </div>
            </motion.section>
          )}

          {activeView === 'register' && (
            <motion.section
              key="register"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md mx-auto w-full px-5 py-8 sm:py-10"
            >
              <button
                type="button"
                onClick={() => openAuthView('landing')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white mb-5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to home
              </button>

              <div className="glass-card rounded-3xl p-6 sm:p-8">
                {/* Clean Sign In / Register Mode Switcher */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-900/5 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 mb-6">
                  <button
                    type="button"
                    onClick={() => openAuthView('login')}
                    className="min-h-[38px] rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegErr('')}
                    className="min-h-[38px] rounded-xl text-xs font-bold bg-white dark:bg-white/15 text-slate-950 dark:text-white shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Register
                  </button>
                </div>

                <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Create account</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Join AadityaTg.Store to access OTP numbers, accounts, and digital services.
                </p>

                {googleAuthConfig.enabled ? (
                  <div className="mt-5">
                    <button
                      type="button"
                      disabled={googleLoading || regLoading}
                      onClick={() => handleGoogleAuth('register')}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white dark:bg-zinc-950/95 hover:bg-slate-50 dark:hover:bg-zinc-900 disabled:opacity-60 border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-100 font-semibold text-sm inline-flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-2xs cursor-pointer"
                    >
                      <GoogleIcon className="w-5 h-5 shrink-0" />
                      <span>{googleLoading ? 'Connecting Google…' : 'Continue with Google'}</span>
                    </button>

                    <div className="relative my-5 flex items-center">
                      <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                      <span className="mx-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                        or register with email
                      </span>
                      <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                    </div>
                  </div>
                ) : (
                  <div className="mt-5" />
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  {regErr && (
                    <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                      {regErr}
                    </div>
                  )}

                  <div>
                    <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                      Email / Gmail address
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reg-email"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => {
                            setRegEmail(e.target.value);
                            if (regOtpSent) {
                              setRegOtpSent(false);
                              setRegOtp('');
                            }
                          }}
                          placeholder="you@gmail.com"
                          autoComplete="email"
                          className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                        />
                      </div>
                      {needsRegisterOtp && (
                        <button
                          type="button"
                          disabled={regSendingOtp || regCooldown > 0 || !regEmail.includes('@')}
                          onClick={() => void handleSendRegisterOtp()}
                          className="min-h-[46px] px-3.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-55 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                        >
                          {regSendingOtp
                            ? 'Sending…'
                            : regCooldown > 0
                              ? `${regCooldown}s`
                              : regOtpSent
                                ? 'Resend'
                                : 'Send OTP'}
                        </button>
                      )}
                    </div>
                    {needsRegisterOtp && !regOtpSent && (
                      <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        Gmail OTP verification required before account creation
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-pass" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-pass"
                        type={showRegPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regPass}
                        onChange={(e) => setRegPass(e.target.value)}
                        placeholder="Minimum 6 characters"
                        autoComplete="new-password"
                        className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPass((v) => !v)}
                        aria-label={showRegPass ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
                      >
                        {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {needsRegisterOtp && regOtpSent && (
                    <div className="space-y-2.5 pt-1">
                      <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium truncate">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          OTP sent to {regEmail.trim()}
                        </span>
                        <button
                          type="button"
                          disabled={regCooldown > 0 || regSendingOtp}
                          onClick={() => void handleSendRegisterOtp()}
                          className="font-semibold underline disabled:no-underline disabled:opacity-60 cursor-pointer shrink-0 inline-flex items-center gap-1"
                        >
                          <RefreshCw className={`w-3 h-3 ${regSendingOtp ? 'animate-spin' : ''}`} />
                          {regCooldown > 0 ? `${regCooldown}s` : 'Resend'}
                        </button>
                      </div>

                      <div>
                        <label htmlFor="reg-otp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          Gmail Verification OTP (6 digits)
                        </label>
                        <div className="relative">
                          <ShieldCheck className="w-4 h-4 text-emerald-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="reg-otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            required
                            value={regOtp}
                            onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="Enter 6-digit OTP"
                            className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-mono tracking-[0.25em] focus:outline-none transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={regLoading || regSendingOtp}
                    className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-60 font-semibold text-sm cursor-pointer"
                  >
                    {needsRegisterOtp
                      ? !regOtpSent
                        ? regSendingOtp
                          ? 'Sending Verification OTP…'
                          : 'Send Gmail OTP & Continue'
                        : regLoading
                          ? 'Verifying & Creating Account…'
                          : 'Verify OTP & Register'
                      : regLoading
                        ? 'Creating account…'
                        : 'Register'}
                  </button>
                </form>

                <div className="mt-5 pt-5 border-t border-slate-200/70 dark:border-white/10 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => openAuthView('login')}
                      className="text-violet-700 dark:text-amber-300 font-semibold hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
