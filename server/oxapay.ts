import crypto from 'node:crypto';
import { validateExternalApiUrl } from './security.ts';

const OXAPAY_API_BASE = 'https://api.oxapay.com/v1';

export interface OxaPayInvoiceRequest {
  merchantApiKey: string;
  amountUsd: number;
  currency?: string;
  lifetime?: number;
  feePaidByPayer?: boolean;
  underPaidCoverage?: number;
  callbackUrl?: string;
  returnUrl?: string;
  email?: string;
  orderId: string;
  description?: string;
  sandbox?: boolean;
}

export interface OxaPayInvoiceResult {
  ok: true;
  trackId: string;
  paymentUrl: string;
  expiredAt?: number;
}

export interface OxaPayPaymentStatusResult {
  ok: true;
  trackId: string;
  status: string;
  isPaid: boolean;
  isTerminalFailed: boolean;
  amount: number;
  currency: string;
  payAmount?: number;
  payCurrency?: string;
  txHash?: string;
  orderId?: string;
}

export type OxaPayErrorResult = { ok: false; error: string; statusCode?: number };

export function resolveOxaPayMerchantKey(savedKey?: string): string {
  const fromDb = String(savedKey || '').trim();
  if (fromDb) return fromDb;
  return String(process.env.OXAPAY_MERCHANT_API_KEY || '').trim();
}

export function verifyOxaPayWebhookHmac(
  rawBody: Buffer | string,
  hmacHeader: string | undefined,
  merchantApiKey: string,
): boolean {
  const key = merchantApiKey.trim();
  const incoming = String(hmacHeader || '').trim().toLowerCase();
  if (!key || !incoming || !/^[a-f0-9]{128}$/.test(incoming)) {
    return false;
  }
  const computed = crypto.createHmac('sha512', key).update(rawBody).digest('hex').toLowerCase();
  const expectedBuf = Buffer.from(computed, 'hex');
  const incomingBuf = Buffer.from(incoming, 'hex');
  if (expectedBuf.length !== incomingBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, incomingBuf);
}

function isOxaPayPaidStatus(status: string): boolean {
  const s = status.trim().toLowerCase();
  return s === 'paid' || s === 'manual_accept';
}

function isOxaPayFailedStatus(status: string): boolean {
  const s = status.trim().toLowerCase();
  return s === 'expired' || s === 'failed' || s === 'canceled' || s === 'cancelled';
}

function extractOxaPayError(payload: Record<string, unknown>, fallback: string): string {
  const errObj = payload.error;
  if (errObj && typeof errObj === 'object') {
    const msg = (errObj as Record<string, unknown>).message;
    if (typeof msg === 'string' && msg.trim()) return msg.trim();
  }
  if (typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message.trim();
  }
  return fallback;
}

