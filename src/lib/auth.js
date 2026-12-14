import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import os from 'os';

export const AUTH_COOKIE_NAME = 'shop_admin_auth';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Persistent local session storage file
const SESSION_FILE = path.join(os.tmpdir(), 'shop_admin_sessions.json');
const FAILED_LOGINS_FILE = path.join(os.tmpdir(), 'shop_failed_logins.json');

export function hashSessionToken(token) {
  if (!token || typeof token !== 'string') return '';
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

function readSessions() {
  try {
    if (fs.existsSync(SESSION_FILE)) {
      const data = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8'));
      return Array.isArray(data) ? data : [];
    }
  } catch (_) {}
  return [];
}

function writeSessions(sessions) {
  try {
    fs.writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  } catch (_) {}
}

export function verifyAdminPassword(inputPassword) {
  if (!inputPassword || typeof inputPassword !== 'string') return false;

  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword || !expectedPassword.trim()) return false;

  const inputBuffer = Buffer.from(inputPassword.trim());
  const expectedBuffer = Buffer.from(expectedPassword.trim());

  if (inputBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(inputBuffer, expectedBuffer);
}

function readFailedLogins() {
  try {
    if (fs.existsSync(FAILED_LOGINS_FILE)) {
      const data = JSON.parse(fs.readFileSync(FAILED_LOGINS_FILE, 'utf-8'));
      return data && typeof data === 'object' ? data : {};
    }
  } catch (_) {}
  return {};
}

function writeFailedLogins(records) {
  try {
    fs.writeFileSync(FAILED_LOGINS_FILE, JSON.stringify(records, null, 2), 'utf-8');
  } catch (_) {}
}

const BRUTE_FORCE_WINDOW_MS = 15 * 60 * 1000; // 15 mins
const MAX_FAILED_ATTEMPTS = 10;

export async function checkAdminBruteForce(ip) {
  if (!ip) return { blocked: false, attempts: 0 };
  const now = Date.now();
  const records = readFailedLogins();
  const timestamps = (records[ip] || []).filter((t) => t > now - BRUTE_FORCE_WINDOW_MS);
  if (timestamps.length >= MAX_FAILED_ATTEMPTS) {
    return { blocked: true, retryAfter: 900, attempts: timestamps.length };
  }
  return { blocked: false, attempts: timestamps.length };
}

export async function recordFailedLogin(ip) {
  if (!ip) return;
  const now = Date.now();
  const records = readFailedLogins();
  const current = (records[ip] || []).filter((t) => t > now - BRUTE_FORCE_WINDOW_MS);
  current.push(now);
  records[ip] = current;
  writeFailedLogins(records);
}

export async function resetFailedLogins(ip) {
  if (!ip) return;
  const records = readFailedLogins();
  if (records[ip]) {
    delete records[ip];
    writeFailedLogins(records);
  }
}

export async function createAdminSession(adminLogin = process.env.ADMIN_LOGIN || 'admin') {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  const sessions = readSessions().filter((s) => new Date(s.expires_at) > now);
  sessions.push({
    token_hash: tokenHash,
    admin_login: adminLogin,
    created_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  });
  writeSessions(sessions);

  return rawToken;
}

export async function getAdminSession(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const tokenHash = hashSessionToken(rawToken);
  if (!tokenHash) return null;

  const now = new Date();
  const sessions = readSessions();
  const session = sessions.find((s) => s.token_hash === tokenHash);
  if (!session) return null;

  if (session.revoked_at || new Date(session.expires_at) <= now) return null;
  return session;
}

export async function isValidAdminSession(rawToken) {
  const session = await getAdminSession(rawToken);
  return Boolean(session);
}

export async function getAdminLogin(request) {
  try {
    const token = await getSessionTokenFromRequest(request);
    if (!token) return process.env.ADMIN_LOGIN || 'admin';
    const session = await getAdminSession(token);
    return session?.admin_login || process.env.ADMIN_LOGIN || 'admin';
  } catch (_) {
    return process.env.ADMIN_LOGIN || 'admin';
  }
}

export async function revokeAdminSession(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return false;
  const tokenHash = hashSessionToken(rawToken);
  const sessions = readSessions();
  const updated = sessions.map((s) =>
    s.token_hash === tokenHash ? { ...s, revoked_at: new Date().toISOString() } : s
  );
  writeSessions(updated);
  return true;
}

export async function getSessionTokenFromRequest(request) {
  if (request) {
    const authHeader = request.headers?.get?.('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }
  }

  if (request) {
    const cookieHeader = request.headers?.get?.('cookie');
    if (cookieHeader) {
      const match = cookieHeader.split(';').find((c) => c.trim().startsWith(`${AUTH_COOKIE_NAME}=`));
      if (match) {
        return match.split('=')[1]?.trim();
      }
    }
  }

  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const cookie = cookieStore.get(AUTH_COOKIE_NAME);
    if (cookie?.value) return cookie.value;
  } catch (_) {}

  return null;
}

export async function requireAdmin(request) {
  const token = await getSessionTokenFromRequest(request);

  if (!token || !(await isValidAdminSession(token))) {
    return Response.json(
      { error: 'Доступ заборонено: потрібна авторизація адміністратора' },
      { status: 401 }
    );
  }

  // CSRF validation on mutating methods
  if (request && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method?.toUpperCase?.())) {
    const origin = request.headers?.get?.('origin');
    const host = request.headers?.get?.('x-forwarded-host') || request.headers?.get?.('host');
    if (origin && host) {
      try {
        const originUrl = new URL(origin);
        const originHost = originUrl.host;
        const originHostname = originUrl.hostname;
        const hostNameOnly = host.split(':')[0];
        if (originHost !== host && originHostname !== hostNameOnly) {
          return Response.json(
            { error: 'Недійсне джерело запиту (CSRF protection)' },
            { status: 403 }
          );
        }
      } catch (_) {
        return Response.json({ error: 'Помилка валідації запиту' }, { status: 403 });
      }
    }
  }

  return null;
}
