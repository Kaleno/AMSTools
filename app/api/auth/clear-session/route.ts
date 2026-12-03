import { NextResponse } from "next/server";
import { clearSessionOn } from "@/lib/session-cookie-clear";
import { clearedSessionLoginUrl, type SessionBlockReason } from "@/lib/session-access";
import { verifyClearSessionToken } from "@/lib/clear-session-token";

function redirectCleared(request: Request, reason: SessionBlockReason | null) {
  const loginUrl = clearedSessionLoginUrl(request.url, reason);
  const response = NextResponse.redirect(loginUrl);
  clearSessionOn(response);
  return response;
}

/**
 * Forced logout after getCurrentUser rejects the cookie.
 * Requires a short-lived signed token so arbitrary GET links cannot clear sessions (logout CSRF).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("t");
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const reason = await verifyClearSessionToken(token);
  if (!reason) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return redirectCleared(request, reason);
}

/** Same-origin POST clear (optional; logout route remains the primary intentional logout). */
export async function POST(request: Request) {
  return redirectCleared(request, null);
}