export async function createOxaPayInvoice(
  opts: OxaPayInvoiceRequest,
): Promise<OxaPayInvoiceResult | OxaPayErrorResult> {
  const key = opts.merchantApiKey.trim();
  if (!key) {
    return {
      ok: false,
      error: 'OxaPay Merchant API Key is not configured. Add it in Admin → Payments → Crypto.',
    };
  }

  const amountUsd = Number(opts.amountUsd.toFixed(2));
  if (!Number.isFinite(amountUsd) || amountUsd < 0.1) {
    return { ok: false, error: 'Minimum Crypto invoice amount is $0.10 USD.' };
  }

  const lifetime = Math.min(2880, Math.max(15, Math.round(Number(opts.lifetime) || 60)));
  const underPaidCoverage = Math.min(60, Math.max(0, Number(opts.underPaidCoverage ?? 2.5) || 0));

  const payload: Record<string, unknown> = {
    amount: amountUsd,
    currency: (opts.currency || 'USD').toUpperCase(),
    lifetime,
    fee_paid_by_payer: opts.feePaidByPayer ? 1 : 0,
    under_paid_coverage: underPaidCoverage,
    order_id: opts.orderId,
    description: opts.description || 'AadityaTg.Store Wallet Deposit',
    sandbox: Boolean(opts.sandbox),
  };

  if (opts.email && opts.email.includes('@')) {
    payload.email = opts.email.trim().toLowerCase();
  }
  if (opts.callbackUrl && /^https:\/\//i.test(opts.callbackUrl)) {
    const check = validateExternalApiUrl(opts.callbackUrl);
    if (check.ok) payload.callback_url = check.url.toString();
  }
  if (opts.returnUrl && /^https:\/\//i.test(opts.returnUrl)) {
    const check = validateExternalApiUrl(opts.returnUrl);
    if (check.ok) payload.return_url = check.url.toString();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(`${OXAPAY_API_BASE}/payment/invoice`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        merchant_api_key: key,
      },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const data =
      json.data && typeof json.data === 'object' ? (json.data as Record<string, unknown>) : json;

    const trackId = String(data.track_id || json.track_id || '').trim();
    const paymentUrl = String(data.payment_url || json.payment_url || '').trim();
    const expiredAt = Number(data.expired_at || json.expired_at || 0) || undefined;

    if (!res.ok || !trackId || !paymentUrl) {
      return {
        ok: false,
        statusCode: res.status,
        error: extractOxaPayError(
          json,
          `OxaPay could not create invoice (HTTP ${res.status}). Check your Merchant API Key.`,
        ),
      };
    }

    const urlCheck = validateExternalApiUrl(paymentUrl);
    if (!urlCheck.ok || urlCheck.url.protocol !== 'https:') {
      return { ok: false, error: 'OxaPay returned an invalid payment URL.' };
    }

    return {
      ok: true,
      trackId,
      paymentUrl: urlCheck.url.toString(),
      expiredAt,
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, error: 'OxaPay API timed out. Please try again.' };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to reach OxaPay API.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function getOxaPayPaymentInfo(
  merchantApiKey: string,
  trackId: string,
): Promise<OxaPayPaymentStatusResult | OxaPayErrorResult> {
  const key = merchantApiKey.trim();
  const cleanTrack = String(trackId || '').trim();
  if (!key) {
    return { ok: false, error: 'OxaPay Merchant API Key is not configured.' };
  }
  if (!cleanTrack || !/^[a-zA-Z0-9_-]{3,80}$/.test(cleanTrack)) {
    return { ok: false, error: 'Invalid OxaPay track ID.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(`${OXAPAY_API_BASE}/payment/${encodeURIComponent(cleanTrack)}`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        merchant_api_key: key,
      },
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const data =
      json.data && typeof json.data === 'object' ? (json.data as Record<string, unknown>) : json;

    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: extractOxaPayError(json, `OxaPay status check failed (HTTP ${res.status}).`),
      };
    }

    const rawStatus = String(data.status || '').trim();
    if (!rawStatus) {
      return { ok: false, error: 'OxaPay did not return a payment status.' };
    }

    const txs = Array.isArray(data.txs) ? (data.txs as Record<string, unknown>[]) : [];
    const firstTx = txs[0];
    const txHash =
      String(data.tx_hash || data.txID || firstTx?.tx_hash || firstTx?.txID || '').trim() || undefined;
    const payCurrency =
      String(data.pay_currency || firstTx?.currency || '').trim() || undefined;
    const payAmount = Number(data.pay_amount ?? firstTx?.received_amount ?? 0) || undefined;

    return {
      ok: true,
      trackId: String(data.track_id || cleanTrack),
      status: rawStatus.toLowerCase(),
      isPaid: isOxaPayPaidStatus(rawStatus),
      isTerminalFailed: isOxaPayFailedStatus(rawStatus),
      amount: Number(data.amount || 0),
      currency: String(data.currency || 'USD').toUpperCase(),
      payAmount,
      payCurrency,
      txHash,
      orderId: typeof data.order_id === 'string' ? data.order_id : undefined,
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, error: 'OxaPay status check timed out.' };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to verify OxaPay payment status.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function testOxaPayMerchantKey(
  merchantApiKey: string,
): Promise<{ ok: true; detail: string } | OxaPayErrorResult> {
  const key = merchantApiKey.trim();
  if (!key) {
    return { ok: false, error: 'Enter your OxaPay Merchant API Key first.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(`${OXAPAY_API_BASE}/payment?size=1`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        merchant_api_key: key,
      },
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: extractOxaPayError(
          json,
          res.status === 401 || res.status === 403
            ? 'Invalid OxaPay Merchant API Key. Copy the Merchant API key from your OxaPay dashboard.'
            : `OxaPay API returned HTTP ${res.status}.`,
        ),
      };
    }
    return {
      ok: true,
      detail: 'Connected to OxaPay API v1 successfully! Your Crypto payment gateway is ready.',
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, error: 'OxaPay connection timed out.' };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to reach OxaPay API.',
    };
  } finally {
    clearTimeout(timer);
  }
}
