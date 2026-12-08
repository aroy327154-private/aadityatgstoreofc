import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Globe,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Terminal,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { PROMO_VIDEO_SRC } from './PromoVideoCard';
import { CountryFlag } from './CountryFlag';
import {
  DiscordLogo,
  FacebookLogo,
  GmailLogo,
  InstagramLogo,
  TelegramLogo,
  WhatsAppLogo,
  YouTubeLogo,
} from './BrandIcons';

export type DigitalFlowServiceId = 'tg' | 'whatsapp' | 'appotp' | 'digital' | 'smm';

interface DigitalFlowShowcaseProps {
  onSelectService: (id: DigitalFlowServiceId) => void;
  onPrimaryAction: () => void;
  onSignIn?: () => void;
  onOpenReseller: () => void;
  primaryLabel?: string;
  signInLabel?: string;
  resellerPriceLabel?: string;
  isResellerActive?: boolean;
  isDark?: boolean;
}

interface OtpSimPreset {
  id: 'whatsapp' | 'telegram' | 'instagram' | 'gmail' | 'youtube';
  name: string;
  serverLabel: string;
  serviceId: DigitalFlowServiceId;
  accentHex: string;
  countryIso: string;
  countryName: string;
  phone: string;
  code: string;
  smsPreview: string;
  latency: string;
  icon: React.ComponentType<{ className?: string }>;
}

const OTP_PRESETS: OtpSimPreset[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    serverLabel: 'Server 2 · Fresh Line',
    serviceId: 'whatsapp',
    accentHex: '#25D366',
    countryIso: 'GB',
    countryName: 'United Kingdom',
    phone: '+44 7418 902 418',
    code: '849201',
    smsPreview: 'Your WhatsApp code: 849-201. Never share this code with anyone.',
    latency: '3.1s',
    icon: WhatsAppLogo,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    serverLabel: 'Server 1 & 3 · Clean Line',
    serviceId: 'tg',
    accentHex: '#26A5E4',
    countryIso: 'US',
    countryName: 'United States',
    phone: '+1 (415) 890-4419',
    code: '51940',
    smsPreview: 'Telegram login code: 51940. Do not give this code to anyone.',
    latency: '2.4s',
    icon: TelegramLogo,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    serverLabel: 'Server 3 · All App OTP',
    serviceId: 'appotp',
    accentHex: '#E4405F',
    countryIso: 'IN',
    countryName: 'India',
    phone: '+91 98204 71290',
    code: '392814',
    smsPreview: '392814 is your Instagram verification code. Do not share it.',
    latency: '3.8s',
    icon: InstagramLogo,
  },
  {
    id: 'gmail',
    name: 'Gmail / Google',
    serverLabel: 'Server 3 · All App OTP',
    serviceId: 'appotp',
    accentHex: '#EA4335',
    countryIso: 'DE',
    countryName: 'Germany',
    phone: '+49 1521 884 0921',
    code: '704192',
    smsPreview: 'G-704192 is your Google verification code.',
    latency: '4.2s',
    icon: GmailLogo,
  },
  {
    id: 'youtube',
    name: 'YouTube / Google',
    serverLabel: 'Server 3 · All App OTP',
    serviceId: 'appotp',
    accentHex: '#FF0000',
    countryIso: 'CA',
    countryName: 'Canada',
    phone: '+1 (647) 559-2104',
    code: '628350',
    smsPreview: 'G-628350 is your YouTube account verification code.',
    latency: '3.9s',
    icon: YouTubeLogo,
  },
];

const TG_SHOWCASE_ACCOUNTS = [
  {
    iso: 'IN',
    country: 'India',
    dial: '+91 98765 ••••21',
    origin: 'Autoreg',
    spam: 'Spam Free',
    premium: false,
    twofa: '2FA Included',
    highlight: 'Instant Login + Session Drop',
  },
  {
    iso: 'US',
    country: 'United States',
    dial: '+1 (312) •••-8402',
    origin: 'Premium Account',
    spam: 'Spam Free',
    premium: true,
    twofa: '90d+ Premium Active',
    highlight: 'High-Trust Aged Session',
  },
  {
    iso: 'ID',
    country: 'Indonesia',
    dial: '+62 812-••••-9034',
    origin: 'Pushing',
    spam: 'Spam Free',
    premium: false,
    twofa: '2FA + Email Ready',
    highlight: 'Bulk & Automation Ready',
  },
];

