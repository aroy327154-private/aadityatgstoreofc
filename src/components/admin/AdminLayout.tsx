import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Boxes,
  CreditCard,
  Gift,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Moon,
  Package,
  Plug,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  Trophy,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { AdminPage } from '../../types';
import { BrandLogo } from '../store/BrandLogo';
import { CircularIntroSplash, CircularPortalPage } from '../store/CircularMotionPrimitives';

const ThreeLinesIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={className} aria-hidden="true">
    <line x1="4" y1="6.5" x2="20" y2="6.5" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17.5" x2="20" y2="17.5" />
  </svg>
);

interface NavGroup {
  label: string;
  items: { key: AdminPage; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Operations',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { key: 'leaderboard', label: 'Leaderboard', icon: Trophy },
      { key: 'users', label: 'Users', icon: Users },
      { key: 'orders', label: 'Orders', icon: Package },
      { key: 'deposits', label: 'Deposits', icon: Wallet },
      { key: 'tickets', label: 'Support Tickets', icon: MessageSquare },
      { key: 'stats', label: 'Statistics', icon: BarChart3 },
    ],
  },
  {
    label: 'Catalog & Stock',
    items: [
      { key: 'stock', label: 'Stock', icon: Boxes },
      { key: 'digital', label: 'Digital Shop', icon: ShoppingBag },
      { key: 'smm', label: 'Social Media Service', icon: Share2 },
      { key: 'redeem', label: 'Redeem Codes', icon: Gift },
    ],
  },
  {
    label: 'Configuration',
    items: [
      { key: 'payments', label: 'Payment Methods', icon: CreditCard },
      { key: 'serverapis', label: 'Server APIs', icon: Plug },
      { key: 'apikeys', label: 'API Keys', icon: KeyRound },
      { key: 'broadcast', label: 'Broadcast', icon: Megaphone },
      { key: 'admins', label: 'Manage Admins', icon: ShieldCheck },
      { key: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const ALL_PAGES = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { adminPage, navigateAdmin, adminSession, logoutAdmin, setMode, adminData, theme, toggleTheme } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const isDark = theme === 'dark';

  const pendingCount = (adminData?.deposits || []).filter((d) => d.status === 'pending').length;
  const openTicketsCount = (adminData?.tickets || []).filter((t) => t.status === 'open').length;
  const isMaintenance = Boolean(adminData?.settings?.maintenanceMode);
  const activeTitle = ALL_PAGES.find((p) => p.key === adminPage)?.label || 'Dashboard';

  const filteredGroups = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return ADMIN_NAV_GROUPS;
    return ADMIN_NAV_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((item) => item.label.toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0);
  }, [navSearch]);

  const handleNav = (key: AdminPage) => {
    navigateAdmin(key);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div
      className="flex flex-col h-full rounded-[32px] overflow-hidden
        bg-white/85 dark:bg-[#070709]/84 backdrop-blur-2xl
        border border-slate-900/12 dark:border-white/16
        text-slate-800 dark:text-slate-100
        shadow-[0_28px_70px_-18px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.95)]
        dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.96),inset_0_1px_0_rgba(255,255,255,0.20)]"
    >
      <div className="px-4 pt-4 pb-3 border-b border-slate-900/10 dark:border-white/10 shrink-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col justify-center min-w-0">
            <div className="group">
              <BrandLogo inverted={isDark} size="sm" />
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold truncate pl-10 -mt-1">
              Admin · {adminSession}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-full text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Glassy Search Box inside Sidebar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search menu..."
            aria-label="Search admin menu"
            className="w-full h-9 pl-8 pr-3 rounded-full text-xs
              bg-slate-900/[0.04] dark:bg-white/[0.06]
              border border-slate-900/10 dark:border-white/14
              text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500
              focus:outline-none focus:border-white/45"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4 no-scrollbar">
        {filteredGroups.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-zinc-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = adminPage === item.key;
                const badgeCount =
                  item.key === 'deposits' ? pendingCount : item.key === 'tickets' ? openTicketsCount : 0;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNav(item.key)}
                    className={`w-full min-h-[38px] px-3 py-2 rounded-full text-[13px] flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-950 dark:bg-white text-white dark:text-black font-semibold shadow-[0_8px_24px_-6px_rgba(255,255,255,0.22)]'
                        : 'text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white dark:text-black' : ''}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full ${
                          active
                            ? 'bg-white/20 dark:bg-black/15 text-white dark:text-black'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-900/10 dark:border-white/10 space-y-1 shrink-0">
        <button
          type="button"
          onClick={() => setMode('store')}
          className="w-full min-h-[38px] px-3 py-2 rounded-full text-[13px] font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.08] flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Open Storefront</span>
        </button>
        <button
          type="button"
          onClick={logoutAdmin}
          className="w-full min-h-[38px] px-3 py-2 rounded-full text-[13px] font-medium text-red-600 dark:text-red-300 hover:bg-red-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-shell relative min-h-screen bg-[#f4f4f6] dark:bg-black text-slate-900 dark:text-slate-100 flex transition-colors duration-300 overflow-x-clip">
      <CircularIntroSplash />
      {/* Pure Pitch Black Obsidian Backdrop with subtle crystal & emerald mist (Zero sky-blue) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 75% 55% at 15% 10%, rgba(255, 255, 255, 0.045) 0%, transparent 55%), radial-gradient(ellipse 70% 50% at 85% 88%, rgba(16, 185, 129, 0.065) 0%, transparent 58%), radial-gradient(circle at 50% 0%, #090a0d 0%, #030305 55%, #000000 100%)'
            : 'linear-gradient(145deg, #f4f4f6 0%, #ffffff 52%, #ededf0 100%)',
        }}
      />

      {/* Desktop Floating Curved Obsidian Glass Sidebar */}
      <motion.aside
        initial={{ opacity: 0, x: -24, scale: 0.94 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:block fixed left-3.5 top-3.5 bottom-3.5 w-[258px] z-30"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Glass Drawer with Circular Radial Iris Opening */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex p-3"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ clipPath: 'circle(24px at 32px 32px)', opacity: 0.4, scale: 0.9 }}
              animate={{ clipPath: 'circle(165% at 32px 32px)', opacity: 1, scale: 1 }}
              exit={{ clipPath: 'circle(24px at 32px 32px)', opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-[272px] h-full"
            >
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[284px] flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 admin-glass-header px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 rounded-full border border-slate-900/15 dark:border-white/18 bg-white/85 dark:bg-white/10 backdrop-blur-md flex items-center justify-center text-slate-800 dark:text-white hover:bg-white dark:hover:bg-white/18 shrink-0 cursor-pointer"
              aria-label="Open menu"
            >
              <ThreeLinesIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 dark:text-zinc-500 hidden sm:inline whitespace-nowrap">Admin Console</span>
              <span className="text-slate-300 dark:text-zinc-600 hidden sm:inline">/</span>
              <span className="font-display font-bold text-slate-900 dark:text-white truncate">{activeTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full border border-slate-900/12 dark:border-white/16 bg-white/85 dark:bg-white/[0.08] hover:bg-white dark:hover:bg-white/16 text-slate-700 dark:text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 backdrop-blur-md transition-colors cursor-pointer"
              title={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-900 shrink-0" />
              )}
              <span className="hidden sm:inline">{isDark ? 'White' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAdmin('settings')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full border text-xs font-semibold whitespace-nowrap backdrop-blur-md transition-colors cursor-pointer ${
                isMaintenance
                  ? 'bg-amber-50/90 dark:bg-amber-500/20 hover:bg-amber-100 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-400/40'
                  : 'bg-emerald-50/90 dark:bg-emerald-500/15 hover:bg-emerald-100/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-400/30'
              }`}
              title="Manage Maintenance Mode"
            >
              <Wrench className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {isMaintenance ? 'Maintenance ON' : 'Store Live'}
              </span>
            </button>
            {pendingCount > 0 && (
              <button
                type="button"
                onClick={() => navigateAdmin('deposits')}
                className="hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-amber-50/90 dark:bg-amber-500/20 hover:bg-amber-100 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-400/40 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {pendingCount} Pending Deposit{pendingCount > 1 ? 's' : ''}
              </button>
            )}
            {openTicketsCount > 0 && (
              <button
                type="button"
                onClick={() => navigateAdmin('tickets')}
                className="hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-emerald-50/90 dark:bg-emerald-500/20 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-400/40 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {openTicketsCount} Open Ticket{openTicketsCount > 1 ? 's' : ''}
              </button>
            )}
            <button
              type="button"
              onClick={() => setMode('store')}
              className="min-h-[40px] px-4 py-2 rounded-full bg-slate-950 dark:bg-white hover:brightness-95 text-white dark:text-black text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
            >
              <Activity className="w-4 h-4 hidden sm:inline" />
              View Storefront
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <CircularPortalPage pageKey={adminPage}>
              {children}
            </CircularPortalPage>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
