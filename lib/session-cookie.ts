import { cookies } from "next/headers";
import {
  sessionCookieOptions,
  sessionMaxAgeSeconds,
  signSession,
  type UserRole,
} from "@/lib/auth-token";
import { wibDateString } from "@/lib/datetime";

export function sessionClaims(user: {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string | null;
  sessionVersion: number;
}) {
  return {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    tenantId: user.tenantId,
    sessionVersion: user.sessionVersion,
    loginDay: wibDateString(),
  };
}

export async function setSessionCookie(user: {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string | null;
  sessionVersion: number;
}) {
  const maxAge = sessionMaxAgeSeconds();
  const token = await signSession(sessionClaims(user), maxAge);
  const { name, ...options } = sessionCookieOptions(maxAge);
  const cookieStore = await cookies();
  cookieStore.set(name, token, options);
}
