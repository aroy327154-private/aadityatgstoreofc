import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CloudUpload,
  Crown,
  Edit3,
  Eye,
  ImagePlus,
  Images,
  IndianRupee,
  Megaphone,
  MessageSquare,
  Package,
  Percent,
  Plug,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { formatMoney, formatMoneyCompact } from '../../lib/format';
import { DepositRecord, DigitalProduct, OrderKind, OrderRecord, StockItem, SupportTicket, TicketMessage, UserAccount } from '../../types';
import { LiveAmbientBackdrop } from '../store/LiveAmbientBackdrop';
import { InstagramLogo, TelegramLogo, WhatsAppLogo } from '../store/BrandIcons';

type AdminDashTab = 'overview' | 'finance' | 'catalog' | 'announcements';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const GlassStatCard: React.FC<{
  title: string;
  value: string;
  change: string;
  icon: React.ComponentType<{ className?: string }>;
  delay?: number;
  onClick?: () => void;
}> = ({ title, value, change, icon: Icon, delay = 0, onClick }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.86, y: 16 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    whileHover={{ y: -6, scale: 1.015 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: 'spring', stiffness: 300, damping: 24, delay }}
    onClick={onClick}
    className={`admin-card cinema-card-shine rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-4 ${
      onClick ? 'cursor-pointer admin-card-interactive' : ''
    }`}
  >
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">{title}</span>
      <span className="w-10 h-10 rounded-full bg-slate-900/6 dark:bg-white/10 border border-slate-900/10 dark:border-white/18 flex items-center justify-center text-slate-900 dark:text-white shrink-0">
        <Icon className="w-4 h-4" />
      </span>
    </div>
    <div>
      <div className="font-display text-2xl sm:text-[26px] font-extrabold text-slate-950 dark:text-white tabular-nums tracking-tight">
        {value}
      </div>
      <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        <span>{change}</span>
      </div>
    </div>
  </motion.div>
);

