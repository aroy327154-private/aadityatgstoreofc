import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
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

interface OtpCodeBoxesProps {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

const OtpCodeBoxes: React.FC<OtpCodeBoxesProps> = ({ value, onChange, disabled = false, autoFocus = true }) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  useEffect(() => {
    if (autoFocus) {
      const idx = Math.min(value.length, 5);
      inputRefs.current[idx]?.focus();
    }
    // Focus only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const arr = [...digits];
      arr[index] = '';
      onChange(arr.join(''));
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const arr = [...digits];
    arr[index] = cleaned[0];
    const nextVal = arr.join('').slice(0, 6);
    onChange(nextVal);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const arr = [...digits];
        arr[index] = '';
        onChange(arr.join(''));
      } else if (index > 0) {
        const arr = [...digits];
        arr[index - 1] = '';
        onChange(arr.join(''));
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5" role="group" aria-label="6-digit OTP verification code">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          disabled={disabled}
          value={digit}
          aria-label={`OTP digit ${i + 1}`}
          onChange={(e) => updateAt(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`w-full h-12 sm:h-14 rounded-xl text-center font-mono text-xl font-bold tabular-nums glass-input transition-all focus:outline-none ${
            digit
              ? 'border-emerald-500/70 dark:border-amber-400/70 ring-1 ring-emerald-500/20 dark:ring-amber-400/20'
              : ''
          }`}
        />
      ))}
    </div>
  );
};

