import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import type { ServerEmailOtpSettings, ServerImapSettings } from './store.ts';
import { validateExternalApiUrl } from './security.ts';

export type EmailOtpPurpose = 'register' | 'reset' | 'verify-email';

interface OtpChallengeRecord {
  digestHex: string;
  saltHex: string;
  expiresAt: number;
  createdAt: number;
  attempts: number;
}

interface RateBucket {
  timestamps: number[];
}

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_VERIFY_ATTEMPTS = 6;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_SENDS_PER_EMAIL_WINDOW = 10;
const MAX_SENDS_PER_IP_WINDOW = 60;
const MAX_STORED_CHALLENGES = 2000;

const OTP_HMAC_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const otpChallenges = new Map<string, OtpChallengeRecord>();
const emailSendBuckets = new Map<string, RateBucket>();
const ipSendBuckets = new Map<string, RateBucket>();

function normalizeEmail(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function isValidEmailAddress(email: string): boolean {
  const clean = normalizeEmail(email);
  if (!clean || clean.length > 160) return false;
  return /^[^\s@<>()[\]\\,;:\s"]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(clean);
}

function challengeKey(purpose: EmailOtpPurpose, email: string): string {
  return `${purpose}:${normalizeEmail(email)}`;
}

function computeOtpDigest(
  purpose: EmailOtpPurpose,
  email: string,
  otp: string,
  saltHex: string,
): string {
  return crypto
    .createHmac('sha256', OTP_HMAC_SECRET)
    .update(`${purpose}:${normalizeEmail(email)}:${saltHex}:${otp.trim()}`)
    .digest('hex');
}

function pruneExpiredChallenges(now = Date.now()): void {
  for (const [k, rec] of otpChallenges.entries()) {
    if (rec.expiresAt <= now) {
      otpChallenges.delete(k);
    }
  }
  if (otpChallenges.size > MAX_STORED_CHALLENGES) {
    const overflow = otpChallenges.size - MAX_STORED_CHALLENGES;
    let removed = 0;
    for (const key of otpChallenges.keys()) {
      otpChallenges.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

function checkRateLimit(bucketMap: Map<string, RateBucket>, key: string, maxCount: number, now: number): number | null {
  const existing = bucketMap.get(key);
  const recent = (existing?.timestamps || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= maxCount) {
    const oldest = recent[0] || now;
    const retrySec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    bucketMap.set(key, { timestamps: recent });
    return retrySec;
  }
  return null;
}

function recordRateEvent(bucketMap: Map<string, RateBucket>, key: string, now: number): void {
  const existing = bucketMap.get(key);
  const recent = (existing?.timestamps || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  recent.push(now);
  bucketMap.set(key, { timestamps: recent });
}

export type EmailOtpDeliveryMethod = 'webhook' | 'brevo' | 'resend' | 'smtp' | 'none';

export interface EffectiveEmailOtpRuntime {
  enabled: boolean;
  configured: boolean;
  requireOnRegister: boolean;
  allowForgotPassword: boolean;
  useImapCredentials: boolean;
  host: string;
  port: number;
  senderName: string;
  smtpEmail: string;
  smtpAppPassword: string;
  webhookUrl: string;
  webhookSecret: string;
  brevoApiKey: string;
  resendApiKey: string;
  deliveryMethod: EmailOtpDeliveryMethod;
  credentialSource: 'dedicated' | 'imap' | 'env' | 'webhook' | 'brevo' | 'resend' | 'none';
}

export function resolveEffectiveEmailOtpConfig(
  cfg: ServerEmailOtpSettings,
  imapCfg?: ServerImapSettings,
): EffectiveEmailOtpRuntime {
  const host = (cfg.smtpHost || 'smtp.gmail.com').trim().toLowerCase() || 'smtp.gmail.com';
  const port = Number(cfg.smtpPort) === 587 ? 587 : 465;
  const senderName = (cfg.senderName || 'AadityaTg.Store').trim().slice(0, 60) || 'AadityaTg.Store';
  const useImapCredentials = Boolean(cfg.useImapCredentials);

  const sanitizeAppPass = (raw: unknown) => String(raw || '').replace(/[\s-]+/g, '').trim();

  const dedicatedEmail = normalizeEmail(cfg.smtpEmail || '');
  const dedicatedPass = sanitizeAppPass(cfg.smtpAppPassword);

  const imapEmail = normalizeEmail(imapCfg?.email || '');
  const imapPass = sanitizeAppPass(imapCfg?.appPassword);

  const envEmail = normalizeEmail(process.env.GMAIL_OTP_USER || process.env.SMTP_USER || '');
  const envPass = sanitizeAppPass(
    process.env.GMAIL_OTP_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '',
  );

  const webhookUrl = String(cfg.webhookUrl || process.env.GMAIL_OTP_WEBHOOK_URL || '').trim();
  const webhookSecret = String(cfg.webhookSecret || process.env.GMAIL_OTP_WEBHOOK_SECRET || '').trim();
  const brevoApiKey = String(cfg.brevoApiKey || process.env.BREVO_API_KEY || '').trim();
  const resendApiKey = String(cfg.resendApiKey || process.env.RESEND_API_KEY || '').trim();

  const envProvidedAny = Boolean(
    (envEmail && envPass) ||
      process.env.GMAIL_OTP_WEBHOOK_URL ||
      process.env.BREVO_API_KEY ||
      process.env.RESEND_API_KEY,
  );

  let smtpEmail = '';
  let smtpAppPassword = '';
  let smtpSource: 'dedicated' | 'imap' | 'env' | 'none' = 'none';

  if (useImapCredentials) {
    if (imapEmail && imapPass) {
      smtpEmail = imapEmail;
      smtpAppPassword = imapPass;
      smtpSource = 'imap';
    } else if (dedicatedEmail && dedicatedPass) {
      smtpEmail = dedicatedEmail;
      smtpAppPassword = dedicatedPass;
      smtpSource = 'dedicated';
    } else if (envEmail && envPass) {
      smtpEmail = envEmail;
      smtpAppPassword = envPass;
      smtpSource = 'env';
    }
  } else {
    if (dedicatedEmail && dedicatedPass) {
      smtpEmail = dedicatedEmail;
      smtpAppPassword = dedicatedPass;
      smtpSource = 'dedicated';
    } else if (imapEmail && imapPass) {
      smtpEmail = imapEmail;
      smtpAppPassword = imapPass;
      smtpSource = 'imap';
    } else if (envEmail && envPass) {
      smtpEmail = envEmail;
      smtpAppPassword = envPass;
      smtpSource = 'env';
    }
  }

  if (!smtpEmail && (dedicatedEmail || imapEmail || envEmail)) {
    smtpEmail = dedicatedEmail || imapEmail || envEmail;
    smtpAppPassword = dedicatedPass || imapPass || envPass;
  }

  const hasValidWebhook = Boolean(webhookUrl && /^https:\/\//i.test(webhookUrl));
  const hasValidBrevo = Boolean(brevoApiKey.length >= 16 && isValidEmailAddress(smtpEmail));
  const hasValidResend = Boolean(resendApiKey.length >= 10);
  const hasValidSmtp = Boolean(isValidEmailAddress(smtpEmail) && smtpAppPassword.length >= 8);

  let deliveryMethod: EmailOtpDeliveryMethod = 'none';
  let credentialSource: EffectiveEmailOtpRuntime['credentialSource'] = 'none';

  if (hasValidWebhook) {
    deliveryMethod = 'webhook';
    credentialSource = cfg.webhookUrl ? 'webhook' : 'env';
  } else if (hasValidBrevo) {
    deliveryMethod = 'brevo';
    credentialSource = cfg.brevoApiKey ? 'brevo' : 'env';
  } else if (hasValidResend) {
    deliveryMethod = 'resend';
    credentialSource = cfg.resendApiKey ? 'resend' : 'env';
  } else if (hasValidSmtp) {
    deliveryMethod = 'smtp';
    credentialSource = smtpSource;
  }

  const configured = deliveryMethod !== 'none';
  const autoEnabledFromEnv = Boolean(envProvidedAny && !cfg.explicitlyDisabled);
  const enabled = Boolean((cfg.enabled || autoEnabledFromEnv) && configured);

  return {
    enabled,
    configured,
    requireOnRegister: cfg.requireOnRegister !== false,
    allowForgotPassword: cfg.allowForgotPassword !== false,
    useImapCredentials,
    host,
    port,
    senderName,
    smtpEmail,
    smtpAppPassword,
    webhookUrl: hasValidWebhook ? webhookUrl : '',
    webhookSecret,
    brevoApiKey,
    resendApiKey,
    deliveryMethod,
    credentialSource,
  };
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function mapSmtpError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err || 'SMTP error');
  if (/Invalid login|535|Username and Password not accepted|BadCredentials/i.test(msg)) {
    return 'Gmail SMTP rejected the login. Make sure 2-Step Verification is ON and you pasted a 16-digit Google App Password (no normal Gmail password).';
  }
  if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH|Connection timeout|Greeting never received|socket close/i.test(msg)) {
    return `Gmail SMTP port (465/587) was blocked or timed out (${msg}). On Railway Trial/Hobby, outbound SMTP ports are blocked — paste a free Google Apps Script HTTPS Gmail Relay URL (or Brevo/Resend HTTPS API Key) in Admin → Settings → Gmail OTP so OTPs send over HTTPS port 443.`;
  }
  return msg;
}

function buildOtpMailContent(opts: {
  senderName: string;
  purpose: EmailOtpPurpose | 'test';
  otp: string;
  recipientEmail: string;
}): { subject: string; text: string; html: string } {
  const safeSender = escapeHtml(opts.senderName);
  const safeEmail = escapeHtml(opts.recipientEmail);

  const heading =
    opts.purpose === 'register'
      ? 'Verify your Gmail to create your account'
      : opts.purpose === 'reset'
        ? 'Reset your AadityaTg.Store password'
        : opts.purpose === 'verify-email'
          ? 'Verify your Gmail address'
          : 'Gmail OTP Test Verification';

  const subtitle =
    opts.purpose === 'register'
      ? 'Use the 6-digit verification code below to finish creating your store account.'
      : opts.purpose === 'reset'
        ? 'Enter the 6-digit verification code below to reset your account password.'
        : opts.purpose === 'verify-email'
          ? 'Enter the 6-digit verification code below to mark your Gmail as verified.'
          : 'Your Gmail OTP delivery is working cleanly! Here is a sample 6-digit verification code:';

  const subject =
    opts.purpose === 'register'
      ? `${opts.otp} is your ${opts.senderName} verification code`
      : opts.purpose === 'reset'
        ? `${opts.otp} is your ${opts.senderName} password reset code`
        : opts.purpose === 'verify-email'
          ? `${opts.otp} — Confirm your Gmail on ${opts.senderName}`
          : `${opts.senderName} Gmail OTP Test (${opts.otp})`;

  const text = [
    `${opts.senderName}`,
    '',
    heading,
    subtitle,
    '',
    `Verification Code: ${opts.otp}`,
    'Expires in: 10 minutes',
    '',
    `Requested for: ${opts.recipientEmail}`,
    'Never share this code with anyone. Store staff will never ask for your OTP.',
  ].join('\n');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#07080a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#07080a;padding:28px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#101216;border:1px solid #242830;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="padding:24px 26px 14px;border-bottom:1px solid #1d2129;">
                <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#10b981;font-weight:700;">${safeSender}</div>
                <h1 style="margin:8px 0 4px;font-size:20px;line-height:1.3;color:#ffffff;font-weight:700;">${escapeHtml(heading)}</h1>
                <p style="margin:0;font-size:13px;line-height:1.5;color:#9ca3af;">${escapeHtml(subtitle)}</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:26px;">
                <div style="display:inline-block;padding:16px 28px;border-radius:14px;background:#090b0f;border:1px solid #2d3340;font-family:'Courier New',monospace;font-size:34px;font-weight:800;letter-spacing:0.28em;color:#ffffff;">
                  ${escapeHtml(opts.otp)}
                </div>
                <p style="margin:14px 0 0;font-size:12px;color:#9ca3af;">
                  This code expires in <strong style="color:#e5e7eb;">10 minutes</strong>.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 26px 22px;background:#0c0e12;border-top:1px solid #1d2129;font-size:11px;line-height:1.5;color:#6b7280;">
                Requested for <span style="color:#9ca3af;">${safeEmail}</span>.<br/>
                If you did not request this verification code, you can safely ignore this email. Never share your OTP with anyone.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

async function sendViaHttpsWebhook(
  runtime: EffectiveEmailOtpRuntime,
  toEmail: string,
  subject: string,
  text: string,
  html: string,
): Promise<void> {
  const check = validateExternalApiUrl(runtime.webhookUrl);
  if (!check.ok || check.url.protocol !== 'https:') {
    throw new Error('HTTPS Gmail Relay URL must be a valid https:// address.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(check.url.toString(), {
      method: 'POST',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: normalizeEmail(toEmail),
        subject,
        text,
        html,
        senderName: runtime.senderName,
        ...(runtime.webhookSecret ? { secret: runtime.webhookSecret } : {}),
      }),
    });
    const rawBody = await res.text().catch(() => '');
    if (!res.ok) {
      throw new Error(`HTTPS Gmail Relay returned HTTP ${res.status}: ${rawBody.slice(0, 180) || res.statusText}`);
    }
    const trimmed = rawBody.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { ok?: boolean; error?: string };
        if (parsed.ok === false) {
          throw new Error(parsed.error || 'HTTPS Gmail Relay rejected the request.');
        }
      } catch (parseErr) {
        if (parseErr instanceof Error && !/JSON/i.test(parseErr.message)) {
          throw parseErr;
        }
      }
    } else if (/<!doctype html|<html/i.test(trimmed) && /ServiceLogin|accounts\.google\.com|Page Not Found/i.test(trimmed)) {
      throw new Error(
        'Google Apps Script Web App requires "Who has access: Anyone" when deploying. Re-deploy as Web App with access set to Anyone.',
      );
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('HTTPS Gmail Relay timed out after 15s. Check your Apps Script deployment URL.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaBrevoApi(
  runtime: EffectiveEmailOtpRuntime,
  toEmail: string,
  subject: string,
  text: string,
  html: string,
): Promise<void> {
  if (!isValidEmailAddress(runtime.smtpEmail)) {
    throw new Error('Set your verified Brevo Sender Email in the Sender Gmail Address field.');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'api-key': runtime.brevoApiKey,
      },
      body: JSON.stringify({
        sender: { name: runtime.senderName, email: runtime.smtpEmail },
        to: [{ email: normalizeEmail(toEmail) }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Brevo API error (${res.status}): ${errText.slice(0, 180) || res.statusText}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaResendApi(
  runtime: EffectiveEmailOtpRuntime,
  toEmail: string,
  subject: string,
  text: string,
  html: string,
): Promise<void> {
  const fromAddr = isValidEmailAddress(runtime.smtpEmail) ? runtime.smtpEmail : 'onboarding@resend.dev';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${runtime.resendApiKey}`,
      },
      body: JSON.stringify({
        from: `${runtime.senderName.replace(/[<>"]/g, '')} <${fromAddr}>`,
        to: [normalizeEmail(toEmail)],
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Resend API error (${res.status}): ${errText.slice(0, 180) || res.statusText}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaGmailSmtp(
  runtime: EffectiveEmailOtpRuntime,
  toEmail: string,
  subject: string,
  text: string,
  html: string,
): Promise<void> {
  if (!isValidEmailAddress(runtime.smtpEmail) || runtime.smtpAppPassword.length < 8) {
    throw new Error('Gmail SMTP is not configured. Save a valid Gmail and 16-char Google App Password first.');
  }

  const hostCheck = validateExternalApiUrl(`https://${runtime.host}`);
  if (!hostCheck.ok) {
    throw new Error(`Invalid SMTP host: ${hostCheck.error}`);
  }

  const primaryPort = runtime.port === 587 ? 587 : 465;
  const secondaryPort = primaryPort === 587 ? 465 : 587;
  const attempts: Array<{ port: number; family?: 4 }> = [
    { port: primaryPort, family: 4 },
    { port: secondaryPort, family: 4 },
    { port: primaryPort },
  ];
  let lastError: unknown = null;

  for (let i = 0; i < attempts.length; i += 1) {
    const { port: attemptPort, family } = attempts[i];
    const isImplicitTls = attemptPort === 465;
    const transporter = nodemailer.createTransport({
      host: runtime.host,
      port: attemptPort,
      secure: isImplicitTls,
      requireTLS: !isImplicitTls,
      ...(family ? { family } : {}),
      auth: {
        user: runtime.smtpEmail,
        pass: runtime.smtpAppPassword,
      },
      tls: {
        rejectUnauthorized: true,
        minVersion: 'TLSv1.2',
        servername: runtime.host,
      },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 12_000,
    } as Parameters<typeof nodemailer.createTransport>[0]);

    try {
      await transporter.sendMail({
        from: `"${runtime.senderName.replace(/"/g, '')}" <${runtime.smtpEmail}>`,
        replyTo: runtime.smtpEmail,
        to: normalizeEmail(toEmail),
        subject,
        text,
        html,
        headers: {
          'X-Priority': '1',
          'X-Mailer': 'AadityaTg-OTP',
        },
      });
      return;
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err || '');
      const isAuthFailure = /Invalid login|535|Username and Password not accepted|BadCredentials/i.test(errMsg);
      if (isAuthFailure || i === attempts.length - 1) {
        throw new Error(mapSmtpError(err));
      }
    } finally {
      transporter.close();
    }
  }

  throw new Error(mapSmtpError(lastError));
}

async function deliverOtpEmail(
  runtime: EffectiveEmailOtpRuntime,
  toEmail: string,
  subject: string,
  text: string,
  html: string,
): Promise<string> {
  if (!runtime.configured) {
    throw new Error(
      'Gmail OTP delivery is not configured yet. Set a Gmail + App Password or HTTPS Gmail Relay URL in Admin → Settings.',
    );
  }

  const hasSmtp = Boolean(isValidEmailAddress(runtime.smtpEmail) && runtime.smtpAppPassword.length >= 8);

  if (runtime.webhookUrl) {
    try {
      await sendViaHttpsWebhook(runtime, toEmail, subject, text, html);
      return 'HTTPS Gmail Relay';
    } catch (err) {
      if (!hasSmtp) throw err;
    }
  }

  if (runtime.brevoApiKey && isValidEmailAddress(runtime.smtpEmail)) {
    try {
      await sendViaBrevoApi(runtime, toEmail, subject, text, html);
      return 'Brevo HTTPS API';
    } catch (err) {
      if (!hasSmtp) throw err;
    }
  }

  if (runtime.resendApiKey) {
    try {
      await sendViaResendApi(runtime, toEmail, subject, text, html);
      return 'Resend HTTPS API';
    } catch (err) {
      if (!hasSmtp) throw err;
    }
  }

  await sendViaGmailSmtp(runtime, toEmail, subject, text, html);
  return `Gmail SMTP (${runtime.smtpEmail})`;
}

export async function issueAndSendEmailOtp(opts: {
  runtime: EffectiveEmailOtpRuntime;
  email: string;
  purpose: EmailOtpPurpose;
  clientIp: string;
}): Promise<{ ok: true; expiresInSec: number; resendAfterSec: number } | { ok: false; status: number; error: string; retryAfterSec?: number }> {
  const cleanEmail = normalizeEmail(opts.email);
  if (!isValidEmailAddress(cleanEmail)) {
    return { ok: false, status: 400, error: 'Please enter a valid Gmail / email address.' };
  }
  if (!opts.runtime.configured) {
    return { ok: false, status: 503, error: 'Gmail OTP delivery is not configured on this server yet.' };
  }

  const now = Date.now();
  pruneExpiredChallenges(now);

  const key = challengeKey(opts.purpose, cleanEmail);
  const existing = otpChallenges.get(key);
  if (existing && now - existing.createdAt < RESEND_COOLDOWN_MS) {
    const waitSec = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - (now - existing.createdAt)) / 1000));
    return {
      ok: false,
      status: 429,
      error: `Please wait ${waitSec}s before requesting another OTP.`,
      retryAfterSec: waitSec,
    };
  }

  const emailLimit = checkRateLimit(emailSendBuckets, cleanEmail, MAX_SENDS_PER_EMAIL_WINDOW, now);
  if (emailLimit !== null) {
    return {
      ok: false,
      status: 429,
      error: `Too many OTP requests for this email. Try again in ${Math.ceil(emailLimit / 60)} min.`,
      retryAfterSec: emailLimit,
    };
  }

  const ipKey = String(opts.clientIp || 'unknown');
  const ipLimit = checkRateLimit(ipSendBuckets, ipKey, MAX_SENDS_PER_IP_WINDOW, now);
  if (ipLimit !== null) {
    return {
      ok: false,
      status: 429,
      error: 'Too many OTP requests from this network. Please wait a few minutes.',
      retryAfterSec: ipLimit,
    };
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const saltHex = crypto.randomBytes(16).toString('hex');
  const digestHex = computeOtpDigest(opts.purpose, cleanEmail, otp, saltHex);

  const mail = buildOtpMailContent({
    senderName: opts.runtime.senderName,
    purpose: opts.purpose,
    otp,
    recipientEmail: cleanEmail,
  });

  try {
    await deliverOtpEmail(opts.runtime, cleanEmail, mail.subject, mail.text, mail.html);
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: err instanceof Error ? err.message : 'Failed to send verification email via Gmail.',
    };
  }

  otpChallenges.set(key, {
    digestHex,
    saltHex,
    createdAt: now,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
  });
  recordRateEvent(emailSendBuckets, cleanEmail, now);
  recordRateEvent(ipSendBuckets, ipKey, now);

  return {
    ok: true,
    expiresInSec: Math.round(OTP_TTL_MS / 1000),
    resendAfterSec: Math.round(RESEND_COOLDOWN_MS / 1000),
  };
}

export function verifyEmailOtpChallenge(opts: {
  email: string;
  purpose: EmailOtpPurpose;
  otp: string;
  consume?: boolean;
}): { ok: true } | { ok: false; error: string } {
  const cleanEmail = normalizeEmail(opts.email);
  const cleanOtp = String(opts.otp || '').replace(/\D+/g, '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, error: 'Please enter the 6-digit Gmail OTP code.' };
  }

  const now = Date.now();
  pruneExpiredChallenges(now);

  const key = challengeKey(opts.purpose, cleanEmail);
  const record = otpChallenges.get(key);
  if (!record) {
    return { ok: false, error: 'No active OTP found for this email. Click "Send OTP" first.' };
  }
  if (record.expiresAt <= now) {
    otpChallenges.delete(key);
    return { ok: false, error: 'This OTP has expired. Please request a new one.' };
  }

  const expectedBuf = Buffer.from(record.digestHex, 'hex');
  const candidateBuf = Buffer.from(computeOtpDigest(opts.purpose, cleanEmail, cleanOtp, record.saltHex), 'hex');
  const matched =
    expectedBuf.length === candidateBuf.length && crypto.timingSafeEqual(expectedBuf, candidateBuf);

  if (!matched) {
    record.attempts += 1;
    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      otpChallenges.delete(key);
      return { ok: false, error: 'Too many wrong OTP attempts. Please request a new OTP.' };
    }
    const left = MAX_VERIFY_ATTEMPTS - record.attempts;
    return { ok: false, error: `Invalid OTP code (${left} attempt${left === 1 ? '' : 's'} left).` };
  }

  if (opts.consume !== false) {
    otpChallenges.delete(key);
  }
  return { ok: true };
}

export async function sendTestGmailOtpEmail(
  runtime: EffectiveEmailOtpRuntime,
  targetEmail: string,
): Promise<{ ok: true; detail: string } | { ok: false; error: string }> {
  const to = normalizeEmail(targetEmail || runtime.smtpEmail);
  if (!isValidEmailAddress(to)) {
    return { ok: false, error: 'Enter a valid recipient Gmail address to test.' };
  }

  const testOtp = String(crypto.randomInt(100000, 1000000));
  const mail = buildOtpMailContent({
    senderName: runtime.senderName,
    purpose: 'test',
    otp: testOtp,
    recipientEmail: to,
  });

  try {
    const via = await deliverOtpEmail(runtime, to, mail.subject, mail.text, mail.html);
    return { ok: true, detail: `Test OTP email sent to ${to} via ${via}!` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Email OTP test failed',
    };
  }
}
