import { SignJWT, jwtVerify } from "jose";
import { assertProductionJwtSecret } from "@/lib/production-secrets";
import type { SessionBlockReason } from "@/lib/session-access";

const CLEAR_SESSION_PURPOSE = "clear-session";
const CLEAR_SESSION_MAX_AGE_SEC = 120;

function getJwtSecret() {
  assertProductionJwtSecret();
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET belum diset atau terlalu pendek.");
  }
  return new TextEncoder().encode(secret);
}

export async function signClearSessionToken(reason: SessionBlockReason) {
  return new SignJWT({ purpose: CLEAR_SESSION_PURPOSE, reason })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${CLEAR_SESSION_MAX_AGE_SEC}s`)
    .sign(getJwtSecret());
}

export async function verifyClearSessionToken(token: string): Promise<SessionBlockReason | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (payload.purpose !== CLEAR_SESSION_PURPOSE) return null;
    if (payload.reason === "inactive" || payload.reason === "password" || payload.reason === "day") {
      return payload.reason;
    }
    return null;
  } catch {
    return null;
  }
}
