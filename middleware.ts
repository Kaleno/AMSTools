import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth-token";
import { LOGIN_RESUME_PATH } from "@/lib/session-access";
import { clearSessionOn } from "@/lib/session-cookie-clear";

const PUBLIC_PATHS = ["/login", "/offline"];

function isPublic(pathname: string) {
  if (PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return true;
  }
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico" ||
    pathname === "/sw.js" ||
    pathname === "/manifest.webmanifest"
  ) {
    return true;
  }
  if (
    pathname.startsWith("/api/auth/login") ||
    pathname.startsWith("/api/auth/logout") ||
    pathname.startsWith("/api/auth/clear-session")
  ) {
    return true;
  }
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) {
    if (pathname === "/login") {
      const token = request.cookies.get(SESSION_COOKIE)?.value;
      if (token) {
        const session = await verifySessionToken(token);
        if (session) {
          // A signed cookie can still belong to a deactivated user or tenant.
          // Resume checks MySQL and clears the cookie before /dashboard can
          // send the browser back here.
          return NextResponse.redirect(new URL(LOGIN_RESUME_PATH, request.url));
        }
      }
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Anda belum masuk." }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySessionToken(token);
  if (!session) {
    const response = pathname.startsWith("/api/")
      ? NextResponse.json({ error: "Anda belum masuk." }, { status: 401 })
      : NextResponse.redirect(new URL("/login", request.url));
    clearSessionOn(response);
    return response;
  }

  // Inactive users, inactive tenants, and a stale sessionVersion are decided in
  // getCurrentUser (Node, with MySQL) and sent to /api/auth/clear-session, which
  // drops the cookie and redirects to /login. This middleware runs on the Edge
  // runtime and does not open the database, so it only checks the signature.
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