const SMM_SHOWCASE_ITEMS = [
  {
    title: 'Telegram Growth',
    subtitle: 'Channels · Groups · Bots',
    metrics: 'Members · Post Views · Reactions',
    spec: 'Instant Start · Min 100 · Wholesale / 1K',
    icon: TelegramLogo,
    serviceId: 'smm' as DigitalFlowServiceId,
  },
  {
    title: 'Instagram Growth',
    subtitle: 'Profiles · Reels · Stories',
    metrics: 'Followers · Reels Views · Likes',
    spec: 'High Retention · Refill Guard · Fast',
    icon: InstagramLogo,
    serviceId: 'smm' as DigitalFlowServiceId,
  },
  {
    title: 'YouTube & Social',
    subtitle: 'Channels · Shorts · Videos',
    metrics: 'Views · Subscribers · Watch Hours',
    spec: 'Organic Pacing · Live Progress Sync',
    icon: YouTubeLogo,
    serviceId: 'smm' as DigitalFlowServiceId,
  },
  {
    title: 'Digital Vault Shop',
    subtitle: 'Subscriptions & Tools',
    metrics: 'Credentials · Licenses · Files',
    spec: 'Instant Vault Delivery · 24/7 Support',
    icon: FacebookLogo,
    serviceId: 'digital' as DigitalFlowServiceId,
  },
];

interface CustomerReviewItem {
  id: string;
  name: string;
  handle: string;
  city: string;
  category: 'tg' | 'whatsapp' | 'appotp' | 'reseller';
  serviceTag: string;
  rating: number;
  timeAgo: string;
  quote: string;
  metricLabel: string;
}

const CUSTOMER_REVIEWS: CustomerReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Rohan Verma',
    handle: 'Agency Buyer · Delhi',
    city: 'India',
    category: 'tg',
    serviceTag: 'Server 1 · TG Autoreg + 2FA',
    rating: 5,
    timeAgo: '14 mins ago',
    quote:
      'Bought 15 Indian & Indonesian Telegram Autoreg accounts for outreach. Every single number came with clean 2FA and instant login code inside the order page — zero spam blocks.',
    metricLabel: '15 TG Accounts Delivered',
  },
  {
    id: 'rev-2',
    name: 'Aman Shaikh',
    handle: 'E-Com Seller · Mumbai',
    city: 'India',
    category: 'whatsapp',
    serviceTag: 'Server 2 · WhatsApp OTP',
    rating: 5,
    timeAgo: '38 mins ago',
    quote:
      'WhatsApp UK line received the 6-digit SMS code in just 3 seconds. Had one number timeout earlier and the wallet refund landed automatically right away.',
    metricLabel: '3.1s OTP Speed',
  },
  {
    id: 'rev-3',
    name: 'Karan Mehta',
    handle: 'Growth Marketer · Jaipur',
    city: 'India',
    category: 'appotp',
    serviceTag: 'Server 3 · 100+ App OTP & SMM',
    rating: 5,
    timeAgo: '1 hour ago',
    quote:
      'Use Server 3 daily for Instagram and Gmail verifications, plus Telegram post views from the SMM panel. Having OTP, Digital Shop, and SMM under one wallet saves hours.',
    metricLabel: '98.4% Success Rate',
  },
  {
    id: 'rev-4',
    name: 'Devansh Patel',
    handle: 'Panel Reseller · Ahmedabad',
    city: 'India',
    category: 'reseller',
    serviceTag: 'Reseller VIP · REST API',
    rating: 5,
    timeAgo: '3 hours ago',
    quote:
      'Activated the Reseller VIP pass and connected our Telegram bot via REST API. Zero owner margin across Server 1, 2, and 3 easily paid back the pass in two days.',
    metricLabel: '0% Margin · API Active',
  },
];