export const StoreAuth: React.FC = () => {
  const {
    storePage,
    navigateStore,
    loginUser,
    sendAuthOtp,
    verifyAuthOtp,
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

  // Professional 3-step Reset Password state: 'email' -> 'otp' -> 'password'
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStep, setResetStep] = useState<'email' | 'otp' | 'password'>('email');
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);
  const [showResetConfirmPass, setShowResetConfirmPass] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [resetSending, setResetSending] = useState(false);
  const [resetVerifying, setResetVerifying] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetErr, setResetErr] = useState('');

  // Clean 2-step Register state: 'details' -> 'otp' (only when OTP required)
  const [regStep, setRegStep] = useState<'details' | 'otp'>('details');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [regOtp, setRegOtp] = useState('');
  const [forceRegOtp, setForceRegOtp] = useState(false);
  const [regCooldown, setRegCooldown] = useState(0);
  const [regSendingOtp, setRegSendingOtp] = useState(false);
  const [regErr, setRegErr] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const needsRegisterOtp = Boolean(emailOtpConfig.requireOnRegister || forceRegOtp);

  // Reset transient error/step states cleanly and sync live OTP/Google auth config on view change
  useEffect(() => {
    setLoginErr('');
    setRegErr('');
    setResetErr('');
    if (activeView !== 'login') {
      setForgotMode(false);
      setResetStep('email');
      setResetOtp('');
      setResetPass('');
      setResetConfirmPass('');
    }
    if (activeView !== 'register') {
      setRegStep('details');
      setRegOtp('');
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
    setResetStep('email');
    setResetOtp('');
    setResetPass('');
    setResetConfirmPass('');
    setRegStep('details');
    setRegOtp('');
    navigateStore(target);
  };

  const openForgotPasswordFlow = () => {
    setLoginErr('');
    setResetErr('');
    setResetEmail(loginEmail.trim());
    setResetOtp('');
    setResetPass('');
    setResetConfirmPass('');
    setResetStep('email');
    setForgotMode(true);
  };

  const exitForgotPasswordFlow = () => {
    setResetErr('');
    setForgotMode(false);
    setResetStep('email');
    setResetOtp('');
    setResetPass('');
    setResetConfirmPass('');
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

  // Reset Password Step 1: Send OTP (single button)
  const handleSendResetOtp = async (isResend = false) => {
    setResetErr('');
    const targetEmail = resetEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setResetErr('Please enter your registered Gmail / email address.');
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
    setResetCooldown(res.resendAfterSec || 30);
    if (!isResend) {
      setResetOtp('');
      setResetStep('otp');
    }
  };

  const handleResetStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSendResetOtp(false);
  };

  // Reset Password Step 2: Verify 6-digit OTP on dedicated OTP screen
  const handleResetStep2Verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetErr('');
    const cleanOtp = resetOtp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setResetErr('Please enter all 6 digits of the OTP sent to your Gmail.');
      return;
    }
    setResetVerifying(true);
    const res = await verifyAuthOtp(resetEmail.trim(), 'reset', cleanOtp);
    setResetVerifying(false);
    if (!res.ok) {
      setResetErr(res.error || 'Invalid or expired OTP code. Please try again.');
      return;
    }
    setResetPass('');
    setResetConfirmPass('');
    setResetStep('password');
  };

  // Reset Password Step 3: Enter New Password & Confirm New Password
  const handleResetStep3Save = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetErr('');
    if (resetPass.length < 6) {
      setResetErr('New password must be at least 6 characters.');
      return;
    }
    if (resetPass !== resetConfirmPass) {
      setResetErr('Both passwords do not match. Please enter the same password again.');
      return;
    }
    const cleanOtp = resetOtp.replace(/\D/g, '').slice(0, 6);
    setResetLoading(true);
    const res = await resetPasswordWithOtp(resetEmail.trim(), cleanOtp, resetPass);
    setResetLoading(false);
    if (!res.ok && res.error) {
      setResetErr(res.error);
      if (/expired|invalid otp/i.test(res.error)) {
        setResetStep('otp');
      }
    }
  };

  // Register Step 1 & Step 2 (clean single-button flow)
  const handleSendRegisterOtp = async (isResend = false) => {
    setRegErr('');
    const targetEmail = regEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setRegErr('Please enter a valid Gmail address.');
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
    setRegCooldown(res.resendAfterSec || 30);
    if (!isResend) {
      setRegOtp('');
      setRegStep('otp');
    }
  };

  const handleRegisterStep1Submit = async (e: React.FormEvent) => {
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

    if (needsRegisterOtp) {
      await handleSendRegisterOtp(false);
      return;
    }

    setRegLoading(true);
    const res = await registerUser(cleanName, cleanEmail, regPass);
    setRegLoading(false);
    if (!res.ok) {
      if (res.otpRequired) {
        setForceRegOtp(true);
        await handleSendRegisterOtp(false);
        return;
      }
      if (res.error) setRegErr(res.error);
    }
  };

  const handleRegisterStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegErr('');
    const cleanOtp = regOtp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setRegErr('Please enter all 6 digits of the OTP sent to your Gmail.');
      return;
    }
    setRegLoading(true);
    const res = await registerUser(regName.trim(), regEmail.trim(), regPass, cleanOtp);
    setRegLoading(false);
    if (!res.ok && res.error) {
      setRegErr(res.error);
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

  const passwordsMatch = resetPass.length >= 6 && resetConfirmPass.length > 0 && resetPass === resetConfirmPass;
  const passwordsMismatch = resetConfirmPass.length > 0 && resetPass !== resetConfirmPass;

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

          {/* Theme Toggle + Clean Home Auth Buttons (Sign In & Register) */}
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

            {!forgotMode && (
              <>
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
              </>
            )}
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
                onOpenReseller={() => openAuthView('register')}
                primaryLabel="Get Started"
                isDark={isDark}
              />

              <footer className="pt-4 pb-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-zinc-400 border-t border-slate-200/60 dark:border-white/10">
                <div>AadityaTg.Store · Telegram Accounts, WhatsApp, App OTP &amp; SMM</div>
                <div>Secure Instant Automated Delivery</div>
              </footer>
            </motion.div>
          )}

          {activeView === 'login' && (
            <motion.section
              key={forgotMode ? `forgot-${resetStep}` : 'login-form'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md mx-auto w-full px-5 py-8 sm:py-10"
            >
              <button
                type="button"
                onClick={() => (forgotMode ? exitForgotPasswordFlow() : openAuthView('landing'))}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white mb-5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {forgotMode ? 'Back to Sign In' : 'Back to home'}
              </button>

              <div className="glass-card rounded-3xl p-6 sm:p-8">
                {forgotMode ? (
                  <>
                    {/* Professional 3-Step Indicator (Zero Sign In / Register tabs here!) */}
                    <div className="flex items-center gap-2 mb-6" aria-label="Password reset progress">
                      {[
                        { key: 'email', num: 1, label: 'Gmail' },
                        { key: 'otp', num: 2, label: 'Verify OTP' },
                        { key: 'password', num: 3, label: 'New Password' },
                      ].map((step, idx) => {
                        const order = { email: 0, otp: 1, password: 2 };
                        const currentIdx = order[resetStep];
                        const done = idx < currentIdx;
                        const active = idx === currentIdx;
                        return (
                          <React.Fragment key={step.key}>
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors ${
                                  done
                                    ? 'bg-emerald-500 text-white'
                                    : active
                                      ? 'bg-slate-950 dark:bg-amber-400 text-white dark:text-black'
                                      : 'bg-slate-200/80 dark:bg-white/10 text-slate-500 dark:text-zinc-400'
                                }`}
                              >
                                {done ? <Check className="w-3.5 h-3.5" /> : step.num}
                              </span>
                              <span
                                className={`text-[11px] font-semibold truncate ${
                                  active
                                    ? 'text-slate-950 dark:text-white'
                                    : done
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-slate-400 dark:text-zinc-500'
                                }`}
                              >
                                {step.label}
                              </span>
                            </div>
                            {idx < 2 && (
                              <div
                                className={`flex-1 h-[2px] rounded-full ${
                                  idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-white/12'
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {resetErr && (
                      <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                        {resetErr}
                      </div>
                    )}

                    {/* STEP 1: Enter Registered Gmail + Single "Send OTP" Button */}
                    {resetStep === 'email' && (
                      <form onSubmit={handleResetStep1Submit} className="space-y-5">
                        <div>
                          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300 flex items-center justify-center mb-3">
                            <KeyRound className="w-5 h-5" />
                          </div>
                          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                            Reset Password
                          </h1>
                          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                            Enter your registered Gmail address and we&apos;ll send a 6-digit verification code.
                          </p>
                        </div>

                        <div>
                          <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
                            Registered Gmail / Email
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="reset-email"
                              type="email"
                              required
                              autoFocus
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              placeholder="you@gmail.com"
                              className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={resetSending || !resetEmail.includes('@')}
                          className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-55 font-semibold text-sm cursor-pointer"
                        >
                          {resetSending ? 'Sending OTP…' : 'Send OTP'}
                        </button>
                      </form>
                    )}

                    {/* STEP 2: Dedicated Professional 6-Box OTP Verification Page */}
                    {resetStep === 'otp' && (
                      <form onSubmit={handleResetStep2Verify} className="space-y-5">
                        <div>
                          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                            Enter Verification Code
                          </h1>
                          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                            We sent a 6-digit code to{' '}
                            <span className="font-semibold text-slate-900 dark:text-white break-all">
                              {resetEmail.trim()}
                            </span>
                            .{' '}
                            <button
                              type="button"
                              onClick={() => {
                                setResetErr('');
                                setResetOtp('');
                                setResetStep('email');
                              }}
                              className="text-amber-700 dark:text-amber-300 font-semibold hover:underline cursor-pointer"
                            >
                              Change
                            </button>
                          </p>
                        </div>

                        <div className="space-y-3">
                          <OtpCodeBoxes
                            value={resetOtp}
                            onChange={setResetOtp}
                            disabled={resetVerifying}
                            autoFocus
                          />

                          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 pt-1">
                            <span>Didn&apos;t receive the code?</span>
                            <button
                              type="button"
                              disabled={resetCooldown > 0 || resetSending}
                              onClick={() => void handleSendResetOtp(true)}
                              className="font-semibold text-slate-900 dark:text-amber-300 hover:underline disabled:no-underline disabled:opacity-55 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className={`w-3 h-3 ${resetSending ? 'animate-spin' : ''}`} />
                              {resetSending
                                ? 'Sending…'
                                : resetCooldown > 0
                                  ? `Resend in ${resetCooldown}s`
                                  : 'Resend OTP'}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={resetVerifying || resetOtp.length !== 6}
                          className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-55 font-semibold text-sm cursor-pointer"
                        >
                          {resetVerifying ? 'Verifying OTP…' : 'Verify OTP'}
                        </button>
                      </form>
                    )}

                    {/* STEP 3: Create New Password + Re-enter New Password */}
                    {resetStep === 'password' && (
                      <form onSubmit={handleResetStep3Save} className="space-y-4">
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            OTP Verified
                          </div>
                          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                            Set New Password
                          </h1>
                          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                            Create a strong new password for your account.
                          </p>
                        </div>

                        <div>
                          <label htmlFor="reset-new-pass" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
                            New Password
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="reset-new-pass"
                              type={showResetPass ? 'text' : 'password'}
                              required
                              autoFocus
                              minLength={6}
                              value={resetPass}
                              onChange={(e) => setResetPass(e.target.value)}
                              placeholder="Enter new password (min 6 chars)"
                              autoComplete="new-password"
                              className="w-full min-h-[48px] pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => setShowResetPass((v) => !v)}
                              aria-label={showResetPass ? 'Hide new password' : 'Show new password'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 p-1 cursor-pointer"
                            >
                              {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="reset-confirm-pass" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
                            Re-enter New Password
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="reset-confirm-pass"
                              type={showResetConfirmPass ? 'text' : 'password'}
                              required
                              minLength={6}
                              value={resetConfirmPass}
                              onChange={(e) => setResetConfirmPass(e.target.value)}
                              placeholder="Confirm your new password"
                              autoComplete="new-password"
                              className="w-full min-h-[48px] pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => setShowResetConfirmPass((v) => !v)}
                              aria-label={showResetConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 p-1 cursor-pointer"
                            >
                              {showResetConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          {passwordsMatch && (
                            <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Passwords match
                            </p>
                          )}
                          {passwordsMismatch && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                              Passwords do not match
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={resetLoading || resetPass.length < 6 || resetPass !== resetConfirmPass}
                          className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-55 font-semibold text-sm cursor-pointer mt-2"
                        >
                          {resetLoading ? 'Updating Password…' : 'Save New Password & Sign In'}
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <>
                    <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
                    <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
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
                          <span className="mx-3 text-xs font-medium text-slate-500 dark:text-zinc-400">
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
                        <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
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
                        <label htmlFor="login-pass" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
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
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 p-1 cursor-pointer"
                          >
                            {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>

                        {/* Forgot Password button positioned cleanly BELOW the Password input box */}
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={openForgotPasswordFlow}
                            className="text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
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
                      <p className="text-sm text-slate-600 dark:text-zinc-400">
                        New here?{' '}
                        <button
                          type="button"
                          onClick={() => openAuthView('register')}
                          className="text-slate-950 dark:text-amber-300 font-semibold hover:underline cursor-pointer"
                        >
                          Create an account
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
              key={`register-${regStep}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md mx-auto w-full px-5 py-8 sm:py-10"
            >
              <button
                type="button"
                onClick={() => {
                  if (regStep === 'otp') {
                    setRegErr('');
                    setRegOtp('');
                    setRegStep('details');
                  } else {
                    openAuthView('landing');
                  }
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white mb-5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {regStep === 'otp' ? 'Edit details' : 'Back to home'}
              </button>

              <div className="glass-card rounded-3xl p-6 sm:p-8">
                {regStep === 'otp' ? (
                  <form onSubmit={handleRegisterStep2Submit} className="space-y-5">
                    <div>
                      <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Verify Your Gmail
                      </h1>
                      <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                        Enter the 6-digit OTP sent to{' '}
                        <span className="font-semibold text-slate-900 dark:text-white break-all">
                          {regEmail.trim()}
                        </span>
                        .
                      </p>
                    </div>

                    {regErr && (
                      <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                        {regErr}
                      </div>
                    )}

                    <div className="space-y-3">
                      <OtpCodeBoxes
                        value={regOtp}
                        onChange={setRegOtp}
                        disabled={regLoading}
                        autoFocus
                      />

                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 pt-1">
                        <span>Didn&apos;t receive the code?</span>
                        <button
                          type="button"
                          disabled={regCooldown > 0 || regSendingOtp}
                          onClick={() => void handleSendRegisterOtp(true)}
                          className="font-semibold text-slate-900 dark:text-amber-300 hover:underline disabled:no-underline disabled:opacity-55 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${regSendingOtp ? 'animate-spin' : ''}`} />
                          {regSendingOtp
                            ? 'Sending…'
                            : regCooldown > 0
                              ? `Resend in ${regCooldown}s`
                              : 'Resend OTP'}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={regLoading || regOtp.length !== 6}
                      className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-55 font-semibold text-sm cursor-pointer"
                    >
                      {regLoading ? 'Creating Account…' : 'Verify OTP & Create Account'}
                    </button>
                  </form>
                ) : (
                  <>
                    <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Create account</h1>
                    <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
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
                          <span className="mx-3 text-xs font-medium text-slate-500 dark:text-zinc-400">
                            or register with email
                          </span>
                          <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-5" />
                    )}

                    <form onSubmit={handleRegisterStep1Submit} className="space-y-4">
                      {regErr && (
                        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
                          {regErr}
                        </div>
                      )}

                      <div>
                        <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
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
                        <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
                          Email / Gmail address
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="reg-email"
                            type="email"
                            required
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="you@gmail.com"
                            autoComplete="email"
                            className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm focus:outline-none transition-colors"
                          />
                        </div>
                        {needsRegisterOtp && (
                          <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            A 6-digit verification OTP will be sent to this Gmail
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="reg-pass" className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1.5">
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
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 p-1 cursor-pointer"
                          >
                            {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={regLoading || regSendingOtp}
                        className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-60 font-semibold text-sm cursor-pointer"
                      >
                        {needsRegisterOtp
                          ? regSendingOtp
                            ? 'Sending OTP…'
                            : 'Send OTP & Continue'
                          : regLoading
                            ? 'Creating account…'
                            : 'Create Account'}
                      </button>
                    </form>

                    <div className="mt-5 pt-5 border-t border-slate-200/70 dark:border-white/10 text-center">
                      <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => openAuthView('login')}
                          className="text-slate-950 dark:text-amber-300 font-semibold hover:underline cursor-pointer"
                        >
                          Sign In
                        </button>
                      </p>
                    </div>
                  </>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
