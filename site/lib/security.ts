import { createHash, timingSafeEqual } from 'node:crypto';

export const FIELD_LIMITS = {
  email: 254,
  name: 120,
  message: 4000,
  token: 256,
  honeypot: 200,
  turnstile: 2048,
  tier: 32,
} as const;

export const RATE_LIMIT_DEFAULTS = {
  limit: 8,
  windowMs: 10 * 60 * 1000,
} as const;

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

type RateBucket = number[];

const rateBuckets = new Map<string, RateBucket>();

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidEmail(value: string): boolean {
  if (typeof value !== 'string') return false;
  const email = value.trim();
  if (!email || email.length > FIELD_LIMITS.email) return false;
  if (email.includes('..')) return false;
  const [local, domain] = email.split('@');
  if (!local || !domain) return false;
  if (local.startsWith('.') || local.endsWith('.')) return false;
  if (domain.startsWith('.') || domain.endsWith('.') || domain.startsWith('-')) return false;
  return EMAIL_PATTERN.test(email);
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim();
  if (!isValidEmail(email)) return null;
  return email;
}

export function readRequiredString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

export function readOptionalString(value: unknown, max: number): string | null {
  if (value == null || value === '') return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > max) return null;
  return trimmed;
}

export function isWithinLength(value: string, max: number, min = 0): boolean {
  return value.length >= min && value.length <= max;
}

export function timingSafeTokenEqual(provided: string, expected: string): boolean {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  if (!provided || !expected) return false;
  const a = createHash('sha256').update(provided, 'utf8').digest();
  const b = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(a, b);
}

export function bearerTokenFromHeader(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (!match) return null;
  const token = match[1];
  if (!token || token.length > FIELD_LIMITS.token) return null;
  return token;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first.slice(0, 128);
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 128);
  return 'unknown';
}

export function isHoneypotTriggered(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number' || typeof value === 'boolean') return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value as object).length > 0;
  return true;
}

export type RateLimitResult =
  | { ok: true; remaining: number }
  | { ok: false; retryAfterSec: number };

export function checkRateLimit(
  key: string,
  limit: number = RATE_LIMIT_DEFAULTS.limit,
  windowMs: number = RATE_LIMIT_DEFAULTS.windowMs,
  now: number = Date.now()
): RateLimitResult {
  const cutoff = now - windowMs;
  const prior = rateBuckets.get(key) || [];
  const recent = prior.filter((ts) => ts > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, recent);
    return { ok: false, retryAfterSec };
  }

  recent.push(now);
  rateBuckets.set(key, recent);
  return { ok: true, remaining: Math.max(0, limit - recent.length) };
}

export function resetRateLimitStore(): void {
  rateBuckets.clear();
}

export async function verifyTurnstile(
  token: unknown,
  ip?: string
): Promise<{ ok: boolean; skipped: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true, skipped: true };
  if (typeof token !== 'string' || !token.trim() || token.length > FIELD_LIMITS.turnstile) {
    return { ok: false, skipped: false };
  }

  try {
    const body = new URLSearchParams();
    body.set('secret', secret);
    body.set('response', token.trim());
    if (ip && ip !== 'unknown') body.set('remoteip', ip);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const data = (await res.json()) as { success?: boolean };
    return { ok: data.success === true, skipped: false };
  } catch (err) {
    console.error('Turnstile verification failed:', err);
    return { ok: false, skipped: false };
  }
}

export type PublicFormGuardResult =
  | { ok: true; ip: string }
  | { ok: false; silent: true }
  | { ok: false; silent?: false; status: number; error: string; retryAfterSec?: number };

export async function guardPublicForm(
  request: Request,
  body: Record<string, unknown>,
  bucket: string
): Promise<PublicFormGuardResult> {
  const ip = clientIp(request);
  const limited = checkRateLimit(`${bucket}:${ip}`);
  if (!limited.ok) {
    return {
      ok: false,
      status: 429,
      error: 'Too many requests',
      retryAfterSec: limited.retryAfterSec,
    };
  }

  if (isHoneypotTriggered(body.website) || isHoneypotTriggered(body.company_url)) {
    return { ok: false, silent: true };
  }

  const turnstile = await verifyTurnstile(body.turnstileToken ?? body['cf-turnstile-response'], ip);
  if (!turnstile.ok) {
    return { ok: false, status: 400, error: 'Verification failed' };
  }

  return { ok: true, ip };
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}