const LIVE_FULFILLMENTS = [
  {
    id: 'ord-9481',
    service: 'Telegram Autoreg · +91 IN',
    detail: '2FA + Login Code Delivered',
    speed: 'Instant',
    amount: '₹49',
    icon: TelegramLogo,
  },
  {
    id: 'ord-9480',
    service: 'WhatsApp Line · +44 GB',
    detail: 'OTP Code 849-201 Verified',
    speed: '3.1s',
    amount: '₹68',
    icon: WhatsAppLogo,
  },
  {
    id: 'ord-9479',
    service: 'Instagram OTP · Server 3',
    detail: 'SMS Captured · +91 Line',
    speed: '3.8s',
    amount: '₹19',
    icon: InstagramLogo,
  },
  {
    id: 'ord-9478',
    service: 'Telegram Channel Members',
    detail: '1,000 Wholesale SMM Queued',
    speed: 'Active',
    amount: '₹145',
    icon: TelegramLogo,
  },
];

/**
 * Real-time subtle animated Telegram-Blue & WhatsApp-Green signal wave canvas for the Live OTP stage
 */
const OtpSignalCanvas: React.FC<{ accentHex: string; pulseKey: number }> = ({ accentHex, pulseKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: 400, height: 120 };
      w = Math.max(200, Math.floor(rect.width));
      h = Math.max(80, Math.floor(rect.height));
      canvas.width = w;
      canvas.height = h;
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' && canvas.parentElement
      ? new ResizeObserver(resize)
      : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, w, h);

      for (let wave = 0; wave < 3; wave++) {
        ctx.beginPath();
        const amp = (10 + wave * 5) * (wave === 0 ? 1 : 0.7);
        const freq = 0.02 + wave * 0.008;
        const speed = t * (2.2 + wave * 0.7) + pulseKey;
        for (let x = 0; x <= w; x += 6) {
          const y = h * 0.5 + Math.sin(x * freq + speed) * amp * Math.sin((x / w) * Math.PI);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = accentHex;
        ctx.globalAlpha = wave === 0 ? 0.55 : 0.22;
        ctx.lineWidth = wave === 0 ? 2 : 1.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [accentHex, pulseKey]);

  return <canvas ref={canvasRef} className="w-full h-full block pointer-events-none" aria-hidden="true" />;
};

