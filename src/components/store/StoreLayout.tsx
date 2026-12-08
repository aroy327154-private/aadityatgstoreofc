import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Home, ShoppingBag, Wallet, ClipboardList, User, ArrowLeft, Plus, Sun, Moon } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { StorePage } from '../../types';
import { LiveAmbientBackdrop } from './LiveAmbientBackdrop';
import { SnowfallOverlay } from './SnowfallOverlay';
import { BrandLogo } from './BrandLogo';
import { CurvedGlassSidebar } from './CurvedGlassSidebar';
import { CircularIntroSplash, CircularPortalPage } from './CircularMotionPrimitives';

const ThreeLinesIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={className} aria-hidden="true">
    <line x1="4" y1="6.5" x2="20" y2="6.5" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17.5" x2="20" y2="17.5" />
  </svg>
);

interface StoreLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS: {
  key: 'home' | 'store' | 'wallet' | 'orders' | 'profile';
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'store', label: 'Store', icon: ShoppingBag },
  { key: 'wallet', label: 'Wallet', icon: Wallet },
  { key: 'orders', label: 'Orders', icon: ClipboardList },
  { key: 'profile', label: 'Account', icon: User },
];

const ACTIVE_MAP: Record<StorePage, 'home' | 'store' | 'wallet' | 'orders' | 'profile'> = {
  landing: 'home',
  login: 'home',
  register: 'home',
  home: 'home',
  store: 'store',
  countries: 'store',
  buy: 'store',
  digital: 'store',
  smm: 'store',
  wallet: 'wallet',
  deposit: 'wallet',
  redeem: 'home',
  orders: 'orders',
  'order-result': 'orders',
  profile: 'profile',
  'reseller-api': 'profile',
  support: 'profile',
  'new-ticket': 'profile',
  'ticket-chat': 'profile',
};

