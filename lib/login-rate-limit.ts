import { prisma } from "@/lib/prisma";

export const LOGIN_ATTEMPT_LIMIT = 5;
export const LOGIN_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

type Bucket = { count: number; resetAt: number };

function throttleKey(ip: string, email: string) {
  return `${ip}\n${email.trim().toLowerCase()}`.slice(0, 400);
}

export function createLoginRateLimiter(options?: {
  limit?: number;
  windowMs?: number;
  now?: () => number;
}) {
  const limit = options?.limit ?? LOGIN_ATTEMPT_LIMIT;
  const windowMs = options?.windowMs ?? LOGIN_ATTEMPT_WINDOW_MS;
  const now = options?.now ?? Date.now;
  const hits = new Map<string, Bucket>();

  function live(bucket: Bucket | undefined) {
    if (!bucket || now() >= bucket.resetAt) return undefined;
    return bucket;
  }

  return {
    check(ip: string, email: string) {
      const bucket = live(hits.get(throttleKey(ip, email)));
      if (!bucket || bucket.count < limit) {
        return { limited: false, retryAfterSeconds: 0 };
      }
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now()) / 1000));
      return { limited: true, retryAfterSeconds };
    },
    recordFailure(ip: string, email: string) {
      const key = throttleKey(ip, email);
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
    },
    clear(ip: string, email: string) {
      hits.delete(throttleKey(ip, email));
    },
  };
}

/** In-memory helper for unit tests. Production login uses the DB helpers below. */
export const loginRateLimiter = createLoginRateLimiter();

export async function checkLoginThrottle(ip: string, email: string) {
  const key = throttleKey(ip, email);
  const row = await prisma.loginThrottle.findUnique({ where: { key } });
  const now = Date.now();
  if (!row || row.resetAt.getTime() <= now) {
    return { limited: false, retryAfterSeconds: 0 };
  }
  if (row.count < LOGIN_ATTEMPT_LIMIT) {
    return { limited: false, retryAfterSeconds: 0 };
  }
  return {
    limited: true,
    retryAfterSeconds: Math.max(1, Math.ceil((row.resetAt.getTime() - now) / 1000)),
  };
}

export async function recordLoginThrottleFailure(ip: string, email: string) {
  const key = throttleKey(ip, email);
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

export async function clearLoginThrottle(ip: string, email: string) {
  await prisma.loginThrottle.deleteMany({ where: { key: throttleKey(ip, email) } });
}

export function clientAddress(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 200);
  }
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 200);
  return "unknown";
}
