import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { LiveAmbientBackdrop } from './LiveAmbientBackdrop';
import { BrandLogo } from './BrandLogo';

export const GmailVerificationGate: React.FC = () => {
  const {
    currentUser,
    sendProfileEmailOtp,
    verifyProfileEmailOtp,
    refreshUserState,
    logoutUser,
    theme,
    toggleTheme,
  } = useStore();

  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [err, setErr] = useState('');

  const isDark = theme === 'dark';

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  if (!currentUser) return null;

  const handleSendOtp = async () => {
    setErr('');
    setSending(true);
    const res = await sendProfileEmailOtp();
    setSending(false);
    if (!res.ok) {
      if (res.resendAfterSec && res.resendAfterSec > 0) {
        setCooldown(res.resendAfterSec);
      }
      setErr(res.error || 'Could not send verification OTP to your Gmail.');
      return;
    }
    setOtpSent(true);
    setCooldown(res.resendAfterSec || 30);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!otpSent) {
      await handleSendOtp();
      return;
    }
    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setErr('Please enter the 6-digit OTP received on your Gmail.');
      return;
    }
    setVerifying(true);
    const res = await verifyProfileEmailOtp(cleanOtp);
    setVerifying(false);
    if (!res.ok) {
      setErr(res.error || 'Invalid or expired OTP code.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshUserState();
    setRefreshing(false);
  };

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100 flex flex-col">
      <LiveAmbientBackdrop variant="ambient" theme={theme} className="fixed inset-0 -z-10" />

      <header className="sticky top-0 z-30 glass-header">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-amber-300 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-900" />}
              <span className="hidden sm:inline text-slate-800 dark:text-slate-200">
                {isDark ? 'White' : 'Dark'}
              </span>
            </button>
            <button
              type="button"
              onClick={logoutUser}
              className="min-h-[40px] px-3.5 rounded-xl border border-red-200 dark:border-red-500/30 bg-white/80 dark:bg-red-950/30 hover:bg-red-50 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.section
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="w-full max-w-md glass-card rounded-[28px] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">
                Verification Required
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                Verify Your Gmail
              </h1>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
            Verify your Gmail via 6-digit OTP to unlock TG Accounts, WhatsApp OTP, App OTP, SMM, Wallet, and all store features.
          </p>

          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/[0.05] border border-slate-900/10 dark:border-white/15 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">Permanent Account Gmail</div>
                <div className="font-mono text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {currentUser.email}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 shrink-0">
              <Lock className="w-3.5 h-3.5" />
              Locked
            </span>
          </div>

          {err && (
            <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              {err}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            {otpSent && (
              <div className="space-y-3">
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium truncate">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    OTP sent to {currentUser.email}
                  </span>
                  <button
                    type="button"
                    disabled={cooldown > 0 || sending}
                    onClick={() => void handleSendOtp()}
                    className="font-semibold underline disabled:no-underline disabled:opacity-60 cursor-pointer shrink-0 inline-flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3 h-3 ${sending ? 'animate-spin' : ''}`} />
                    {cooldown > 0 ? `${cooldown}s` : 'Resend'}
                  </button>
                </div>

                <div>
                  <label htmlFor="gate-otp" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Enter 6-Digit Gmail OTP
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="gate-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-mono tracking-[0.25em] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={sending || verifying}
              className="w-full min-h-[48px] py-3 rounded-xl btn-premium disabled:opacity-60 font-semibold text-sm cursor-pointer"
            >
              {!otpSent
                ? sending
                  ? 'Sending OTP to Gmail…'
                  : 'Send Gmail OTP'
                : verifying
                  ? 'Verifying OTP…'
                  : 'Verify OTP & Unlock Store'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-zinc-400">
            <span>Account #{currentUser.id}</span>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void handleRefresh()}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-200 hover:underline cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Status
            </button>
          </div>
        </motion.section>
      </main>
    </div>
  );
};