export const DigitalFlowShowcase: React.FC<DigitalFlowShowcaseProps> = ({
  onSelectService,
  onPrimaryAction,
  onSignIn,
  onOpenReseller,
  primaryLabel = 'Register',
  signInLabel = 'Sign In',
  resellerPriceLabel = '₹399',
  isResellerActive = false,
}) => {
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Interactive Live OTP Simulator state
  const [selectedPresetId, setSelectedPresetId] = useState<OtpSimPreset['id']>('whatsapp');
  const [simCode, setSimCode] = useState<string>(OTP_PRESETS[0].code);
  const [simLoading, setSimLoading] = useState(false);
  const [copiedSim, setCopiedSim] = useState(false);
  const [pulseCount, setPulseCount] = useState(1);
  const [reviewFilter, setReviewFilter] = useState<'all' | CustomerReviewItem['category']>('all');

  const tgScrollRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: tgScroll } = useScroll({
    target: tgScrollRef,
    offset: ['start end', 'end start'],
  });
  const smoothTgScroll = useSpring(tgScroll, { stiffness: 140, damping: 24, mass: 0.4 });
  const tgCardShiftLeft = useTransform(smoothTgScroll, [0, 0.5, 1], [-12, 0, 6]);
  const tgCardShiftRight = useTransform(smoothTgScroll, [0, 0.5, 1], [12, 0, -6]);

  const activePreset = OTP_PRESETS.find((p) => p.id === selectedPresetId) || OTP_PRESETS[0];
  const ActivePresetIcon = activePreset.icon;

  const handleSelectPreset = (preset: OtpSimPreset) => {
    setSelectedPresetId(preset.id);
    setSimCode(preset.code);
    setCopiedSim(false);
    setPulseCount((c) => c + 1);
  };

  const handleSimulateNewOtp = () => {
    setSimLoading(true);
    setCopiedSim(false);
    setPulseCount((c) => c + 1);
    const len = activePreset.id === 'telegram' ? 5 : 6;
    const min = Math.pow(10, len - 1);
    const max = Math.pow(10, len) - 1;
    const nextCode = String(Math.floor(min + Math.random() * (max - min + 1)));
    setTimeout(() => {
      setSimCode(nextCode);
      setSimLoading(false);
    }, 380);
  };

  const handleCopySimCode = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(simCode).catch(() => {});
    }
    setCopiedSim(true);
    setTimeout(() => setCopiedSim(false), 1600);
  };

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const el = videoRef.current;
    if (el) {
      el.muted = nextMuted;
      if (!nextMuted) el.volume = 1;
      void el.play().catch(() => {});
    }
  };

  const paddedDigits = simCode.split('');

  return (
    <div className="w-full space-y-10 sm:space-y-14">
      {/* SECTION 1: Pure Obsidian Black & Emerald-Gold Horizon + Live Cinema Video + Official App Strip */}
      <section className="relative rounded-[32px] overflow-hidden bg-gradient-to-br from-[#040405] via-[#0a0a0d] to-[#000000] text-white border border-white/15 px-5 sm:px-10 pt-10 pb-12 sm:pt-14 sm:pb-16 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.96),inset_0_1px_0_rgba(255,255,255,0.14)]">
        {/* Subtle Champagne-Gold & Emerald Horizon Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%]"
          style={{
            background:
              'radial-gradient(ellipse 90% 65% at 50% 108%, rgba(245, 158, 11, 0.14) 0%, rgba(16, 185, 129, 0.10) 42%, rgba(0, 0, 0, 0) 76%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full border border-emerald-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />

        <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-9 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-emerald-400 tracking-wide">
              <span className="w-6 h-6 rounded-full bg-white/10 border border-white/15 inline-flex items-center justify-center shrink-0">
                <TelegramLogo className="w-4 h-4" />
              </span>
              <span>Telegram Accounts · WhatsApp · 100+ App OTP · SMM</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.07] [text-wrap:balance]">
              Buy Verified <span className="text-emerald-400">Telegram Accounts</span>, Live OTPs &amp; Social Growth.
            </h2>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl">
              Instant ready-made Telegram accounts (Autoreg, Pushing &amp; Premium), fresh WhatsApp verification lines,
              100+ global app OTPs, and wholesale SMM services — managed from one wallet.
            </p>

            {/* Official Platform Icon Strip */}
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2">
                <TelegramLogo className="w-4 h-4" />
                <span className="text-xs font-semibold text-zinc-100">Telegram</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2">
                <WhatsAppLogo className="w-4 h-4" />
                <span className="text-xs font-semibold text-zinc-100">WhatsApp</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2">
                <InstagramLogo className="w-4 h-4" />
                <span className="text-xs font-semibold text-zinc-100">Instagram</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2">
                <GmailLogo className="w-4 h-4" />
                <span className="text-xs font-semibold text-zinc-100">Gmail</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2">
                <YouTubeLogo className="w-4 h-4" />
                <span className="text-xs font-semibold text-zinc-100">YouTube</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 rounded-full px-3.5 py-2">
                <DiscordLogo className="w-4 h-4" />
                <span className="text-xs font-semibold text-zinc-100">100+ Apps</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onSignIn ? (
                <>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-sm inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-lg shadow-white/10 whitespace-nowrap shrink-0"
                  >
                    <span>{signInLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onPrimaryAction}
                    className="min-h-[48px] px-6 py-3 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 hover:brightness-105 text-black font-extrabold text-sm inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-lg shadow-amber-400/25 whitespace-nowrap shrink-0"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectService('tg')}
                    className="min-h-[46px] px-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/18 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <TelegramLogo className="w-4 h-4" />
                    <span>Browse TG Accounts</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onPrimaryAction}
                    className="min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-white/10 whitespace-nowrap shrink-0"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectService('tg')}
                    className="min-h-[48px] px-5 py-3 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <TelegramLogo className="w-4 h-4" />
                    <span>Browse TG Accounts</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>

          {/* Right: Live Promo Video + Live Fulfillment Snapshot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-3.5"
          >
            <div className="relative aspect-video rounded-[26px] overflow-hidden border border-white/20 bg-black shadow-[0_28px_70px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.16)]">
              <video
                ref={videoRef}
                src={PROMO_VIDEO_SRC}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="auto"
                className="w-full h-full object-cover block"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
              />
              <button
                type="button"
                onClick={toggleSound}
                aria-label={isMuted ? 'Turn video sound on' : 'Turn video sound off'}
                className={`absolute bottom-3 right-3 z-10 min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-md transition-all cursor-pointer ${
                  isMuted
                    ? 'bg-black/75 hover:bg-black/90 text-white border-white/25'
                    : 'bg-white hover:bg-zinc-200 text-black border-white'
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
              </button>
            </div>

            {/* Key Store Metrics Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[22px] bg-white/[0.05] border border-white/12 px-3.5 py-3 backdrop-blur-md">
                <div className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">150+</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">TG &amp; OTP Countries</div>
              </div>
              <div className="rounded-[22px] bg-white/[0.05] border border-white/12 px-3.5 py-3 backdrop-blur-md">
                <div className="font-display text-xl sm:text-2xl font-extrabold text-emerald-400 tabular-nums">100+</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Apps Supported</div>
              </div>
              <div className="rounded-[22px] bg-white/[0.05] border border-white/12 px-3.5 py-3 backdrop-blur-md">
                <div className="font-display text-xl sm:text-2xl font-extrabold text-amber-300 tabular-nums">&lt; 5s</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Live OTP Polling</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: Server 1 — Telegram Accounts Vault (Liquid-Glass Detailed Cards + Scroll Parallax) */}
      <section
        ref={tgScrollRef}
        className="rounded-[32px] glass-card px-5 sm:px-10 py-10 sm:py-14 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-emerald-400">
              <span className="w-6 h-6 rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15 inline-flex items-center justify-center shrink-0">
                <TelegramLogo className="w-4 h-4" />
              </span>
              <span>Server 1 · Ready-Made Telegram Accounts</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.1] [text-wrap:balance]">
              Verified Telegram Accounts, Ready for Instant Login.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
              Choose from Autoreg, Pushing, Resale, or active Telegram Premium accounts across 150+ countries. Filter
              by spam status, origin, Premium days, and price before purchase.
            </p>

            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-zinc-200">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Full Credentials:</strong> Phone number, 2FA password, and live login code inside Order View
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Clean Filters:</strong> Spam Free, Temp Spam, Autoreg, Pushing &amp; Telegram Premium tiers
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Session Control:</strong> Terminate previous sessions in 1 click after signing in
                </span>
              </li>
            </ul>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onSelectService('tg')}
                className="min-h-[46px] px-6 py-2.5 rounded-full btn-premium text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <TelegramLogo className="w-4 h-4" />
                <span>Open TG Accounts (Server 1)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: Smoked Obsidian Liquid-Glass TG Account Cards */}
          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
            {TG_SHOWCASE_ACCOUNTS.map((acc, idx) => {
              const xMotion = idx === 0 ? tgCardShiftLeft : idx === 2 ? tgCardShiftRight : undefined;
              return (
                <motion.button
                  key={acc.country}
                  type="button"
                  style={xMotion ? { y: xMotion } : undefined}
                  initial={{ opacity: 0, scale: 0.88, y: 16 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.34, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectService('tg')}
                  className={`group cinema-card-shine text-left rounded-[28px] backdrop-blur-xl text-white border p-5 flex flex-col justify-between transition-colors cursor-pointer ${
                    idx === 0
                      ? 'bg-gradient-to-br from-[#0b2747]/92 via-[#091630]/92 to-[#071126]/94 border-sky-400/35 hover:border-sky-300/65 shadow-[0_24px_50px_-16px_rgba(2,132,199,0.45),inset_0_1px_0_rgba(125,211,252,0.28)]'
                      : idx === 1
                        ? 'bg-gradient-to-br from-[#2d1b0a]/92 via-[#1c1310]/92 to-[#140e19]/94 border-amber-400/40 hover:border-amber-300/70 shadow-[0_24px_50px_-16px_rgba(217,119,6,0.45),inset_0_1px_0_rgba(253,224,71,0.28)]'
                        : 'bg-gradient-to-br from-[#072c26]/92 via-[#0a1c24]/92 to-[#081520]/94 border-emerald-400/35 hover:border-emerald-300/65 shadow-[0_24px_50px_-16px_rgba(16,185,129,0.42),inset_0_1px_0_rgba(110,231,183,0.28)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-2">
                        <CountryFlag iso={acc.iso} name={acc.country} size="sm" />
                        <span className="font-display font-bold text-sm">{acc.country}</span>
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                        <TelegramLogo className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="font-mono text-xs text-zinc-300 tabular-nums">{acc.dial}</div>
                    <div className="font-display text-lg font-bold text-white mt-1.5">{acc.origin}</div>

                    <div className="mt-3 space-y-1.5 text-xs text-zinc-300">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Status</span>
                        <span className="text-emerald-400 font-semibold">{acc.spam}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Security</span>
                        <span className="text-zinc-100 font-medium">{acc.twofa}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-white/85 group-hover:text-emerald-400 transition-colors">
                    <span>{acc.highlight}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: Interactive Live OTP Terminal (Server 2 WhatsApp & Server 3 All App OTP) */}
      <section className="relative rounded-[32px] bg-black text-white border border-white/15 px-5 sm:px-10 py-10 sm:py-14 overflow-hidden shadow-[0_32px_80px_-24px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.14)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full border border-emerald-400/12"
        />
        <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: App Selector & OTP Features */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <span className="w-6 h-6 rounded-full bg-white/10 border border-white/15 inline-flex items-center justify-center shrink-0">
                <WhatsAppLogo className="w-4 h-4" />
              </span>
              <span>Server 2 &amp; Server 3 · Live SMS / OTP Engine</span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] [text-wrap:balance]">
              Live Virtual Numbers &amp; Instant OTP Polling.
            </h2>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Pick any app below to preview how our live OTP terminal assigns a clean virtual number, polls incoming SMS
              in real time, and protects your wallet with instant auto-refunds.
            </p>

            {/* Interactive App Switcher Buttons */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-400">Select an app to test live OTP preview</div>
              <div className="flex flex-wrap gap-2">
                {OTP_PRESETS.map((preset) => {
                  const Icon = preset.icon;
                  const active = preset.id === selectedPresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`min-h-[42px] px-3.5 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-black border-white shadow-sm'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border-white/12'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectService('whatsapp')}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#25D366] hover:brightness-105 text-black font-bold text-sm inline-flex items-center gap-2 transition-all cursor-pointer"
              >
                <WhatsAppLogo className="w-4 h-4" />
                <span>WhatsApp Numbers (Server 2)</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectService('appotp')}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/16 border border-white/20 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>All 100+ App OTP (Server 3)</span>
              </button>
            </div>
          </div>

          {/* Right: Live Liquid-Glass Segmented OTP Terminal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-[30px] bg-[#08080b]/88 backdrop-blur-2xl border border-white/18 p-5 sm:p-6 shadow-[0_32px_72px_-16px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] overflow-hidden">
              {/* Liquid glass diagonal rim reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[30px] bg-gradient-to-br from-white/[0.08] via-transparent to-emerald-400/[0.04]"
              />
              {/* Subtle Signal Waveform Header */}
              <div className="absolute inset-x-0 top-0 h-20 opacity-45 pointer-events-none">
                <OtpSignalCanvas accentHex={activePreset.accentHex} pulseKey={pulseCount} />
              </div>

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <ActivePresetIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-zinc-400">{activePreset.serverLabel}</div>
                      <div className="font-display text-lg font-bold text-white">{activePreset.name} OTP</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateNewOtp}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${simLoading ? 'animate-spin' : ''}`} />
                    <span>New OTP</span>
                  </button>
                </div>

                {/* Assigned Phone Number Row */}
                <div className="rounded-2xl bg-black/55 border border-white/10 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CountryFlag iso={activePreset.countryIso} name={activePreset.countryName} size="md" />
                    <div className="min-w-0">
                      <div className="text-[11px] text-zinc-400">{activePreset.countryName} · Virtual Line</div>
                      <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums truncate">
                        {activePreset.phone}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-zinc-400">Avg. Speed</div>
                    <div className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                      {activePreset.latency}
                    </div>
                  </div>
                </div>

                {/* Segmented OTP Code Display */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium inline-flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                      Live Incoming SMS Code
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySimCode}
                      className="inline-flex items-center gap-1 text-white hover:text-emerald-400 font-semibold cursor-pointer transition-colors"
                    >
                      {copiedSim ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSim ? 'Copied' : 'Copy Code'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const char = paddedDigits[i] || '•';
                      return (
                        <div
                          key={i}
                          className="h-12 sm:h-14 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center font-mono text-xl sm:text-2xl font-extrabold text-white tabular-nums"
                        >
                          {simLoading ? '·' : char}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-xs text-zinc-300 font-mono leading-relaxed">
                    {activePreset.smsPreview.replace(activePreset.code, simCode)}
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between gap-3 text-xs text-zinc-400">
                  <span>Auto-Refund if no SMS arrives</span>
                  <button
                    type="button"
                    onClick={() => onSelectService(activePreset.serviceId)}
                    className="font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Buy {activePreset.name} Line</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: Social Media Services (SMM Panel) & Digital Vault Shop */}
      <section className="rounded-[32px] glass-card px-5 sm:px-10 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 tracking-wide">
                Social Media Growth &amp; Digital Catalog
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-1.5 [text-wrap:balance]">
                SMM Services &amp; Digital Products in One Panel.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 mt-2 leading-relaxed">
                Scale Telegram channels, Instagram reels, and YouTube views at wholesale per-1K rates, or unlock
                ready-made digital subscriptions and toolkits instantly.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onSelectService('smm')}
                className="min-h-[44px] px-5 py-2.5 rounded-full btn-premium text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Open SMM Panel</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectService('digital')}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-900 dark:text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Digital Shop</span>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SMM_SHOWCASE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const toneClass = ['card-tone-sky', 'card-tone-rose', 'card-tone-violet', 'card-tone-amber'][idx % 4];
              return (
                <motion.button
                  key={item.title}
                  type="button"
                  initial={{ opacity: 0, scale: 0.88, y: 14 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.34, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectService(item.serviceId)}
                  className={`group glass-card ${toneClass} glass-card-interactive cinema-card-shine text-left rounded-[28px] p-5 flex flex-col justify-between cursor-pointer`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="w-11 h-11 rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                        <Icon className="w-6 h-6" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-950 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">{item.subtitle}</div>
                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white mt-1">
                      {item.title}
                    </h3>
                    <div className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mt-2">{item.metrics}</div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-black/10 dark:border-white/10 text-xs text-slate-500 dark:text-zinc-400">
                    {item.spec}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: Reseller VIP & Automated REST API Console */}
      <section className="relative rounded-[32px] bg-black text-white border border-white/15 px-5 sm:px-10 py-10 sm:py-14 overflow-hidden shadow-[0_32px_80px_-24px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.14)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full border border-amber-400/12"
        />
        <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
              <Crown className="w-4 h-4" />
              <span>
                {isResellerActive
                  ? 'Reseller VIP Active · 0% Margin'
                  : `Reseller VIP Pass · ${resellerPriceLabel} / Month`}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] [text-wrap:balance]">
              Wholesale Rates &amp; Live Reseller API.
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl">
              Remove owner margin across Server 1 (TG Accounts), Server 2 (WhatsApp), and Server 3 (All App OTP), unlock
              wholesale SMM &amp; Digital discounts, and automate orders via REST API keys.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-[22px] bg-white/[0.05] border border-white/12 p-3.5">
                <Globe className="w-4 h-4 text-emerald-400 mb-1.5" />
                <div className="font-display text-lg font-bold tabular-nums">0%</div>
                <div className="text-[11px] text-zinc-400">Owner Margin</div>
              </div>
              <div className="rounded-[22px] bg-white/[0.05] border border-white/12 p-3.5">
                <Zap className="w-4 h-4 text-amber-300 mb-1.5" />
                <div className="font-display text-lg font-bold">REST</div>
                <div className="text-[11px] text-zinc-400">Instant API Keys</div>
              </div>
              <div className="rounded-[22px] bg-white/[0.05] border border-white/12 p-3.5">
                <KeyRound className="w-4 h-4 text-white mb-1.5" />
                <div className="font-display text-lg font-bold">24/7</div>
                <div className="text-[11px] text-zinc-400">Bot &amp; Panel Ready</div>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenReseller}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 hover:brightness-105 text-black font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isResellerActive ? 'Open Reseller Portal' : 'Unlock Reseller Pass'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onPrimaryAction}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/16 border border-white/20 text-white font-semibold text-sm cursor-pointer"
              >
                {primaryLabel}
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="rounded-[26px] bg-[#050507] border border-white/15 p-5 font-mono text-xs text-zinc-300 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="inline-flex items-center gap-2 text-amber-300 font-semibold">
                  <Terminal className="w-4 h-4" />
                  <span>Reseller API · Live Endpoint Preview</span>
                </span>
                <span className="text-[11px] text-emerald-400">HTTP 200 OK</span>
              </div>
              <pre className="overflow-x-auto leading-relaxed text-[11.5px] sm:text-xs text-zinc-200">
{`POST /api/reseller/order
Authorization: Bearer ats_live_••••••••••••

{
  "service": "tg_account",
  "country": "IN",
  "filter": { "spam": "free", "origin": "autoreg" }
}

// Instant Fulfillment Response
{
  "ok": true,
  "phone": "+919876543210",
  "twofa": "ats_2fa_verified",
  "margin": "0%"
}`}
              </pre>
            </div>
          </motion.div>
        </div>
      </section>
      {/* SECTION 6: Live Verified Fulfillments & Customer Reviews */}
      <section className="rounded-[32px] glass-card px-5 sm:px-10 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>4.9 / 5 Verified Store Rating · 12,400+ Fulfilled Orders</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-1.5 [text-wrap:balance]">
                Live Customer Reviews &amp; Recent Fulfillments.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 mt-2 leading-relaxed">
                Real feedback from Telegram account buyers, WhatsApp OTP users, SMM agencies, and Reseller API
                partners running on AadityaTg.Store.
              </p>
            </div>

            {/* Interactive Category Filter */}
            <div className="flex flex-wrap gap-2 shrink-0">
              {(
                [
                  { id: 'all', label: 'All Reviews' },
                  { id: 'tg', label: 'TG Accounts' },
                  { id: 'whatsapp', label: 'WhatsApp' },
                  { id: 'appotp', label: 'App OTP' },
                  { id: 'reseller', label: 'Reseller API' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-slate-950 dark:bg-white text-white dark:text-black border-slate-950 dark:border-white'
                      : 'bg-slate-50 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/12 hover:border-slate-400 dark:hover:border-white/30'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Recent Orders / OTP Proof Strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {LIVE_FULFILLMENTS.map((entry, idx) => {
              const EntryIcon = entry.icon;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, scale: 0.88, y: 12 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  className="glass-card glass-card-interactive rounded-[26px] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15 flex items-center justify-center shrink-0">
                      <EntryIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-950 dark:text-white truncate">{entry.service}</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{entry.detail}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-slate-950 dark:text-amber-300 tabular-nums">
                      {entry.amount}
                    </div>
                    <div className="text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {entry.speed}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Customer Review Cards */}
          <div className="grid md:grid-cols-2 gap-5">
            {CUSTOMER_REVIEWS.filter((r) => reviewFilter === 'all' || r.category === reviewFilter).map((rev, idx) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, scale: 0.9, y: 14 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.32, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, scale: 1.015 }}
                className="glass-card glass-card-interactive rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1 text-amber-500" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, starIdx) => (
                        <Star key={starIdx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">{rev.timeAgo}</span>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3.5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-bold text-sm text-slate-950 dark:text-white">{rev.name}</div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {rev.handle} · {rev.serviceTag}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {rev.metricLabel}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
