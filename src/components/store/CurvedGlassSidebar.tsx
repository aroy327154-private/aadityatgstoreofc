import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Crown,
  Gift,
  Headphones,
  Home,
  KeyRound,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Moon,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sun,
  TrendingUp,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { formatMoneyCompact } from '../../lib/format';
import { StorePage } from '../../types';
import { BrandLogo } from './BrandLogo';

interface CurvedGlassSidebarProps {
  expanded: boolean;
  onSetExpanded: (next: boolean) => void;
}

export const CurvedGlassSidebar: React.FC<CurvedGlassSidebarProps> = ({ expanded, onSetExpanded }) => {
  const {
    storePage,
    navigateStore,
    setCurrentServer,
    currentServer,
    currentUser,
    userState,
    logoutUser,
    theme,
    toggleTheme,
  } = useStore();

  const [servicesOpen, setServicesOpen] = useState(true);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [currentUser?.avatar]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expanded) {
        onSetExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded, onSetExpanded]);

  const isDark = theme === 'dark';
  const hasAvatar = Boolean(currentUser?.avatar && !avatarFailed);
  const userInitial = (currentUser?.name || currentUser?.email || 'A')[0].toUpperCase();
  const displayName = currentUser?.name || currentUser?.email.split('@')[0] || 'Member';
  const isResellerActive = Boolean(currentUser?.isResellerActive || userState?.pricingBenefits?.isResellerActive);

  const goPage = (page: StorePage) => {
    navigateStore(page);
    onSetExpanded(false);
  };

  const goServer = (srv: 1 | 2 | 3) => {
    setCurrentServer(srv);
    navigateStore('countries');
    onSetExpanded(false);
  };

  const serviceSubItems = [
    {
      id: 'srv1',
      label: 'TG Accounts',
      meta: 'Server 1',
      icon: Send,
      active: storePage === 'countries' && currentServer === 1,
      onClick: () => goServer(1),
    },
    {
      id: 'srv2',
      label: 'WhatsApp OTP',
      meta: 'Server 2',
      icon: MessageSquare,
      active: storePage === 'countries' && currentServer === 2,
      onClick: () => goServer(2),
    },
    {
      id: 'srv3',
      label: 'All App OTP',
      meta: 'Server 3',
      icon: ShieldCheck,
      active: storePage === 'countries' && currentServer === 3,
      onClick: () => goServer(3),
    },
    {
      id: 'digital',
      label: 'Digital Shop',
      meta: `${userState?.digital.length || 0} items`,
      icon: ShoppingBag,
      active: storePage === 'digital',
      onClick: () => goPage('digital'),
    },
    {
      id: 'smm',
      label: 'SMM Growth',
      meta: 'Wholesale',
      icon: TrendingUp,
      active: storePage === 'smm',
      onClick: () => goPage('smm'),
    },
  ];

  const collapsedRailItems = [
    { id: 'home', label: 'Home', icon: Home, active: storePage === 'home', onClick: () => goPage('home') },
    {
      id: 'store',
      label: 'All Services',
      icon: LayoutGrid,
      active: storePage === 'store' || storePage === 'countries' || storePage === 'digital' || storePage === 'smm',
      onClick: () => onSetExpanded(true),
    },
    { id: 'srv1', label: 'TG Accounts', icon: Send, active: storePage === 'countries' && currentServer === 1, onClick: () => goServer(1) },
    { id: 'srv2', label: 'WhatsApp OTP', icon: MessageSquare, active: storePage === 'countries' && currentServer === 2, onClick: () => goServer(2) },
    { id: 'srv3', label: 'App OTP', icon: ShieldCheck, active: storePage === 'countries' && currentServer === 3, onClick: () => goServer(3) },
    { id: 'deposit', label: 'Add Funds', icon: Plus, active: storePage === 'deposit', onClick: () => goPage('deposit') },
    { id: 'wallet', label: 'Wallet', icon: Wallet, active: storePage === 'wallet', onClick: () => goPage('wallet') },
    { id: 'orders', label: 'Orders', icon: ClipboardList, active: storePage === 'orders' || storePage === 'order-result', onClick: () => goPage('orders') },
    { id: 'redeem', label: 'Redeem Code', icon: Gift, active: storePage === 'redeem', onClick: () => goPage('redeem') },
    { id: 'reseller', label: 'Reseller API', icon: KeyRound, active: storePage === 'reseller-api', onClick: () => goPage('reseller-api') },
    { id: 'support', label: 'Support', icon: Headphones, active: storePage === 'support' || storePage === 'new-ticket' || storePage === 'ticket-chat', onClick: () => goPage('support') },
  ];

  return (
    <>
      {/* Backdrop scrim when expanded */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="glass-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => onSetExpanded(false)}
            className="fixed inset-0 z-50 bg-slate-950/45 dark:bg-black/68"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Desktop Collapsed Curved Obsidian Glass Pill Rail */}
      {!expanded && (
        <motion.aside
          aria-label="Quick services rail"
          initial={{ opacity: 0, x: -24, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="hidden md:flex fixed left-3.5 top-20 bottom-5 z-30 w-[64px] rounded-full flex-col items-center justify-between py-3 px-2 select-none transition-all duration-300
            bg-white/82 dark:bg-[#070709]/82 backdrop-blur-2xl
            border border-slate-900/12 dark:border-white/18
            shadow-[0_24px_56px_-14px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.95),inset_-1px_0_0_rgba(255,255,255,0.45)]
            dark:shadow-[0_28px_64px_-16px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.22),inset_-1px_0_0_rgba(255,255,255,0.08)]"
        >
          {/* Specular curved inner highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/40 via-transparent to-black/5 dark:from-white/10 dark:to-black/35"
          />

          <div className="relative z-10 flex flex-col items-center gap-2.5 w-full overflow-y-auto no-scrollbar py-0.5">
            {/* Expand Arrow Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.12, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onSetExpanded(true)}
              aria-label="Expand curved sidebar"
              title="Open All Services & Menu"
              className="w-9 h-9 rounded-full bg-slate-900/6 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/22 border border-slate-900/10 dark:border-white/18 flex items-center justify-center text-slate-800 dark:text-white transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </motion.button>

            {/* User Avatar */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => onSetExpanded(true)}
              title={`${displayName} · ${formatMoneyCompact(currentUser?.balance)}`}
              className="w-9 h-9 rounded-full overflow-hidden bg-slate-950 dark:bg-white text-white dark:text-black font-display text-xs font-bold flex items-center justify-center ring-2 ring-white/80 dark:ring-white/25 shrink-0 cursor-pointer"
            >
              {hasAvatar ? (
                <img
                  src={currentUser!.avatar}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                userInitial
              )}
            </motion.button>

            <div className="w-6 h-[1px] bg-slate-300/70 dark:bg-white/15 my-0.5 shrink-0" />

            {/* Vertical Circular Glass Icon Stack */}
            {collapsedRailItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ scale: 1.12, y: -1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={item.onClick}
                  aria-label={item.label}
                  title={item.label}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                    item.active
                      ? 'bg-slate-950 dark:bg-white text-white dark:text-black shadow-[0_6px_20px_rgba(255,255,255,0.22)] scale-[1.06]'
                      : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-900/8 dark:hover:bg-white/14 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </motion.button>
              );
            })}
          </div>

          {/* Bottom Crystal Notice Emblem + Logout */}
          <div className="relative z-10 flex flex-col items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10 w-full shrink-0">
            <button
              type="button"
              onClick={() => goPage('profile')}
              aria-label="Account Settings"
              title="Profile & Settings"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                storePage === 'profile'
                  ? 'bg-slate-950 dark:bg-white text-white dark:text-black'
                  : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-900/8 dark:hover:bg-white/12'
              }`}
            >
              <User className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={logoutUser}
              aria-label="Sign Out"
              title="Sign Out"
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </motion.aside>
      )}

      {/* Expanded Curved Liquid-Glass Sidebar Drawer */}
      <AnimatePresence>
        {expanded && (
          <motion.aside
            key="curved-glass-expanded"
            aria-label="All services and account menu"
            initial={{
              x: '-105%',
              opacity: 0,
            }}
            animate={{
              x: 0,
              opacity: 1,
            }}
            exit={{
              x: '-105%',
              opacity: 0,
            }}
            transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.78 }}
            className="fixed left-3 sm:left-4 top-3 sm:top-4 bottom-3 sm:bottom-4 z-[60] w-[min(308px,calc(100vw-24px))] rounded-[34px] flex flex-col overflow-hidden will-change-transform
              bg-white/94 dark:bg-[#070709]/90 backdrop-blur-xl
              border border-slate-900/14 dark:border-white/20
              shadow-[0_32px_80px_-16px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.95),inset_-2px_0_18px_rgba(255,255,255,0.35)]
              dark:shadow-[0_36px_90px_-16px_rgba(0,0,0,0.96),inset_0_1px_0_rgba(255,255,255,0.24),inset_-2px_0_18px_rgba(255,255,255,0.06)]"
          >
            {/* Subtle Liquid Glass Rim Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[34px] bg-gradient-to-br from-white/35 via-transparent to-black/5 dark:from-white/10 dark:via-transparent dark:to-white/[0.02]"
            />

            {/* Header Row */}
            <div className="relative z-10 px-5 pt-5 pb-3 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => goPage('home')}
                className="inline-flex items-center cursor-pointer group"
              >
                <BrandLogo size="sm" />
              </button>
              <button
                type="button"
                onClick={() => onSetExpanded(false)}
                aria-label="Collapse menu"
                className="w-9 h-9 rounded-full bg-slate-900/6 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/20 border border-slate-900/10 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 hidden sm:block" />
                <X className="w-4 h-4 sm:hidden" />
              </button>
            </div>

            {/* Animated Wallet Balance & Profile Card inside Sidebar */}
            <div className="relative z-10 mx-4 mb-3 wallet-vault-mini shrink-0">
              <div className="wallet-vault-mini-inner p-3.5 flex items-center justify-between gap-3">
                <div
                  aria-hidden="true"
                  className="wallet-orb-a pointer-events-none absolute -top-8 -right-6 w-24 h-24 rounded-full bg-amber-400/20 blur-xl"
                />
                <div className="relative z-10 flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-amber-300 to-emerald-400 text-black font-display text-sm font-extrabold flex items-center justify-center shrink-0 shadow-md">
                    {hasAvatar ? (
                      <img
                        src={currentUser!.avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      userInitial
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display font-bold text-sm text-white truncate">
                        {displayName}
                      </span>
                      {isResellerActive && <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                    </div>
                    <div className="text-xs font-mono font-bold tabular-nums truncate wallet-amount-metallic">
                      {formatMoneyCompact(currentUser?.balance)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => goPage('deposit')}
                  title="Add Funds"
                  className="relative z-10 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 text-black text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer shadow-sm hover:brightness-105 transition-all"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Scrollable Glass Menu List */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 py-1 space-y-1 no-scrollbar">
              <div className="px-2 pt-1 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                Menu
              </div>

              {/* Home */}
              <button
                type="button"
                onClick={() => goPage('home')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'home'
                    ? 'bg-slate-950/90 dark:bg-white/15 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Home className="w-4 h-4" />
                  <span>Home Showcase</span>
                </span>
              </button>

              {/* All Services Accordion (Matches Bookings Accordion in Video) */}
              <div className="rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/8 dark:border-white/8 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setServicesOpen((prev) => !prev)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-900/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-slate-900/8 dark:bg-white/10 border border-slate-900/12 dark:border-white/15 flex items-center justify-center">
                      <LayoutGrid className="w-3.5 h-3.5 text-slate-900 dark:text-white" />
                    </span>
                    <span>All Services</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      servicesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {servicesOpen && (
                  <div className="px-2 pb-2 space-y-1">
                    {serviceSubItems.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={sub.onClick}
                          className={`w-full pl-4 pr-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-medium transition-all cursor-pointer ${
                            sub.active
                              ? 'bg-slate-950 dark:bg-white/20 text-white font-semibold shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 hover:text-slate-950 dark:hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <SubIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{sub.label}</span>
                          </span>
                          <span className="text-[10px] opacity-70 shrink-0">{sub.meta}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Add Funds & Wallet */}
              <button
                type="button"
                onClick={() => goPage('deposit')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'deposit'
                    ? 'bg-slate-950/90 dark:bg-white/15 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Add Funds</span>
                </span>
                <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatMoneyCompact(currentUser?.balance)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => goPage('wallet')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'wallet'
                    ? 'bg-slate-950/90 dark:bg-white/15 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Wallet className="w-4 h-4" />
                  <span>Wallet &amp; Ledger</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-45" />
              </button>

              <button
                type="button"
                onClick={() => goPage('orders')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'orders' || storePage === 'order-result'
                    ? 'bg-slate-950/90 dark:bg-white/15 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <ClipboardList className="w-4 h-4" />
                  <span>Orders</span>
                </span>
                <span className="text-xs font-mono opacity-75 tabular-nums">{userState?.orders.length || 0}</span>
              </button>

              <button
                type="button"
                onClick={() => goPage('redeem')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'redeem'
                    ? 'bg-slate-950/90 dark:bg-white/15 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Gift className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                  <span>Redeem Code</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-45" />
              </button>

              <button
                type="button"
                onClick={() => goPage('reseller-api')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'reseller-api'
                    ? 'bg-slate-950/90 dark:bg-amber-400/20 text-white dark:text-amber-200 shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <KeyRound className="w-4 h-4 text-amber-500" />
                  <span>Reseller &amp; API</span>
                </span>
                <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                  {isResellerActive ? 'VIP' : '0%'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => goPage('support')}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-sm font-medium transition-all cursor-pointer ${
                  storePage === 'support' || storePage === 'new-ticket' || storePage === 'ticket-chat'
                    ? 'bg-slate-950/90 dark:bg-white/15 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Headphones className="w-4 h-4" />
                  <span>Support Desk</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-45" />
              </button>

            </div>

            {/* Bottom Controls: Theme, Profile & Sign Out */}
            <div className="relative z-10 px-4 py-3 border-t border-slate-200/70 dark:border-white/10 space-y-1 shrink-0">
              <div className="grid grid-cols-2 gap-2 mb-1">
                <button
                  type="button"
                  onClick={() => goPage('profile')}
                  className="px-3 py-2 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/12 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-3 py-2 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/12 text-xs font-semibold text-slate-800 dark:text-amber-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{isDark ? 'White' : 'Dark'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={logoutUser}
                className="w-full px-3.5 py-2.5 rounded-xl hover:bg-red-500/10 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
