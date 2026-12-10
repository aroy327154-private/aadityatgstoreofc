import crypto from 'node:crypto';
import net from 'node:net';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
export const MAX_PASSWORD_LENGTH = 128;

export function hashPassword(password: string): string {
  const safePass = String(password || '').slice(0, MAX_PASSWORD_LENGTH);
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(safePass, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (typeof password !== 'string' || password.length === 0 || password.length > MAX_PASSWORD_LENGTH) {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function safeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export interface SessionPayload {
  role: 'user' | 'admin';
  userId?: number;
  adminUsername?: string;
  ver?: number;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface SlidingRateLimiter {
  check: (key: string) => { allowed: true } | { allowed: false; retryAfterSec: number };
  hit: (key: string) => { allowed: true } | { allowed: false; retryAfterSec: number };
  reset: (key: string) => void;
}

export function createRateLimiter(opts: {
  windowMs: number;
  maxHits: number;
  maxBuckets?: number;
}): SlidingRateLimiter {
  const windowMs = Math.max(1000, opts.windowMs);
  const maxHits = Math.max(1, opts.maxHits);
  const maxBuckets = Math.max(100, opts.maxBuckets ?? 5000);
  const buckets = new Map<string, number[]>();

  const prune = (now: number) => {
    if (buckets.size <= maxBuckets) return;
    const cutoff = now - windowMs;
    for (const [k, hits] of buckets.entries()) {
      const recent = hits.filter((ts) => ts > cutoff);
      if (recent.length === 0) buckets.delete(k);
      else buckets.set(k, recent);
      if (buckets.size <= maxBuckets) break;
    }
    if (buckets.size > maxBuckets) {
      const overflow = buckets.size - maxBuckets;
      let removed = 0;
      for (const k of buckets.keys()) {
        buckets.delete(k);
        removed += 1;
        if (removed >= overflow) break;
      }
    }
  };

  const evaluate = (key: string, record: boolean): { allowed: true } | { allowed: false; retryAfterSec: number } => {
    const now = Date.now();
    prune(now);
    const cutoff = now - windowMs;
    const recent = (buckets.get(key) || []).filter((ts) => ts > cutoff);
    if (recent.length >= maxHits) {
      const oldest = recent[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
      buckets.set(key, recent);
      return { allowed: false, retryAfterSec };
    }
    if (record) {
      recent.push(now);
      buckets.set(key, recent);
    }
    return { allowed: true };
  };

  return {
    check: (key) => evaluate(key, false),
    hit: (key) => evaluate(key, true),
    reset: (key) => {
      buckets.delete(key);
    },
  };
}

function isPrivateOrReservedIpv4(v4: string): boolean {
  const parts = v4.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
  if (a >= 224) return true; // Multicast & reserved 224.0.0.0/4+
  return false;
}

export function isPrivateOrLoopbackIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!ip) return true;

  if (net.isIPv4(ip)) {
    return isPrivateOrReservedIpv4(ip);
  }

  // IPv6 unspecified / loopback / link-local / unique-local / multicast
  if (
    ip === '::' ||
    ip === '::1' ||
    ip === '0:0:0:0:0:0:0:0' ||
    ip === '0:0:0:0:0:0:0:1' ||
    ip.startsWith('fe8') ||
    ip.startsWith('fe9') ||
    ip.startsWith('fea') ||
    ip.startsWith('feb') ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('ff')
  ) {
    return true;
  }

  // IPv4-mapped IPv6 in dotted form (e.g. ::ffff:127.0.0.1)
  if (ip.startsWith('::ffff:')) {
    const rest = ip.slice(7);
    if (net.isIPv4(rest)) {
      return isPrivateOrReservedIpv4(rest);
    }
    // IPv4-mapped IPv6 in Node URL canonical hex form (e.g. ::ffff:7f00:1 -> 127.0.0.1)
    const hexMatch = rest.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16);
      const lo = parseInt(hexMatch[2], 16);
      const v4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      return isPrivateOrReservedIpv4(v4);
    }
    return true;
  }

  // Also block 64:ff9b:: (NAT64) and 100:: (discard)
  if (ip.startsWith('64:ff9b:') || ip.startsWith('100::')) {
    return true;
  }

  return false;
}

export function validateExternalApiUrl(rawUrl: string): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return { ok: false, error: 'API URL is required' };
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid URL format' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'API URL must use http:// or https://' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'Embedded credentials in URLs are not allowed' };
  }

  // Strip IPv6 square brackets so net.isIP detects [::1] and [::ffff:7f00:1] accurately!
  const rawHost = parsed.hostname.toLowerCase();
  const host = rawHost.replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal' ||
    host === 'metadata' ||
    host === '0' ||
    /^\d+$/.test(host) || // Decimal-encoded IPv4 (e.g. http://2130706433)
    /^0x[0-9a-f]+$/i.test(host) // Hex-encoded IPv4 (e.g. http://0x7f000001)
  ) {
    return { ok: false, error: 'Private or local hostnames are not allowed' };
  }
  if (net.isIP(host) && isPrivateOrLoopbackIp(host)) {
    return { ok: false, error: 'Private or loopback IP addresses are not allowed' };
  }
  return { ok: true, url: parsed };
}

export function maskSecret(v: string): string {
  const s = v || '';
  if (s.length > 8) return `${s.slice(0, 4)}••••${s.slice(-4)}`;
  return s ? '••••' : 'Not set';
}

export function nowTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}
