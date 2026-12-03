import { SignJWT, jwtVerify } from "jose";
import { assertProductionJwtSecret } from "@/lib/production-secrets";
import { isWibLoginDay, secondsUntilNextWibMidnight, wibDateString } from "@/lib/datetime";

export const SESSION_COOKIE = "ams_session";
/** Fallback cap only; live sessions use seconds until next WIB midnight. */
export const SESSION_MAX_AGE = 60 * 60 * 24;
/** @deprecated Day-scoped sessions; kept for import compatibility. */
export const SESSION_REMEMBER_MAX_AGE = SESSION_MAX_AGE;

export type UserRole = "SUPER_ADMIN" | "OWNER" | "ADMIN";

export type SessionPayload = {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId: string | null;
  /** Matches User.sessionVersion. Tokens issued before this claim are treated as 0. */
  sessionVersion: number;
  /** WIB calendar day (YYYY-MM-DD) when the session was issued. */
  loginDay: string;
};

/** Missing claim means a token issued before session versions existed (stored value 0). */
export function readSessionVersion(value: unknown): number | null {
  if (value == null) return 0;
  if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 2147483647) {
    return value;
  }
  return null;
}

function getJwtSecret() {
  assertProductionJwtSecret();
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET belum diset atau terlalu pendek.");
  }
  return new TextEncoder().encode(secret);
}

export function sessionMaxAgeSeconds(now = new Date()) {
  return secondsUntilNextWibMidnight(now);
}

export async function signSession(payload: SessionPayload, maxAge = sessionMaxAgeSeconds()) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || !payload.email || !payload.role) {
      return null;
    }
    const sessionVersion = readSessionVersion(payload.sessionVersion);
    if (sessionVersion == null) return null;
    if (!isWibLoginDay(payload.loginDay)) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name ?? ""),
      role: payload.role as UserRole,
      tenantId: payload.tenantId ? String(payload.tenantId) : null,
      sessionVersion,
      loginDay: payload.loginDay,
    };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge = sessionMaxAgeSeconds()) {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export { wibDateString };
