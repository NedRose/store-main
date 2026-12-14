import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { apiFetch, BASE_URL } from './helpers/test-client.mjs';

describe('Rate Limiting & IP Spoof Protection (rate-limit)', () => {
  const ATTACKER_IP = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
  const INNOCENT_IP = `198.51.100.${Math.floor(Math.random() * 200) + 201}`;

  test('1. Rate limiting enforces HTTP 429 on repeated requests', async () => {
    let got429 = false;
    for (let i = 0; i < 7; i++) {
      const res = await apiFetch('/api/admin/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': ATTACKER_IP,
        },
        body: JSON.stringify({ password: `wrong_${i}` }),
      });
      if (res.status === 429) {
        got429 = true;
        break;
      }
    }
    assert.ok(got429, 'Rate limiting enforces HTTP 429 Too Many Requests on repeated requests');
  });

  test('2. Different IP has independent rate limit', async () => {
    const innocentRes = await apiFetch('/api/admin/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': INNOCENT_IP,
      },
      body: JSON.stringify({ password: 'wrong_innocent' }),
    });
    assert.equal(
      innocentRes.status,
      401,
      `Different IP has independent rate limit (Innocent IP got ${innocentRes.status}, not 429)`
    );
  });

  test('3. Different namespaces do not conflict (admin-login vs orders)', async () => {
    const orderRes = await apiFetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': ATTACKER_IP,
      },
      body: JSON.stringify({ items: [] }),
    });
    assert.equal(
      orderRes.status,
      400,
      `Different namespaces do not conflict (Blocked IP on admin-login gets 400 on orders, not 429: got ${orderRes.status})`
    );
  });

  test('4. IP cannot be spoofed via query parameter or request body', async () => {
    const spoofQueryRes = await apiFetch('/api/admin/auth?ip=1.2.3.4', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': ATTACKER_IP,
      },
      body: JSON.stringify({ password: 'wrong_spoof', ip: '1.2.3.4' }),
    });
    assert.equal(
      spoofQueryRes.status,
      429,
      'IP cannot be spoofed via query parameter (?ip=...) or request body ({ ip: ... })'
    );
  });

  test('5. In-memory rate limiter correctly limits requests within window', async () => {
    const { rateLimit } = await import('../src/lib/rate-limit.js');
    const key = `test_limit_${Date.now()}`;
    const r1 = await rateLimit(key, 2, 5000);
    assert.equal(r1.allowed, true, 'First request allowed');
    const r2 = await rateLimit(key, 2, 5000);
    assert.equal(r2.allowed, true, 'Second request allowed');
    const r3 = await rateLimit(key, 2, 5000);
    assert.equal(r3.allowed, false, 'Third request denied (rate limited)');
    assert.ok(r3.retryAfter > 0, 'Retry-After is provided');
  });

  test('6. Netlify edge IP is prioritized over spoofed X-Forwarded-For', async () => {
    const rateLimitPath = path.resolve(process.cwd(), 'src', 'lib', 'rate-limit.js');
    const rateLimitSrc = fs.readFileSync(rateLimitPath, 'utf8');
    const hasNetlifyPriority = rateLimitSrc.includes("request.headers.get('x-nf-client-connection-ip')");
    assert.ok(hasNetlifyPriority, 'getClientIp prioritizes Netlify Edge x-nf-client-connection-ip over X-Forwarded-For');
  });

  test('7. Canonical key builder and route wiring audit', () => {
    const rateLimitPath = path.resolve(process.cwd(), 'src', 'lib', 'rate-limit.js');
    const rateLimitSrc = fs.readFileSync(rateLimitPath, 'utf8');
    const hasKeyBuilder = rateLimitSrc.includes('export function buildRateLimitKey');
    const hasPerIpUsage = rateLimitSrc.includes('buildRateLimitKey(action, ip)');

    assert.ok(hasKeyBuilder && hasPerIpUsage, 'Rate limiter uses buildRateLimitKey to construct canonical ${namespace}:${ip}');

    const authSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/app/api/admin/auth/route.js'), 'utf8');
    const ordersSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/app/api/orders/route.js'), 'utf8');

    assert.ok(authSrc.includes('`admin-login:${ip}`'), 'Admin login route explicitly passes admin-login:${ip}');
    assert.ok(ordersSrc.includes('`orders:${ip}`'), 'Orders route explicitly passes orders:${ip}');
  });
});