export const AdminDashboardView: React.FC = () => {
  const { adminData, adminSession, approveDeposit, rejectDeposit, navigateAdmin, saveStoreSettings } = useStore();
  const [togglingMaint, setTogglingMaint] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminDashTab>('overview');
  const [chartMetric, setChartMetric] = useState<'orders' | 'deposits'>('orders');

  const orders = adminData?.orders || [];
  const deposits = adminData?.deposits || [];
  const users = adminData?.users || [];
  const stock = adminData?.stock || [];
  const tickets = adminData?.tickets || [];
  const broadcasts = adminData?.broadcasts || [];
  const servers = adminData?.servers || [];
  const digital = adminData?.digital || [];
  const smmServices = adminData?.smm.services || [];

  // 7-day real sales & deposit series for the smooth cyan spline chart
  const chartPoints = useMemo(() => {
    const days: { label: string; iso: string; orderSum: number; depositSum: number; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const dayOrders = orders.filter((o) => (o.date || '').startsWith(iso) && o.status !== 'CANCELLED');
      const dayDeps = deposits.filter((dep) => (dep.date || '').startsWith(iso) && dep.status === 'success');
      days.push({
        label,
        iso,
        orderSum: dayOrders.reduce((s, o) => s + (o.price || 0), 0),
        depositSum: dayDeps.reduce((s, dep) => s + (dep.amount || 0), 0),
        count: dayOrders.length,
      });
    }
    return days;
  }, [orders, deposits]);

  // Real service breakdown by AadityaTg.Store's 5 actual product lines
  const serviceBreakdown = useMemo(() => {
    const categories: { kind: OrderKind; label: string; color: string }[] = [
      { kind: 'TG', label: 'TG Accounts', color: '#f4f4f5' },
      { kind: 'WhatsApp', label: 'WhatsApp OTP', color: '#34d399' },
      { kind: 'AppOTP', label: 'All App OTP', color: '#a1a1aa' },
      { kind: 'Digital', label: 'Digital Shop', color: '#fbbf24' },
      { kind: 'SMM', label: 'SMM Growth', color: '#f472b6' },
    ];
    const nonCancelled = orders.filter((o) => o.status !== 'CANCELLED');
    const totalVal = Math.max(
      1,
      nonCancelled.reduce((s, o) => s + (o.price || 0), 0)
    );
    return categories.map((c) => {
      const matched = nonCancelled.filter((o) => o.kind === c.kind);
      const revenue = matched.reduce((s, o) => s + (o.price || 0), 0);
      const pct = Math.round((revenue / totalVal) * 100);
      return { ...c, count: matched.length, revenue, pct };
    });
  }, [orders]);

  if (!adminData) return null;

  const totalBal = users.reduce((a, u) => a + (u.balance || 0), 0);
  const totalSales = orders.filter((o) => o.status !== 'CANCELLED').reduce((a, o) => a + (o.price || 0), 0);
  const approvedDepositsSum = deposits
    .filter((d) => d.status === 'success')
    .reduce((a, d) => a + (d.amount || 0), 0);
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todaySales = orders
    .filter((o) => o.date.startsWith(todayPrefix) && o.status !== 'CANCELLED')
    .reduce((a, o) => a + (o.price || 0), 0);
  const pendingDeposits = deposits.filter((d) => d.status === 'pending');
  const openTickets = tickets.filter((t) => t.status === 'open');
  const activeStock = stock.filter((s) => s.available).length;
  const waitingOrders = orders.filter((o) => o.status === 'WAIT_CODE' || o.status === 'WAIT_RETRY').length;
  const activeResellers = users.filter((u) => Boolean(u.isResellerActive)).length;
  const resellerAdoptionPct = users.length > 0 ? Math.round((activeResellers / users.length) * 100) : 0;
  const isMaintenance = Boolean(adminData.settings.maintenanceMode);
  const gh = adminData.githubBackup;

  const s1 = servers.find((s) => s.no === 1);
  const s2 = servers.find((s) => s.no === 2);
  const s3 = servers.find((s) => s.no === 3);

  const seriesValues = chartPoints.map((pt) => (chartMetric === 'orders' ? pt.orderSum : pt.depositSum));
  const maxVal = Math.max(100, ...seriesValues);
  const chartWidth = 560;
  const chartHeight = 170;
  const coords = seriesValues.map((val, idx) => {
    const x = 18 + (idx / Math.max(1, seriesValues.length - 1)) * (chartWidth - 36);
    const y = chartHeight - 24 - (val / maxVal) * (chartHeight - 44);
    return { x, y, val };
  });
  const linePath = coords
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${chartHeight - 16} L ${coords[0].x} ${chartHeight - 16} Z`;

  const handleQuickToggleMaintenance = async () => {
    setTogglingMaint(true);
    try {
      await saveStoreSettings({ maintenanceMode: !isMaintenance });
    } finally {
      setTogglingMaint(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* V22 Pure Black Smoked Glass Greeting Header & Sub-View Switcher */}
      <motion.section
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="admin-card rounded-[32px] p-5 sm:p-7 relative overflow-hidden"
      >
        {/* Concentric orbital glass rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full border border-white/10 shadow-[0_0_60px_rgba(255,255,255,0.06)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-4 w-40 h-40 rounded-full border border-emerald-400/15"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              {getGreeting()}, {adminSession || 'Admin'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">
              AadityaTg.Store · TG Accounts, WhatsApp OTP, 100+ App OTP, Digital Shop &amp; SMM Control
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={togglingMaint}
              onClick={() => void handleQuickToggleMaintenance()}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                isMaintenance
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-400/40'
                  : 'bg-slate-900/5 dark:bg-white/10 hover:bg-slate-900/10 dark:hover:bg-white/18 text-slate-800 dark:text-white border-slate-900/10 dark:border-white/16'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>
                {togglingMaint ? 'Updating…' : isMaintenance ? 'Maintenance: ON' : 'Maintenance: OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('settings')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-slate-900/5 dark:bg-white/10 hover:bg-slate-900/10 dark:hover:bg-white/18 border border-slate-900/10 dark:border-white/16 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{gh?.enabled ? `Backup: ${gh.intervalMinutes}m` : 'Backup: Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('serverapis')}
              className="min-h-[38px] px-4 py-1.5 rounded-full bg-slate-950 dark:bg-white text-white dark:text-black text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plug className="w-3.5 h-3.5" />
              <span>Server APIs</span>
            </button>
          </div>
        </div>

        {/* V22 Sub-Tab Bar (Overview · Finance · Store Services · Announcements) */}
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-slate-900/[0.05] dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/12">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'finance', label: 'Finance' },
                { id: 'catalog', label: 'Store Services' },
                { id: 'announcements', label: 'Announcements' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-slate-950 dark:bg-white text-white dark:text-black shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <span>{activeResellers} Reseller VIPs</span>
            <span aria-hidden="true">·</span>
            <span>{waitingOrders} Live OTPs</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigateAdmin('leaderboard')}
              className="font-semibold text-slate-900 dark:text-white hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Leaderboard</span>
            </button>
          </div>
        </div>
      </motion.section>

      <AnimatePresence mode="wait">
      {activeTab === 'overview' && (
        <motion.div
          key="tab-overview"
          initial={{ opacity: 0, scale: 0.93, clipPath: 'circle(10% at 50% 20%)' }}
          animate={{ opacity: 1, scale: 1, clipPath: 'circle(155% at 50% 20%)' }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {/* Hero Analytics Bento Row */}
          <div className="grid lg:grid-cols-12 gap-5">
            {/* Left 8 cols: Smooth Emerald/Platinum Revenue Trend */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8 admin-card rounded-[28px] p-5 sm:p-6 flex flex-col justify-between"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                    Store Performance · Last 7 Days
                  </div>
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                    {chartMetric === 'orders'
                      ? `${formatMoneyCompact(totalSales)} Total Sales`
                      : `${formatMoneyCompact(approvedDepositsSum)} Approved Deposits`}
                  </div>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/[0.05] dark:bg-white/[0.07] border border-slate-900/10 dark:border-white/12">
                  <button
                    type="button"
                    onClick={() => setChartMetric('orders')}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      chartMetric === 'orders'
                        ? 'bg-slate-950 dark:bg-white text-white dark:text-black'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('deposits')}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      chartMetric === 'deposits'
                        ? 'bg-slate-950 dark:bg-white text-white dark:text-black'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    Deposits
                  </button>
                </div>
              </div>

              <div className="w-full overflow-hidden">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-44 block" aria-label="7-day store chart">
                  <defs>
                    <linearGradient id="adminV2AreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34d399" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#34d399" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {[0.25, 0.5, 0.75].map((ratio) => (
                    <line
                      key={ratio}
                      x1="18"
                      x2={chartWidth - 18}
                      y1={chartHeight * ratio}
                      y2={chartHeight * ratio}
                      stroke="currentColor"
                      className="text-slate-300/60 dark:text-white/10"
                      strokeDasharray="4 4"
                    />
                  ))}
                  <path d={areaPath} fill="url(#adminV2AreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {coords.map((pt, idx) => (
                    <g key={idx}>
                      <circle cx={pt.x} cy={pt.y} r="4.5" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                      <text
                        x={pt.x}
                        y={chartHeight - 3}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-zinc-400 text-[10px] font-mono"
                      >
                        {chartPoints[idx].label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </motion.div>

            {/* Right 4 cols: Real Service Revenue Split (TG / WhatsApp / AppOTP / Digital / SMM) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 admin-card rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Sales Mix by Service</div>
                <div className="font-display text-lg font-bold text-slate-950 dark:text-white mt-0.5">
                  {orders.length} Total Store Orders
                </div>
              </div>

              <div className="space-y-3">
                {serviceBreakdown.map((item) => (
                  <div key={item.kind} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{item.label}</span>
                      <span className="font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                        {item.count} · {formatMoneyCompact(item.revenue)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-900/8 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(item.pct, item.count > 0 ? 8 : 0)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* 4-Column Glass Stat Cards Row */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <GlassStatCard
              title="Total Revenue"
              value={formatMoneyCompact(totalSales)}
              change={`Today: ${formatMoneyCompact(todaySales)}`}
              icon={IndianRupee}
              delay={0.05}
              onClick={() => navigateAdmin('stats')}
            />
            <GlassStatCard
              title="Registered Users"
              value={String(users.length)}
              change={`Wallet Sum: ${formatMoneyCompact(totalBal)}`}
              icon={Users}
              delay={0.1}
              onClick={() => navigateAdmin('users')}
            />
            <GlassStatCard
              title="Orders & TG Stock"
              value={String(orders.length)}
              change={`${waitingOrders} live OTP · ${activeStock} TG stock`}
              icon={Package}
              delay={0.15}
              onClick={() => navigateAdmin('orders')}
            />
            <GlassStatCard
              title="Pending Queue"
              value={String(pendingDeposits.length + openTickets.length)}
              change={`${pendingDeposits.length} UTRs · ${openTickets.length} tickets`}
              icon={Wallet}
              delay={0.2}
              onClick={() => navigateAdmin(pendingDeposits.length > 0 ? 'deposits' : 'tickets')}
            />
          </div>

          {/* Recent Orders & Pending Deposits Glass Panels */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="admin-card rounded-[28px] overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-900/10 dark:border-white/10 flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => navigateAdmin('orders')}
                  className="text-xs font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                >
                  Manage all
                </button>
              </div>
              <div className="divide-y divide-slate-900/8 dark:divide-white/10">
                {orders.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">No orders placed yet</div>
                ) : (
                  orders.slice(0, 6).map((o) => (
                    <div
                      key={o.id}
                      className="px-5 py-3 flex items-center justify-between gap-4 text-sm hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.05] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">
                          {o.kind} · {o.country || o.name || 'Order'}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                          {o.id} · User {o.userId}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                          {formatMoneyCompact(o.price)}
                        </div>
                        <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{o.status}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="admin-card rounded-[28px] overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-900/10 dark:border-white/10 flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Pending Deposits</h2>
                <button
                  type="button"
                  onClick={() => navigateAdmin('deposits')}
                  className="text-xs font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                >
                  Manage all
                </button>
              </div>
              <div className="divide-y divide-slate-900/8 dark:divide-white/10">
                {pendingDeposits.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">No pending deposits</div>
                ) : (
                  pendingDeposits.slice(0, 6).map((d) => (
                    <div
                      key={d.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.05] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          User {d.userId} · {formatMoneyCompact(d.amount)}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-zinc-400 truncate">
                          {d.method} · UTR: {d.utr || '—'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void approveDeposit(d.id)}
                          className="min-h-[34px] px-3 py-1 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void rejectDeposit(d.id)}
                          className="min-h-[34px] px-3 py-1 rounded-full bg-red-500/15 hover:bg-red-500/25 text-red-700 dark:text-red-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'finance' && (
        <motion.div
          key="tab-finance"
          initial={{ opacity: 0, scale: 0.93, clipPath: 'circle(10% at 50% 20%)' }}
          animate={{ opacity: 1, scale: 1, clipPath: 'circle(155% at 50% 20%)' }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5"
        >
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <GlassStatCard
              title="Gross Store Sales"
              value={formatMoneyCompact(totalSales)}
              change={`Today: ${formatMoneyCompact(todaySales)}`}
              icon={IndianRupee}
              delay={0.04}
              onClick={() => navigateAdmin('stats')}
            />
            <GlassStatCard
              title="Approved Wallet Deposits"
              value={formatMoneyCompact(approvedDepositsSum)}
              change={`${deposits.filter((d) => d.status === 'success').length} verified txns`}
              icon={Wallet}
              delay={0.08}
              onClick={() => navigateAdmin('deposits')}
            />
            <GlassStatCard
              title="User Wallet Balance"
              value={formatMoneyCompact(totalBal)}
              change={`Across ${users.length} accounts`}
              icon={Users}
              delay={0.12}
              onClick={() => navigateAdmin('users')}
            />
            <GlassStatCard
              title="Pending UTR Deposits"
              value={formatMoneyCompact(pendingDeposits.reduce((s, d) => s + (d.amount || 0), 0))}
              change={`${pendingDeposits.length} waiting review`}
              icon={TrendingUp}
              delay={0.16}
              onClick={() => navigateAdmin('deposits')}
            />
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 admin-card rounded-[28px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-lg text-slate-950 dark:text-white">
                    Revenue by Store Service
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Exact order volume across Telegram Accounts, WhatsApp, App OTP, Digital Shop &amp; SMM
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateAdmin('payments')}
                  className="text-xs font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                >
                  Payment Settings
                </button>
              </div>
              <div className="space-y-3.5 pt-2">
                {serviceBreakdown.map((item) => (
                  <div key={item.kind} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-900 dark:text-white">{item.label}</span>
                      <span className="font-mono text-xs text-slate-600 dark:text-zinc-300 tabular-nums">
                        {item.count} orders · {formatMoney(item.revenue)} ({item.pct}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-900/8 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(item.pct, item.count > 0 ? 6 : 0)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 admin-card rounded-[28px] p-6 flex flex-col items-center justify-between text-center gap-4">
              <div className="w-full text-left">
                <h2 className="font-display font-bold text-lg text-slate-950 dark:text-white">Reseller VIP Share</h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Active wholesale API &amp; 0% margin partners
                </p>
              </div>

              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    className="text-slate-200 dark:text-white/10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.PI * 96}`}
                    strokeDashoffset={`${Math.PI * 96 * (1 - resellerAdoptionPct / 100)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-extrabold text-slate-950 dark:text-white tabular-nums">
                    {resellerAdoptionPct}%
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {activeResellers} / {users.length} users
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigateAdmin('apikeys')}
                className="w-full min-h-[40px] px-4 py-2 rounded-full bg-slate-950 dark:bg-white text-white dark:text-black text-xs font-bold cursor-pointer"
              >
                Manage Reseller API Keys
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'catalog' && (
        <motion.div
          key="tab-catalog"
          initial={{ opacity: 0, scale: 0.93, clipPath: 'circle(10% at 50% 20%)' }}
          animate={{ opacity: 1, scale: 1, clipPath: 'circle(155% at 50% 20%)' }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            {
              title: 'Telegram Accounts',
              meta: 'Server 1 · Accounts',
              metric: `${activeStock} Manual Stock`,
              sub: `Margin: ${s1?.margin ?? 10}% · ${s1?.keyConfigured ? 'API Live' : 'API Not Set'}`,
              icon: TelegramLogo,
              actionLabel: 'Manage TG Stock',
              onClick: () => navigateAdmin('stock'),
            },
            {
              title: 'WhatsApp Numbers',
              meta: 'Server 2 · Fresh OTP',
              metric: `${orders.filter((o) => o.kind === 'WhatsApp').length} Orders`,
              sub: `Margin: ${s2?.margin ?? 15}% · ${s2?.keyConfigured ? 'API Live' : 'API Not Set'}`,
              icon: WhatsAppLogo,
              actionLabel: 'Configure Server 2',
              onClick: () => navigateAdmin('serverapis'),
            },
            {
              title: 'All App OTP (100+)',
              meta: 'Server 3 · Global SMS',
              metric: `${orders.filter((o) => o.kind === 'AppOTP').length} Orders`,
              sub: `Margin: ${s3?.margin ?? 12}% · ${s3?.keyConfigured ? 'API Live' : 'API Not Set'}`,
              icon: InstagramLogo,
              actionLabel: 'Configure Server 3',
              onClick: () => navigateAdmin('serverapis'),
            },
            {
              title: 'Digital Shop & SMM',
              meta: 'Catalog & Wholesale',
              metric: `${digital.length} Digital · ${smmServices.length} SMM`,
              sub: `${orders.filter((o) => o.kind === 'Digital' || o.kind === 'SMM').length} Fulfilled Orders`,
              icon: ShoppingBag,
              actionLabel: 'Manage Catalog',
              onClick: () => navigateAdmin('digital'),
            },
          ].map((card, idx) => {
            const CardIcon = card.icon;
            return (
              <motion.button
                key={card.title}
                type="button"
                initial={{ opacity: 0, scale: 0.86, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: idx * 0.05 }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={card.onClick}
                className="admin-card admin-card-interactive cinema-card-shine rounded-[28px] p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-full bg-slate-900/6 dark:bg-white/10 border border-slate-900/10 dark:border-white/18 flex items-center justify-center">
                      <CardIcon className="w-6 h-6 text-slate-900 dark:text-white" />
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{card.meta}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-950 dark:text-white">{card.title}</h3>
                  <div className="font-display text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {card.metric}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 mt-1">{card.sub}</div>
                </div>
                <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      )}

      {activeTab === 'announcements' && (
        <motion.div
          key="tab-announcements"
          initial={{ opacity: 0, scale: 0.93, clipPath: 'circle(10% at 50% 20%)' }}
          animate={{ opacity: 1, scale: 1, clipPath: 'circle(155% at 50% 20%)' }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid lg:grid-cols-12 gap-5"
        >
          <div className="lg:col-span-7 admin-card rounded-[28px] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-slate-950 dark:text-white">
                  Store Broadcasts &amp; Notices
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Live announcements shown in the Storefront Home banner
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateAdmin('broadcast')}
                className="min-h-[38px] px-4 py-1.5 rounded-full bg-slate-950 dark:bg-white text-white dark:text-black text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>Post Notice</span>
              </button>
            </div>

            <div className="space-y-3">
              {broadcasts.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">No announcements posted yet</div>
              ) : (
                broadcasts.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/8 dark:border-white/12 p-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{b.date}</div>
                      <p className="text-sm text-slate-800 dark:text-white mt-1 leading-relaxed">{b.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5 admin-card rounded-[28px] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display font-bold text-lg text-slate-950 dark:text-white">
                Open Support Tickets ({openTickets.length})
              </h2>
              <button
                type="button"
                onClick={() => navigateAdmin('tickets')}
                className="text-xs font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
              >
                Open Desk
              </button>
            </div>

            <div className="space-y-2.5">
              {openTickets.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">No open support tickets</div>
              ) : (
                openTickets.slice(0, 5).map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/8 dark:border-white/12 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        #{t.id} · {t.subject}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                        User {t.userId} · {t.cat} · {t.date}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateAdmin('tickets')}
                      className="px-3.5 py-1.5 rounded-full bg-slate-900/10 dark:bg-white/14 text-slate-900 dark:text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};

export const AdminUsersView: React.FC = () => {
  const {
    adminData,
    updateUser,
    updateUserBenefits,
    adjustUserBalance,
    toggleBanUser,
    toggleFreezeUser,
    viewAsUser,
  } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'reseller' | 'active' | 'banned' | 'frozen'>('all');
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [balTarget, setBalTarget] = useState<UserAccount | null>(null);
  const [balExpr, setBalExpr] = useState('');

  // Discount & Reseller Manager modal state
  const [benefitTarget, setBenefitTarget] = useState<UserAccount | null>(null);
  const [bReseller, setBReseller] = useState(false);
  const [bDuration, setBDuration] = useState<'lifetime' | '30' | '90' | '365'>('lifetime');
  const [bS1Zero, setBS1Zero] = useState(false);
  const [bS2Zero, setBS2Zero] = useState(false);
  const [bS3Zero, setBS3Zero] = useState(false);
  const [bSmmZero, setBSmmZero] = useState(false);
  const [bDiscountPct, setBDiscountPct] = useState(0);
  const [bSaving, setBSaving] = useState(false);

  // Edit user form state
  const [eName, setEName] = useState('');
  const [eUsername, setEUsername] = useState('');
  const [eEmail, setEEmail] = useState('');
  const [ePass, setEPass] = useState('');
  const [eBal, setEBal] = useState('0');
  const [eBan, setEBan] = useState(false);
  const [eFrz, setEFrz] = useState(false);

  const openEdit = (u: UserAccount) => {
    setEditing(u);
    setEName(u.name);
    setEUsername(u.username);
    setEEmail(u.email);
    setEPass('');
    setEBal(String(u.balance));
    setEBan(u.banned);
    setEFrz(u.frozen);
  };

  const openBenefits = (u: UserAccount) => {
    const sd = u.serviceDiscounts;
    setBenefitTarget(u);
    setBReseller(Boolean(u.isResellerActive));
    setBDuration(u.resellerExpires ? '30' : 'lifetime');
    setBS1Zero(Boolean(sd?.server1ZeroMargin));
    setBS2Zero(Boolean(sd?.server2ZeroMargin));
    setBS3Zero(Boolean(sd?.server3ZeroMargin));
    setBSmmZero(Boolean(sd?.smmZeroMargin));
    setBDiscountPct(Number(sd?.discountPercent) || 0);
  };

  const users = adminData?.users || [];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'reseller' && Boolean(u.isResellerActive)) ||
        (statusFilter === 'banned' && u.banned) ||
        (statusFilter === 'frozen' && !u.banned && u.frozen) ||
        (statusFilter === 'active' && !u.banned && !u.frozen);
      if (!matchesStatus) return false;
      return (
        !q ||
        String(u.id).includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter]);

  if (!adminData) return null;

  const s1Margin = adminData.servers.find((s) => s.no === 1)?.margin ?? 10;
  const s2Margin = adminData.servers.find((s) => s.no === 2)?.margin ?? 15;
  const s3Margin = adminData.servers.find((s) => s.no === 3)?.margin ?? 12;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage accounts, wallet balances, and storefront access</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl">
            {(['all', 'reseller', 'active', 'frozen', 'banned'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st === 'reseller' ? 'Resellers' : st}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, name, email..."
              className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">User ID</th>
              <th className="py-3 px-4">Account</th>
              <th className="py-3 px-4 text-right">Balance</th>
              <th className="py-3 px-4 text-right">Deposited</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  No users found
                </td>
              </tr>
            ) : (
              filtered.map((u) => {
                const sd = u.serviceDiscounts;
                const removedCount = [
                  sd?.server1ZeroMargin,
                  sd?.server2ZeroMargin,
                  sd?.server3ZeroMargin,
                  sd?.smmZeroMargin,
                ].filter(Boolean).length;
                const hasCustomDiscount = removedCount > 0 || (sd?.discountPercent || 0) > 0;
                return (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/45">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">{u.id}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg overflow-hidden bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-display text-xs font-bold shrink-0">
                        {u.avatar ? (
                          <img
                            src={u.avatar}
                            alt={u.name || 'User'}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (u.name || u.email || 'U')[0].toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1.5">
                          <span className="truncate">{u.name || '—'}</span>
                          {u.isResellerActive && (
                            <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 shrink-0">
                              · Reseller
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          @{u.username || '—'} · {u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatMoney(u.balance)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatMoney(u.deposited)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="space-y-0.5">
                      <span
                        className={`text-xs font-semibold block ${
                          u.banned ? 'text-red-600 dark:text-red-400' : u.frozen ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {u.banned ? 'Banned' : u.frozen ? 'Frozen' : 'Active'}
                      </span>
                      {(u.isResellerActive || hasCustomDiscount) && (
                        <span className="text-[11px] font-medium text-violet-600 dark:text-violet-400 block">
                          {u.isResellerActive
                            ? u.resellerExpires
                              ? `Reseller · ${u.resellerExpires}`
                              : 'Reseller · Lifetime'
                            : `${removedCount > 0 ? `${removedCount} srv 0%` : `${sd?.discountPercent}% off`}`}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openBenefits(u)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          u.isResellerActive || hasCustomDiscount
                            ? 'bg-violet-600 hover:bg-violet-700 text-white'
                            : 'bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-100 dark:hover:bg-violet-900/70 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-700/60'
                        }`}
                        title="Set as Reseller or remove owner margin per service"
                      >
                        <Percent className="w-3 h-3" />
                        Discount / Reseller
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-medium cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void viewAsUser(u.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBalTarget(u);
                          setBalExpr('+100');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
                      >
                        Balance
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleBanUser(u.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          u.banned
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                            : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 hover:bg-red-100'
                        }`}
                      >
                        {u.banned ? 'Unban' : 'Ban'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleFreezeUser(u.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
                      >
                        {u.frozen ? 'Unfreeze' : 'Freeze'}
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Discount & Set as Reseller Modal */}
      <AnimatePresence>
        {benefitTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => !bSaving && setBenefitTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
                    Discounts &amp; Reseller · {benefitTarget.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    @{benefitTarget.username || '—'} · ID #{benefitTarget.id} · Zero-loss floor enforced on all services
                  </p>
                </div>
                <button
                  type="button"
                  disabled={bSaving}
                  onClick={() => setBenefitTarget(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-5">
                {/* 1. Set as Reseller Toggle */}
                <div
                  className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                    bReseller
                      ? 'border-violet-400/70 bg-violet-50/75 dark:bg-violet-950/40'
                      : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                          Set as Reseller
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Removes owner margin on all services &amp; unlocks Reseller features (no auto API key)
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBReseller((v) => !v)}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        bReseller
                          ? 'bg-violet-600 hover:bg-violet-700 text-white'
                          : 'bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {bReseller ? 'Reseller ON' : 'Enable Reseller'}
                    </button>
                  </div>

                  {bReseller && (
                    <div className="pt-2 border-t border-violet-200/70 dark:border-violet-800/60 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-violet-900 dark:text-violet-200">
                        Reseller Validity:
                      </span>
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-violet-200/80 dark:border-violet-700/60">
                        {(
                          [
                            { k: '30', label: '30 Days' },
                            { k: '90', label: '90 Days' },
                            { k: '365', label: '1 Year' },
                            { k: 'lifetime', label: 'Lifetime' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.k}
                            type="button"
                            onClick={() => setBDuration(opt.k)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              bDuration === opt.k
                                ? 'bg-violet-600 text-white'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. All Services — Click to Remove Owner Margin */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        All Services — Click to Remove Margin
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Click any service below to set 0% owner margin for this user (strictly zero-loss protected)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const allOn = bS1Zero && bS2Zero && bS3Zero && bSmmZero;
                        setBS1Zero(!allOn);
                        setBS2Zero(!allOn);
                        setBS3Zero(!allOn);
                        setBSmmZero(!allOn);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                    >
                      {bS1Zero && bS2Zero && bS3Zero && bSmmZero
                        ? 'Restore All Margins'
                        : 'Remove All Margins'}
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        label: 'Telegram Accounts (Server 1)',
                        base: `Store margin ${s1Margin}%`,
                        active: bS1Zero || bReseller,
                        lockedByReseller: bReseller,
                        toggle: () => setBS1Zero((v) => !v),
                      },
                      {
                        label: 'WhatsApp OTP (Server 2)',
                        base: `Store margin ${s2Margin}%`,
                        active: bS2Zero || bReseller,
                        lockedByReseller: bReseller,
                        toggle: () => setBS2Zero((v) => !v),
                      },
                      {
                        label: 'All App OTP (Server 3)',
                        base: `Store margin ${s3Margin}%`,
                        active: bS3Zero || bReseller,
                        lockedByReseller: bReseller,
                        toggle: () => setBS3Zero((v) => !v),
                      },
                      {
                        label: 'Social Media Services (SMM)',
                        base: 'Wholesale 15% off · Cost floor active',
                        active: bSmmZero || bReseller,
                        lockedByReseller: bReseller,
                        toggle: () => setBSmmZero((v) => !v),
                      },
                    ].map((svc) => (
                      <button
                        key={svc.label}
                        type="button"
                        onClick={svc.toggle}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2.5 ${
                          svc.active
                            ? 'border-emerald-400 dark:border-emerald-500/60 bg-emerald-50/80 dark:bg-emerald-950/45'
                            : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {svc.label}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {svc.active
                              ? svc.lockedByReseller
                                ? '0% Margin (via Reseller)'
                                : 'Margin Removed (0%)'
                              : svc.base}
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                            svc.active
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {svc.active && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Optional Manual Discount % (Safe — reduces only owner margin / catalog discount) */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="admin-user-discount-pct" className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Manual Extra Discount % (0% – 50%)
                    </label>
                    <span className="font-mono tabular-nums text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {bDiscountPct}% OFF
                    </span>
                  </div>
                  <input
                    id="admin-user-discount-pct"
                    type="range"
                    min={0}
                    max={50}
                    step={5}
                    value={bDiscountPct}
                    onChange={(e) => setBDiscountPct(Number(e.target.value) || 0)}
                    className="w-full accent-emerald-600"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    On Servers 1–3, this trims only owner margin (never drops below 0% provider cost). On SMM, live provider cost floor is enforced automatically. Digital Shop always uses fixed catalog pricing.
                  </p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={bSaving}
                  onClick={() => setBenefitTarget(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bSaving}
                  onClick={async () => {
                    setBSaving(true);
                    const ok = await updateUserBenefits(benefitTarget.id, {
                      isReseller: bReseller,
                      resellerDays: bReseller
                        ? bDuration === 'lifetime'
                          ? null
                          : Number(bDuration)
                        : null,
                      serviceDiscounts: {
                        server1ZeroMargin: bS1Zero,
                        server2ZeroMargin: bS2Zero,
                        server3ZeroMargin: bS3Zero,
                        smmZeroMargin: bSmmZero,
                        digitalZeroMargin: false,
                        discountPercent: bDiscountPct,
                      },
                    });
                    setBSaving(false);
                    if (ok) setBenefitTarget(null);
                  }}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {bSaving ? 'Saving…' : 'Save Discount & Reseller'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit User Modal */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setEditing(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Edit User #{editing.id}</h2>
              <div className="space-y-3">
                <input
                  value={eName}
                  onChange={(e) => setEName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  value={eUsername}
                  onChange={(e) => setEUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  value={eEmail}
                  onChange={(e) => setEEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  value={ePass}
                  onChange={(e) => setEPass(e.target.value)}
                  placeholder="New password (blank = keep current)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  value={eBal}
                  onChange={(e) => setEBal(e.target.value)}
                  placeholder="Balance"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                />
                <div className="flex items-center gap-6 pt-1 text-sm">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={eBan} onChange={(e) => setEBan(e.target.checked)} />
                    Banned
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={eFrz} onChange={(e) => setEFrz(e.target.checked)} />
                    Frozen
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateUser(editing.id, {
                      name: eName.trim(),
                      username: eUsername.trim(),
                      email: eEmail.trim(),
                      balance: parseFloat(eBal) || 0,
                      banned: eBan,
                      frozen: eFrz,
                      ...(ePass ? { password: ePass } : {}),
                    });
                    setEditing(null);
                  }}
                  className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-sm font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adjust Balance Modal */}
      <AnimatePresence>
        {balTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setBalTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-sm p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Adjust Balance</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {balTarget.name} · Current: {formatMoney(balTarget.balance)}
                </p>
              </div>
              <input
                type="text"
                value={balExpr}
                onChange={(e) => setBalExpr(e.target.value)}
                placeholder="e.g. +100, -50, or exact 500"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
              />
              <div className="flex gap-2">
                {['+100', '+500', '-100'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setBalExpr(q)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-mono font-semibold"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setBalTarget(null)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adjustUserBalance(balTarget.id, balExpr);
                    setBalTarget(null);
                  }}
                  className="flex-1 min-h-[42px] rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdminOrdersView: React.FC = () => {
  const { adminData, updateAdminOrder, deleteAdminOrder, confirmAction } = useStore();
  const [kind, setKind] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [oStatus, setOStatus] = useState<OrderRecord['status']>('DONE');
  const [oCode, setOCode] = useState('');
  const [oCreds, setOCreds] = useState('');
  const [oRefund, setORefund] = useState(true);

  const openManage = (o: OrderRecord) => {
    setEditingOrder(o);
    setOStatus(o.status);
    setOCode(o.code || '');
    setOCreds(o.credentials || '');
    setORefund(o.status !== 'CANCELLED');
  };

  const orders = adminData?.orders || [];
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (kind !== 'all' && o.kind !== kind) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        String(o.userId).includes(q) ||
        (o.country || '').toLowerCase().includes(q) ||
        (o.name || '').toLowerCase().includes(q) ||
        (o.phone || '').toLowerCase().includes(q) ||
        (o.target || '').toLowerCase().includes(q)
      );
    });
  }, [orders, kind, statusFilter, search]);

  if (!adminData) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage status, deliver credentials/OTP codes, or cancel &amp; refund orders
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, user, phone, item..."
            className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto no-scrollbar">
          {['all', 'TG', 'WhatsApp', 'AppOTP', 'Digital', 'SMM'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                kind === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {k === 'all' ? 'All Types' : k}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto no-scrollbar">
          {['all', 'WAIT_CODE', 'DONE', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === st ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'all' ? 'All Status' : st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">Order ID</th>
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Country / Item</th>
              <th className="py-3 px-4">Number / Target</th>
              <th className="py-3 px-4 text-right">Price</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400">
                  No orders found
                </td>
              </tr>
            ) : (
              rows.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{o.id}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">{o.userId}</td>
                  <td className="py-3 px-4 text-slate-700">{o.kind}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{o.country || o.name || '—'}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">
                    <div>{o.phone || o.target || '—'}</div>
                    {o.code && <div className="text-emerald-700">OTP: {o.code}</div>}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatMoneyCompact(o.price)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold ${
                        o.status === 'DONE' || o.status === 'DELIVERED'
                          ? 'text-emerald-700'
                          : o.status === 'CANCELLED'
                            ? 'text-red-600'
                            : 'text-amber-600'
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openManage(o)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          confirmAction({
                            title: `Delete order ${o.id}?`,
                            message: 'This permanently removes the order record from history.',
                            confirmLabel: 'Delete',
                            danger: true,
                            onConfirm: () => void deleteAdminOrder(o.id),
                          })
                        }
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        aria-label="Delete order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Manage / Fulfill Order Modal */}
      <AnimatePresence>
        {editingOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setEditingOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Manage Order {editingOrder.id}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  User #{editingOrder.userId} · {editingOrder.kind} · {formatMoneyCompact(editingOrder.price)}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Order Status</label>
                <select
                  value={oStatus}
                  onChange={(e) => setOStatus(e.target.value as OrderRecord['status'])}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="WAIT_CODE">WAIT_CODE (Pending)</option>
                  <option value="DONE">DONE (Completed)</option>
                  <option value="DELIVERED">DELIVERED (Fulfilled)</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">OTP / Verification Code</label>
                <input
                  value={oCode}
                  onChange={(e) => setOCode(e.target.value)}
                  placeholder="Optional OTP code"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Delivery Credentials / Notes (shown to buyer)
                </label>
                <textarea
                  rows={3}
                  value={oCreds}
                  onChange={(e) => setOCreds(e.target.value)}
                  placeholder="Login details, digital link, or fulfillment notes..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>

              {oStatus === 'CANCELLED' && editingOrder.status !== 'CANCELLED' && (
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-amber-50 border border-amber-200 rounded-xl p-3 cursor-pointer">
                  <input type="checkbox" checked={oRefund} onChange={(e) => setORefund(e.target.checked)} />
                  Refund {formatMoneyCompact(editingOrder.price)} back to user&apos;s wallet
                </label>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateAdminOrder(editingOrder.id, {
                      status: oStatus,
                      code: oCode,
                      credentials: oCreds,
                      refund: oStatus === 'CANCELLED' ? oRefund : false,
                    });
                    setEditingOrder(null);
                  }}
                  className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-sm font-semibold"
                >
                  Save Order
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdminDepositsView: React.FC = () => {
  const { adminData, approveDeposit, rejectDeposit } = useStore();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'success' | 'rejected'>('all');
  const [search, setSearch] = useState('');
  const [previewDep, setPreviewDep] = useState<DepositRecord | null>(null);

  const deposits = adminData?.deposits || [];
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deposits.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(d.id).includes(q) ||
        String(d.userId).includes(q) ||
        (d.utr || '').toLowerCase().includes(q) ||
        (d.invoiceId || '').toLowerCase().includes(q) ||
        (d.method || '').toLowerCase().includes(q)
      );
    });
  }, [deposits, statusFilter, search]);

  if (!adminData) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Deposits</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Inspect payment screenshots, UTRs, and approve or reject incoming wallet payments
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            {(['all', 'pending', 'success', 'rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                  statusFilter === st ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user ID or UTR..."
              className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4">UTR / Ref</th>
              <th className="py-3 px-4">Proof</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-slate-400">
                  No deposits found
                </td>
              </tr>
            ) : (
              rows.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">#{d.id}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">{d.userId}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatMoneyCompact(d.amount)}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{d.method}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">
                    <div>{d.utr || '—'}</div>
                    {d.invoiceId && (
                      <div className="text-[11px] text-emerald-700 mt-0.5">Note: {d.invoiceId}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {d.screenshot ? (
                      <button
                        type="button"
                        onClick={() => setPreviewDep(d)}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-700 text-xs font-semibold transition-colors"
                      >
                        <img
                          src={d.screenshot}
                          alt={`Proof #${d.id}`}
                          className="w-6 h-6 rounded object-cover border border-emerald-200"
                        />
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div
                      className={`text-xs font-semibold capitalize ${
                        d.status === 'success'
                          ? 'text-emerald-700'
                          : d.status === 'pending'
                            ? 'text-amber-600'
                            : 'text-red-600'
                      }`}
                    >
                      {d.status}
                    </div>
                    {d.status === 'success' && d.verifiedBy && (
                      <div className="text-[10px] font-medium text-slate-400 mt-0.5">
                        {d.verifiedBy === 'bharatpe'
                          ? 'BharatPe Auto'
                          : d.verifiedBy === 'imap'
                            ? 'FamPay Auto'
                            : 'Admin'}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">{d.date}</td>
                  <td className="py-3 px-4 text-right">
                    {d.status === 'pending' ? (
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void approveDeposit(d.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void rejectDeposit(d.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {previewDep && previewDep.screenshot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewDep(null)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-slate-900 truncate">
                    Payment Proof · Deposit #{previewDep.id}
                  </div>
                  <div className="text-xs text-slate-500 font-mono truncate">
                    User {previewDep.userId} · {formatMoneyCompact(previewDep.amount)} · {previewDep.method} · UTR:{' '}
                    {previewDep.utr || '—'}
                    {previewDep.invoiceId ? ` · Note: ${previewDep.invoiceId}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDep(null)}
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shrink-0"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 bg-slate-50 overflow-auto flex items-center justify-center flex-1">
                <img
                  src={previewDep.screenshot}
                  alt={`Payment screenshot for deposit #${previewDep.id}`}
                  className="max-h-[65vh] w-auto max-w-full rounded-2xl border border-slate-200 shadow-sm object-contain bg-white"
                />
              </div>
              {previewDep.status === 'pending' && (
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-white">
                  <button
                    type="button"
                    onClick={async () => {
                      const id = previewDep.id;
                      setPreviewDep(null);
                      await rejectDeposit(id);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                  >
                    Reject Deposit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const id = previewDep.id;
                      setPreviewDep(null);
                      await approveDeposit(id);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    Approve &amp; Credit
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdminTicketsView: React.FC = () => {
  const {
    adminData,
    replyAdminTicket,
    sendAdminTicketMessage,
    deleteAdminTicket,
    markTicketRead,
    sendTicketTyping,
    ticketTypingState,
    onlineSupportUserIds,
    liveWsConnected,
    confirmAction,
  } = useStore();
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState<number | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);

  const tickets = adminData?.tickets || [];
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (filter !== 'all' && t.status !== filter) return false;
      if (!q) return true;
      return (
        String(t.id).includes(q) ||
        String(t.userId).includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q) ||
        (t.messages || []).some((m) => m.text.toLowerCase().includes(q))
      );
    });
  }, [tickets, filter, search]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === activeId) || rows[0] || null,
    [tickets, activeId, rows],
  );

  const activeMessages = useMemo(() => {
    if (!activeTicket) return [];
    if (Array.isArray(activeTicket.messages) && activeTicket.messages.length > 0) {
      return activeTicket.messages;
    }
    const list: TicketMessage[] = [
      {
        id: `legacy_${activeTicket.id}_u`,
        sender: 'user',
        senderName: `User #${activeTicket.userId}`,
        text: activeTicket.message,
        createdAt: activeTicket.date,
      },
    ];
    if (activeTicket.adminReply) {
      list.push({
        id: `legacy_${activeTicket.id}_a`,
        sender: 'admin' as const,
        senderName: 'Support Team',
        text: activeTicket.adminReply,
        createdAt: activeTicket.repliedAt || activeTicket.date,
      });
    }
    return list;
  }, [activeTicket]);

  useEffect(() => {
    if (!activeTicket) return;
    if ((activeTicket.unreadByAdmin || 0) > 0) {
      markTicketRead(activeTicket.id, true);
    }
  }, [activeTicket?.id, activeTicket?.unreadByAdmin, markTicketRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTicket?.id, activeMessages.length, ticketTypingState[activeTicket?.id || 0]?.until]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      if (activeTicket && isTypingRef.current) {
        sendTicketTyping(activeTicket.id, false);
        isTypingRef.current = false;
      }
    };
  }, [activeTicket?.id, sendTicketTyping]);

  if (!adminData) return null;

  const selectTicket = (t: SupportTicket) => {
    setActiveId(t.id);
    setMobileShowChat(true);
    if ((t.unreadByAdmin || 0) > 0) {
      markTicketRead(t.id, true);
    }
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (!activeTicket) return;
    if (!isTypingRef.current && val.trim().length > 0) {
      isTypingRef.current = true;
      sendTicketTyping(activeTicket.id, true);
    }
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = window.setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        sendTicketTyping(activeTicket.id, false);
      }
    }, 2200);
  };

  const handleSend = async (closeAfter = false) => {
    if (!activeTicket || sending) return;
    const clean = draft.trim();
    if (!clean) return;
    setSending(true);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      sendTicketTyping(activeTicket.id, false);
    }
    const ok = await sendAdminTicketMessage(
      activeTicket.id,
      clean,
      closeAfter ? 'closed' : undefined,
    );
    if (ok) setDraft('');
    setSending(false);
  };

  const activeUserOnline = activeTicket ? onlineSupportUserIds.includes(activeTicket.userId) : false;
  const userTyping = activeTicket ? ticketTypingState[activeTicket.id]?.by === 'user' : false;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-slate-900">Support Live Chat</h1>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <span className={`w-2 h-2 rounded-full ${liveWsConnected ? 'bg-emerald-500' : 'bg-slate-300'}`} />
              {liveWsConnected ? 'Live' : 'Connecting'}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">Real-time chat with customers across support tickets</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            {(['all', 'open', 'closed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                  filter === st ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user or message..."
              className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[340px_1fr] gap-4 h-[calc(100dvh-13rem)] min-h-[500px]">
        {/* Left Ticket Queue */}
        <div
          className={`bg-white rounded-2xl border border-slate-200 overflow-y-auto divide-y divide-slate-100 ${
            mobileShowChat ? 'hidden lg:block' : 'block'
          }`}
        >
          {rows.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-400">
              No support tickets found
            </div>
          ) : (
            rows.map((t) => {
              const selected = activeTicket?.id === t.id;
              const msgs = t.messages || [];
              const lastMsg = msgs[msgs.length - 1];
              const unread = t.unreadByAdmin || 0;
              const userOnline = onlineSupportUserIds.includes(t.userId);
              const preview = lastMsg
                ? `${lastMsg.sender === 'admin' ? 'You: ' : ''}${lastMsg.text}`
                : t.message;

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTicket(t)}
                  className={`w-full text-left px-4 py-3.5 transition-colors flex flex-col gap-1.5 ${
                    selected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          userOnline
                            ? 'bg-emerald-500'
                            : selected
                              ? 'bg-slate-600'
                              : 'bg-slate-300'
                        }`}
                      />
                      <span className="font-mono text-xs font-semibold truncate">
                        #{t.id} · User #{t.userId}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {unread > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold tabular-nums">
                          {unread}
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-semibold capitalize ${
                          t.status === 'open'
                            ? selected
                              ? 'text-emerald-300'
                              : 'text-emerald-700'
                            : selected
                              ? 'text-slate-400'
                              : 'text-slate-400'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`text-xs font-medium truncate ${
                      selected ? 'text-slate-200' : 'text-slate-800'
                    }`}
                  >
                    {preview}
                  </div>
                  <div className={`text-[11px] ${selected ? 'text-slate-400' : 'text-slate-400'}`}>
                    {t.cat} · {t.lastMessageAt || t.date}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Live Chat Room */}
        <div
          className={`bg-white rounded-2xl border border-slate-200 overflow-hidden flex-col ${
            mobileShowChat ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
              <div className="text-sm font-medium text-slate-600">Select a ticket to open live chat</div>
            </div>
          ) : (
            <>
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0"
                    aria-label="Back to ticket list"
                  >
                    <ArrowLeft className="w-4 h-4 text-slate-700" />
                  </button>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                      {activeTicket.subject}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                      <span className="font-mono">
                        #{activeTicket.id} · User #{activeTicket.userId}
                      </span>
                      <span>·</span>
                      <span className="capitalize">{activeTicket.cat}</span>
                      <span>·</span>
                      <span className={activeUserOnline ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                        {activeUserOnline ? 'User Online' : 'Offline'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void replyAdminTicket(activeTicket.id, {
                        status: activeTicket.status === 'open' ? 'closed' : 'open',
                      })
                    }
                    className="min-h-[34px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    {activeTicket.status === 'open' ? 'Close Ticket' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      confirmAction({
                        title: `Delete ticket #${activeTicket.id}?`,
                        message: 'This permanently deletes the support ticket and chat history.',
                        confirmLabel: 'Delete',
                        danger: true,
                        onConfirm: () => {
                          void deleteAdminTicket(activeTicket.id);
                          setActiveId(null);
                          setMobileShowChat(false);
                        },
                      })
                    }
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    aria-label="Delete ticket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 bg-slate-50/70">
                {activeMessages.map((m) => {
                  const isAdmin = m.sender === 'admin';
                  return (
                    <div key={m.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-sm space-y-1 ${
                          isAdmin
                            ? 'bg-slate-900 text-white rounded-br-sm'
                            : 'bg-white border border-slate-200 text-slate-900 rounded-bl-sm'
                        }`}
                      >
                        <div
                          className={`text-[11px] font-semibold ${
                            isAdmin ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          {m.senderName}
                        </div>
                        <div className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</div>
                        <div
                          className={`text-[10px] font-mono text-right ${
                            isAdmin ? 'text-slate-400' : 'text-slate-400'
                          }`}
                        >
                          {m.createdAt}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {userTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-slate-500 italic">
                      User #{activeTicket.userId} is typing…
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend(false);
                }}
                className="p-3 sm:p-4 border-t border-slate-200 bg-white flex flex-wrap sm:flex-nowrap items-end gap-2 shrink-0"
              >
                <textarea
                  rows={1}
                  value={draft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend(false);
                    }
                  }}
                  placeholder="Write a live reply to the customer…"
                  className="flex-1 min-w-[200px] min-h-[42px] max-h-28 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-slate-900 focus:outline-none resize-none"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                  {activeTicket.status === 'open' && (
                    <button
                      type="button"
                      disabled={sending || !draft.trim()}
                      onClick={() => void handleSend(true)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Send & Close
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const AdminStockView: React.FC = () => {
  const {
    adminData,
    addStockItem,
    updateStockItem,
    bulkAddStockItems,
    toggleStockAvailability,
    removeStockItem,
    showToast,
  } = useStore();
  const [open, setOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editing, setEditing] = useState<StockItem | null>(null);

  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [year, setYear] = useState('2024');
  const [cat, setCat] = useState('Good');
  const [price, setPrice] = useState('45');
  const [twofa, setTwofa] = useState('None');
  const [origin, setOrigin] = useState<'pushing' | 'autoreg' | 'resale'>('pushing');
  const [isPremium, setIsPremium] = useState(false);
  const [spamBlocked, setSpamBlocked] = useState(false);

  const [bulkText, setBulkText] = useState('');

  if (!adminData) return null;

  const openAdd = () => {
    setEditing(null);
    setPhone('');
    setCountry('India');
    setYear('2024');
    setCat('Good');
    setPrice('45');
    setTwofa('None');
    setOrigin('pushing');
    setIsPremium(false);
    setSpamBlocked(false);
    setOpen(true);
  };

  const openEdit = (s: StockItem) => {
    setEditing(s);
    setPhone(s.phone);
    setCountry(s.country);
    setYear(s.year);
    setCat(s.cat);
    setPrice(String(s.price));
    setTwofa(s.twofa);
    setOrigin(s.origin || 'pushing');
    setIsPremium(Boolean(s.isPremium));
    setSpamBlocked(Boolean(s.spamBlocked));
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    if (editing) {
      await updateStockItem(editing.id, {
        phone: phone.trim(),
        country: country.trim() || 'India',
        year: year.trim() || '2024',
        cat: cat.trim() || 'Good',
        price: parseFloat(price) || 0,
        twofa,
        origin,
        isPremium,
        spamBlocked,
      });
    } else {
      await addStockItem({
        phone: phone.trim(),
        country: country.trim() || 'India',
        year: year.trim() || '2024',
        cat: cat.trim() || 'Good',
        price: parseFloat(price) || 0,
        twofa,
        origin,
        isPremium,
        spamBlocked,
      });
    }
    setOpen(false);
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items = lines.map((line) => {
      const parts = line.split(/[|,]/).map((p) => p.trim());
      return {
        phone: parts[0],
        country: parts[1] || country || 'India',
        year: parts[2] || year || '2024',
        cat: parts[3] || cat || 'Good',
        price: parts[4] ? parseFloat(parts[4]) || 45 : parseFloat(price) || 45,
        twofa: parts[5] || twofa || 'None',
        origin,
        isPremium,
        spamBlocked,
      };
    });
    if (!items.length) return showToast('Enter at least one phone number', 'err');
    await bulkAddStockItems(items);
    setBulkText('');
    setBulkOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Stock Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manual accounts and ready inventory for Server 1</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            Bulk Add
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Stock
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Country</th>
              <th className="py-3 px-4">Year</th>
              <th className="py-3 px-4">Category & Tags</th>
              <th className="py-3 px-4 text-right">Price</th>
              <th className="py-3 px-4">2FA</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {adminData.stock.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400">
                  No manual stock added yet
                </td>
              </tr>
            ) : (
              adminData.stock.map((s) => {
                const originLabel =
                  s.origin === 'autoreg'
                    ? 'Autoreg'
                    : s.origin === 'resale'
                      ? 'Resale'
                      : 'Pushing';
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-800">{s.phone}</td>
                    <td className="py-3 px-4">{s.country}</td>
                    <td className="py-3 px-4 font-mono tabular-nums">{s.year}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{s.cat}</div>
                      <div className="text-xs text-slate-500">
                        {originLabel} · {s.isPremium ? 'Premium' : 'Non-Premium'} · {s.spamBlocked ? 'Spam Blocked' : 'Spam Free'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {formatMoneyCompact(s.price)}
                    </td>
                    <td className="py-3 px-4">{s.twofa}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => void toggleStockAvailability(s.id)}
                        className={`text-xs font-semibold ${s.available ? 'text-emerald-700' : 'text-slate-400'}`}
                      >
                        {s.available ? 'Available' : 'Sold'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                          aria-label="Edit stock"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeStockItem(s.id)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label="Remove stock"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSave}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-3.5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editing ? 'Edit Stock Account' : 'Add Stock Account'}
              </h2>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (+91...)"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Year"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={cat}
                  onChange={(e) => setCat(e.target.value)}
                  placeholder="Category (Good/Premium)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Price (₹)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value as 'pushing' | 'autoreg' | 'resale')}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="pushing">Origin: Pushing</option>
                  <option value="autoreg">Origin: Autoreg</option>
                  <option value="resale">Origin: Resale</option>
                </select>
                <select
                  value={isPremium ? 'yes' : 'no'}
                  onChange={(e) => setIsPremium(e.target.value === 'yes')}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="no">Non-Premium</option>
                  <option value="yes">Telegram Premium</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={spamBlocked ? 'blocked' : 'free'}
                  onChange={(e) => setSpamBlocked(e.target.value === 'blocked')}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="free">Spam: Spam Free</option>
                  <option value="blocked">Spam: Spam Blocked</option>
                </select>
                <select
                  value={twofa}
                  onChange={(e) => setTwofa(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="None">2FA: None</option>
                  <option value="Yes">2FA: Yes</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-sm font-semibold">
                  {editing ? 'Save Stock' : 'Add Stock'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bulkOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setBulkOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleBulkSubmit}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-3.5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Bulk Import Stock</h2>
              <p className="text-xs text-slate-500">
                One account per line: <code className="font-mono">+919876543210 | India | 2024 | Good | 45 | None</code> (or just phone numbers using defaults below).
              </p>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Default Country"
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Default Price"
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-mono"
                />
                <input
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Default Year"
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value as 'pushing' | 'autoreg' | 'resale')}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="pushing">Origin: Pushing</option>
                  <option value="autoreg">Origin: Autoreg</option>
                  <option value="resale">Origin: Resale</option>
                </select>
                <select
                  value={isPremium ? 'yes' : 'no'}
                  onChange={(e) => setIsPremium(e.target.value === 'yes')}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="no">Non-Premium</option>
                  <option value="yes">Telegram Premium</option>
                </select>
                <select
                  value={spamBlocked ? 'blocked' : 'free'}
                  onChange={(e) => setSpamBlocked(e.target.value === 'blocked')}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="free">Spam Free</option>
                  <option value="blocked">Spam Blocked</option>
                </select>
              </div>
              <textarea
                rows={6}
                required
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'+919811111111 | India | 2024 | Good | 45 | None\n+14155550199 | USA | 2023 | Aged | 85 | Yes'}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs font-mono"
              />
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setBulkOpen(false)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-sm font-semibold">
                  Import Stock
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

async function compressProductPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file'));
      img.onload = () => {
        const maxSide = 1200;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.max(1, Math.round((height * maxSide) / width));
            width = maxSide;
          } else {
            width = Math.max(1, Math.round((width * maxSide) / height));
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const AdminDigitalView: React.FC = () => {
  const { adminData, addDigitalProduct, updateDigitalProduct, toggleDigitalProduct, removeDigitalProduct, showToast } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DigitalProduct | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  if (!adminData) return null;

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDesc('');
    setPrice('');
    setImages([]);
    setOpen(true);
  };

  const openEdit = (p: DigitalProduct) => {
    setEditing(p);
    setName(p.name);
    setDesc(p.desc);
    setPrice(String(p.price));
    setImages(Array.isArray(p.images) ? [...p.images] : []);
    setOpen(true);
  };

  const handlePhotoFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
    if (fileList.length === 0) return;

    const remaining = 10 - images.length;
    if (remaining <= 0) {
      showToast('Maximum 10 photos allowed per product', 'err');
      return;
    }

    const toProcess = fileList.slice(0, remaining);
    if (fileList.length > remaining) {
      showToast(`Only ${remaining} more photo(s) can be added (max 10)`, 'err');
    }

    setProcessingPhotos(true);
    const added: string[] = [];
    for (const file of toProcess) {
      if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
        showToast(`${file.name}: Only PNG, JPG, or WebP photos allowed`, 'err');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        showToast(`${file.name}: Photo must be under 10 MB`, 'err');
        continue;
      }
      try {
        const compressed = await compressProductPhotoFile(file);
        added.push(compressed);
      } catch {
        showToast(`Could not process ${file.name}`, 'err');
      }
    }
    setProcessingPhotos(false);
    if (added.length > 0) {
      setImages((prev) => [...prev, ...added].slice(0, 10));
    }
  };

  const setAsCoverPhoto = (idx: number) => {
    if (idx <= 0 || idx >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return next;
    });
  };

  const removePhotoAt = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || processingPhotos || saving) return;
    setSaving(true);
    try {
      if (editing) {
        await updateDigitalProduct(editing.id, {
          name: name.trim(),
          desc: desc.trim(),
          price: parseFloat(price) || 0,
          images,
        });
      } else {
        await addDigitalProduct(name.trim(), desc.trim(), parseFloat(price) || 0, images);
      }
      setName('');
      setDesc('');
      setPrice('');
      setImages([]);
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Digital Shop</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Add products with multiple high-quality photos, full details, and pricing — syncs live to Storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4 text-right">Price</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {adminData.digital.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-400">
                  No digital products added yet
                </td>
              </tr>
            ) : (
              adminData.digital.map((p) => {
                const photos = Array.isArray(p.images) ? p.images : [];
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">#{p.id}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {photos.length > 0 ? (
                          <div className="relative w-14 h-11 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                            <img src={photos[0]} alt={p.name} className="w-full h-full object-cover" />
                            {photos.length > 1 && (
                              <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-slate-950/75 text-white text-[9px] font-mono font-bold">
                                +{photos.length - 1}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="w-14 h-11 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-400 flex items-center justify-center shrink-0">
                            <Images className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">{p.name}</div>
                          <div className="text-xs text-slate-500 line-clamp-1 max-w-md">{p.desc}</div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {photos.length > 0
                              ? `${photos.length} photo${photos.length === 1 ? '' : 's'} attached`
                              : 'No photos yet'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {formatMoneyCompact(p.price)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-semibold ${p.active ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {p.active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleDigitalProduct(p.id)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                        >
                          {p.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeDigitalProduct(p.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSave}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 my-auto max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {editing ? `Edit Product #${editing.id}` : 'Add Digital Product'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload multiple photos — first photo shows as the cover card on Digital Shop.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Product Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Telegram Premium 1 Month / Canva Pro Account"
                    className="mt-1 w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Product Details &amp; Description
                  </label>
                  <textarea
                    rows={4}
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    placeholder="Write complete details, features, validity, and delivery instructions shown to buyers…"
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-relaxed focus:border-emerald-600 focus:outline-none resize-y"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600">Price (₹)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Price (₹)"
                    className="mt-1 w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                {/* Multi-Photo Upload Section */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-600">
                      Product Photos ({images.length} / 10)
                    </label>
                    {images.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setImages([])}
                        className="text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  <input
                    ref={photoInputRef}
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoFiles}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={processingPhotos || images.length >= 10}
                    onClick={() => photoInputRef.current?.click()}
                    className="w-full min-h-[54px] px-4 py-3 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50/70 hover:bg-emerald-50/40 disabled:opacity-55 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-emerald-600" />
                    <span>
                      {processingPhotos
                        ? 'Optimizing HD photos…'
                        : images.length >= 10
                          ? 'Maximum 10 photos reached'
                          : 'Add Product Photos (select multiple PNG/JPG/WebP)'}
                    </span>
                  </button>

                  {images.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                      {images.map((src, idx) => (
                        <div
                          key={`${idx}-${src.slice(0, 28)}`}
                          className={`group relative aspect-[4/3] rounded-xl overflow-hidden border ${
                            idx === 0 ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200'
                          } bg-slate-100`}
                        >
                          <img src={src} alt={`Product photo ${idx + 1}`} className="w-full h-full object-cover" />
                          {idx === 0 ? (
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-wider">
                              Cover
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAsCoverPhoto(idx)}
                              title="Set as main cover photo"
                              className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 hover:bg-emerald-600 text-white text-[9px] font-semibold inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              <Star className="w-2.5 h-2.5" />
                              Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removePhotoAt(idx)}
                            title="Remove photo"
                            aria-label="Remove photo"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingPhotos || saving}
                  className="flex-1 min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdminRedeemView: React.FC = () => {
  const { adminData, addRedeemCode, toggleRedeemCode, removeRedeemCode } = useStore();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('50');
  const [max, setMax] = useState('10');

  if (!adminData) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await addRedeemCode(code, parseFloat(amount) || 0, parseInt(max, 10) || 1);
    if (ok) {
      setCode('');
      setOpen(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Redeem Codes</h1>
          <p className="text-sm text-slate-500 mt-0.5">Gift &amp; promo codes redeemable in the storefront</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Code
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-right">Used / Max</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {adminData.redeem.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-400">
                  No redeem codes created yet
                </td>
              </tr>
            ) : (
              adminData.redeem.map((r) => (
                <tr key={r.code} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900">{r.code}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                    {formatMoneyCompact(r.amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-600 tabular-nums">
                    {r.used} / {r.max}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-semibold ${r.active ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {r.active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => void toggleRedeemCode(r.code)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
                      >
                        {r.active ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeRedeemCode(r.code)}
                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAdd}
              className="bg-white rounded-2xl border border-slate-200 w-full max-w-sm p-6 space-y-3.5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Create Redeem Code</h2>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="PROMO50"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono uppercase"
              />
              <input
                required
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
              />
              <input
                required
                type="number"
                value={max}
                onChange={(e) => setMax(e.target.value)}
                placeholder="Max uses"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 min-h-[42px] rounded-xl bg-slate-900 text-white text-sm font-semibold">
                  Create
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
