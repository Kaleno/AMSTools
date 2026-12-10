import { prisma } from "@/lib/prisma";

export const LOGIN_ATTEMPT_LIMIT = 5;
/** Per-email cap across all IPs (defense when client IP is spoofed). */
export const LOGIN_EMAIL_ATTEMPT_LIMIT = 20;
export const LOGIN_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

type Bucket = { count: number; resetAt: number };

function throttleKey(ip: string, email: string) {
  return `${ip}\n${email.trim().toLowerCase()}`.slice(0, 400);
}

function emailThrottleKey(email: string) {
  return `email\n${email.trim().toLowerCase()}`.slice(0, 400);
}

export function createLoginRateLimiter(options?: {
  limit?: number;
  emailLimit?: number;
  windowMs?: number;
  now?: () => number;
}) {
  const limit = options?.limit ?? LOGIN_ATTEMPT_LIMIT;
  const emailLimit = options?.emailLimit ?? LOGIN_EMAIL_ATTEMPT_LIMIT;
  const windowMs = options?.windowMs ?? LOGIN_ATTEMPT_WINDOW_MS;
  const now = options?.now ?? Date.now;
  const hits = new Map<string, Bucket>();

  function live(bucket: Bucket | undefined) {
    if (!bucket || now() >= bucket.resetAt) return undefined;
    return bucket;
  }

  function record(key: string) {
    const time = now();
    const bucket = live(hits.get(key));
    if (!bucket) {
      hits.set(key, { count: 1, resetAt: time + windowMs });
    } else {
      bucket.count += 1;
    }
    if (hits.size > 10000) {
      for (const [stored, value] of hits) {
        if (time >= value.resetAt) hits.delete(stored);
      }
    }
  }

  return {
    check(ip: string, email: string) {
      const pair = live(hits.get(throttleKey(ip, email)));
      if (pair && pair.count >= limit) {
        return {
          limited: true,
          retryAfterSeconds: Math.max(1, Math.ceil((pair.resetAt - now()) / 1000)),
        };
      }
      const byEmail = live(hits.get(emailThrottleKey(email)));
      if (byEmail && byEmail.count >= emailLimit) {
        return {
          limited: true,
          retryAfterSeconds: Math.max(1, Math.ceil((byEmail.resetAt - now()) / 1000)),
        };
      }
      return { limited: false, retryAfterSeconds: 0 };
    },
    recordFailure(ip: string, email: string) {
      record(throttleKey(ip, email));
      record(emailThrottleKey(email));
    },
    clear(ip: string, email: string) {
      hits.delete(throttleKey(ip, email));
      hits.delete(emailThrottleKey(email));
    },
  };
}

/** In-memory helper for unit tests. Production login uses the DB helpers below. */
export const loginRateLimiter = createLoginRateLimiter();

async function readThrottle(key: string, limit: number) {
  const row = await prisma.loginThrottle.findUnique({ where: { key } });
  const now = Date.now();
  if (!row || row.resetAt.getTime() <= now) {
    return { limited: false, retryAfterSeconds: 0 };
  }
  if (row.count < limit) {
    return { limited: false, retryAfterSeconds: 0 };
  }
  return {
    limited: true,
    retryAfterSeconds: Math.max(1, Math.ceil((row.resetAt.getTime() - now) / 1000)),
  };
}

async function bumpThrottle(key: string) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + LOGIN_ATTEMPT_WINDOW_MS);

  await prisma.$transaction(async (tx) => {
    const row = await tx.loginThrottle.findUnique({ where: { key } });
    if (!row || row.resetAt.getTime() <= now.getTime()) {
      await tx.loginThrottle.upsert({
        where: { key },
        create: { key, count: 1, resetAt },
        update: { count: 1, resetAt },
      });
      return;
    }
    await tx.loginThrottle.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
  });
}

export async function checkLoginThrottle(ip: string, email: string) {
  const pair = await readThrottle(throttleKey(ip, email), LOGIN_ATTEMPT_LIMIT);
  if (pair.limited) return pair;
  return readThrottle(emailThrottleKey(email), LOGIN_EMAIL_ATTEMPT_LIMIT);
}

export async function recordLoginThrottleFailure(ip: string, email: string) {
  await bumpThrottle(throttleKey(ip, email));
  await bumpThrottle(emailThrottleKey(email));
}

export async function clearLoginThrottle(ip: string, email: string) {
  await prisma.loginThrottle.deleteMany({
    where: { key: { in: [throttleKey(ip, email), emailThrottleKey(email)] } },
  });
}

/**
 * Prefer X-Real-IP (set by nginx to $remote_addr). Fall back to the rightmost
 * X-Forwarded-For hop (the address added by the nearest trusted proxy when it
 * appends). Never trust the leftmost XFF value from the client.
 */
export function clientAddress(headers: { get(name: string): string | null }): string {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 200);
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return last.slice(0, 200);
  }
  return "unknown";
}
