export function safeExternalHref(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '#';
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

export function isSafeExternalHref(raw?: string | null): boolean {
  return safeExternalHref(raw) !== '#';
}

export function buildSafeUpiPayHref(
  upiId?: string | null,
  payeeName?: string | null,
  amountInr?: number | null,
): string | null {
  const cleanId = String(upiId || '').trim();
  if (!/^[a-zA-Z0-9._-]{2,80}@[a-zA-Z0-9.-]{2,40}$/.test(cleanId)) {
    return null;
  }
  const cleanName = String(payeeName || 'AadityaTg.Store')
    .replace(/[\r\n<>]/g, '')
    .trim()
    .slice(0, 60) || 'AadityaTg.Store';
  const num = Number(amountInr);
  const params = new URLSearchParams({
    pa: cleanId,
    pn: cleanName,
    cu: 'INR',
  });
  if (Number.isFinite(num) && num > 0) {
    params.set('am', num.toFixed(2));
  }
  return `upi://pay?${params.toString()}`;
}