export const StoreLayout: React.FC<StoreLayoutProps> = ({ children }) => {
  const { storePage, navigateStore, currentUser, isViewAs, exitViewAs, theme, toggleTheme } = useStore();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [currentUser?.avatar]);

  const activeTab = ACTIVE_MAP[storePage] || 'home';
  const isDark = theme === 'dark';
  const hasAvatar = Boolean(currentUser?.avatar && !avatarFailed);
  const userInitial = (currentUser?.name || currentUser?.email || 'A')[0].toUpperCase();

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100 md:pl-[88px] flex flex-col">
      <CircularIntroSplash />
      <LiveAmbientBackdrop variant="ambient" theme={theme} className="fixed inset-0 -z-10" />
      <SnowfallOverlay tone={isDark ? 'dark' : 'light'} className="fixed inset-0 z-20" />
      <CurvedGlassSidebar expanded={sidebarExpanded} onSetExpanded={setSidebarExpanded} />

      {isViewAs && currentUser && (
        <div className="bg-slate-950/95 backdrop-blur-md text-white text-xs py-2 px-4 border-b border-white/10">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <span className="truncate">
              Viewing storefront as <strong className="font-semibold">{currentUser.name}</strong> ({currentUser.email})
            </span>
            <button
              type="button"
              onClick={exitViewAs}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Admin
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 glass-header">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: 3-Line Glass Sidebar Button (Left Side) + Custom Brand Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarExpanded((prev) => !prev)}
              aria-label="Open All Services & Account Menu"
              aria-expanded={sidebarExpanded}
              title="All Services · Add Funds · Reseller & Menu"
              className={`min-h-[40px] w-10 rounded-full border inline-flex items-center justify-center shrink-0 transition-all active:scale-[0.94] cursor-pointer ${
                sidebarExpanded
                  ? 'border-slate-900 dark:border-white bg-slate-950 dark:bg-white text-white dark:text-black shadow-sm'
                  : 'border-slate-200/90 dark:border-white/18 bg-white/85 dark:bg-white/10 hover:bg-slate-100 dark:hover:bg-white/18 text-slate-800 dark:text-white backdrop-blur-md'
              }`}
            >
              <ThreeLinesIcon className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => navigateStore('home')}
              aria-label="AadityaTg.Store Home"
              className="inline-flex items-center bg-transparent whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 rounded-lg"
            >
              <BrandLogo />
            </button>
          </div>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateStore(item.key)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-slate-950 dark:text-amber-300 font-semibold'
                      : 'text-slate-500 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] rounded-full bg-slate-950 dark:bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Top Profile Avatar Button + Desktop Add Funds */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              className="min-h-[40px] px-2.5 sm:px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-zinc-950 hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-800 dark:text-amber-300 inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 shadow-xs active:scale-[0.96] transition-all cursor-pointer"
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
              onClick={() => navigateStore('profile')}
              aria-label="Open Profile"
              title={currentUser?.name ? `${currentUser.name} — Profile` : 'Profile'}
              className={`min-h-[40px] pl-1 pr-2.5 sm:pr-3 rounded-xl border inline-flex items-center gap-2 whitespace-nowrap shrink-0 active:scale-[0.97] transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-slate-900 dark:border-amber-400/70 bg-slate-950 dark:bg-amber-400/15 text-white dark:text-amber-200'
                  : 'border-slate-200 dark:border-white/15 bg-white dark:bg-zinc-950 hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-900 dark:text-zinc-100'
              }`}
            >
              <span className="w-8 h-8 rounded-lg overflow-hidden bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 flex items-center justify-center font-display text-xs font-bold shrink-0">
                {hasAvatar ? (
                  <img
                    src={currentUser!.avatar}
                    alt={currentUser?.name || 'Profile photo'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  userInitial
                )}
              </span>
              <span className="text-xs font-semibold max-w-[80px] truncate">Profile</span>
            </button>

            <button
              type="button"
              onClick={() => navigateStore('deposit')}
              className="hidden lg:inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl btn-premium text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Funds
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-36 sm:pt-8 md:pb-14">
        <AnimatePresence mode="wait">
          <CircularPortalPage pageKey={storePage}>
            {children}
          </CircularPortalPage>
        </AnimatePresence>
      </main>

      {/* Floating Pure Black Crystal Liquid-Glass Bottom Bar (#1 Liquid Glass Lens Style) */}
      <div className="md:hidden fixed dock-safe-bottom inset-x-3.5 sm:inset-x-6 z-40 pointer-events-none flex justify-center">
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto relative w-full max-w-[430px] h-[72px] px-2 rounded-full glass-dock grid grid-cols-5 items-center gap-1 overflow-hidden"
        >
          {/* Specular liquid glass top highlight rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/85 dark:via-white/55 to-transparent"
          />

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateStore(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative h-[56px] rounded-full flex flex-col items-center justify-center gap-1 transition-colors select-none cursor-pointer active:scale-[0.92] ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600/85 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="absolute inset-0 rounded-full
                      bg-gradient-to-b from-white/95 via-zinc-100/85 to-zinc-200/75
                      dark:from-white/26 dark:via-white/14 dark:to-white/6
                      border border-slate-900/15 dark:border-white/40
                      shadow-[inset_0_1.5px_1px_rgba(255,255,255,1),0_8px_20px_-6px_rgba(0,0,0,0.22)]
                      dark:shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.65),0_8px_24px_-4px_rgba(255,255,255,0.16)]"
                  />
                )}
                {item.key === 'profile' && hasAvatar ? (
                  <img
                    src={currentUser!.avatar}
                    alt={currentUser?.name || 'Account'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className={`relative z-10 w-[22px] h-[22px] rounded-full object-cover ring-1 ${
                      isActive ? 'ring-slate-900 dark:ring-white scale-105' : 'ring-slate-300 dark:ring-white/30'
                    }`}
                  />
                ) : (
                  <Icon
                    className={`relative z-10 w-[21px] h-[21px] transition-transform duration-200 ${
                      isActive ? '-translate-y-[1px] scale-110 text-slate-950 dark:text-white' : ''
                    }`}
                    strokeWidth={isActive ? 2.3 : 1.85}
                  />
                )}
                <span
                  className={`relative z-10 text-[11px] leading-none tracking-tight whitespace-nowrap ${
                    isActive ? 'font-bold text-slate-950 dark:text-white' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
