/**
 * In-memory sliding window rate limiter for standalone operation.
 */
const memoryStore = new Map();

// Periodic cleanup of expired rate limit entries (every 5 minutes)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of memoryStore.entries()) {
      if (value.resetAt < now) {
        memoryStore.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref?.();
}

/**
 * Extracts client IP address safely
 */
export function getClientIp(request) {
  if (!request) return '127.0.0.1';

  const netlifyIp = request.headers ? request.headers.get('x-nf-client-connection-ip') : null;
  if (netlifyIp && netlifyIp.trim()) return netlifyIp.trim();

  const cfConnectingIp = request.headers?.get?.('cf-connecting-ip');
  if (cfConnectingIp && cfConnectingIp.trim()) return cfConnectingIp.trim();

  const xForwardedFor = request.headers?.get?.('x-forwarded-for');
  if (xForwardedFor) {
    const parts = xForwardedFor.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) return parts[0];
  }

  const xRealIp = request.headers?.get?.('x-real-ip');
  if (xRealIp && xRealIp.trim()) return xRealIp.trim();

  return request.ip || '127.0.0.1';
}

/**
 * Core rate limiting abstraction (in-memory, zero external dependency)
 */
export async function rateLimit(identifier, limit = 60, windowMs = 60 * 1000) {
  const now = Date.now();
  const record = memoryStore.get(identifier);

  if (!record || record.resetAt < now) {
    memoryStore.set(identifier, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remaining: limit - 1,
      retryAfter: 0,
      totalLimit: limit,
      serviceUnavailable: false,
    };
  }

  if (record.count >= limit) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      retryAfter,
      totalLimit: limit,
      serviceUnavailable: false,
    };
  }

  record.count += 1;
  return {
    allowed: true,
    remaining: limit - record.count,
    retryAfter: 0,
    totalLimit: limit,
    serviceUnavailable: false,
  };
}

export function buildRateLimitKey(action = 'default', ip = '127.0.0.1') {
  const safeIp = typeof ip === 'string' && ip.trim() ? ip.trim() : '127.0.0.1';
  let safeAction = typeof action === 'string' && action.trim() ? action.trim() : 'default';

  const ipSuffix = `:${safeIp}`;
  if (safeAction.endsWith(ipSuffix)) {
    safeAction = safeAction.slice(0, -ipSuffix.length);
  }

  return `${safeAction}:${safeIp}`;
}

export async function applyRateLimit(request, action = 'default', maxRequests = 60, windowMs = 60 * 1000) {
  const ip = getClientIp(request);
  const identifier = buildRateLimitKey(action, ip);
  const result = await rateLimit(identifier, maxRequests, windowMs);

  if (!result.allowed) {
    return Response.json(
      {
        error: `Забагато запитів. Будь ласка, зачекайте ${result.retryAfter} сек. перед наступною спробою.`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(result.retryAfter),
          'X-RateLimit-Limit': String(result.totalLimit),
          'X-RateLimit-Remaining': String(result.remaining),
        },
      }
    );
  }

  return null;
}
