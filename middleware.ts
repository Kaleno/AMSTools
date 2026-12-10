import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth-token";
import { signClearSessionToken } from "@/lib/clear-session-token";
import { isSessionLoginDayCurrent } from "@/lib/datetime";
import { LOGIN_RESUME_PATH, sessionClearPath } from "@/lib/session-access";
import { clearSessionOn } from "@/lib/session-cookie-clear";

const PUBLIC_PATHS = ["/", "/login", "/offline"];

function isPublic(pathname: string) {
  if (pathname === "/") return true;
  if (PUBLIC_PATHS.some((path) => path !== "/" && (pathname === path || pathname.startsWith(`${path}/`)))) {
    return true;
  }
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/landing") ||
    pathname === "/favicon.ico" ||
    pathname === "/sw.js" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return true;
  }
  if (
    pathname === "/api/health" ||
    pathname.startsWith("/api/auth/login") ||
    pathname.startsWith("/api/auth/logout") ||
    pathname.startsWith("/api/auth/clear-session")
  ) {
    return true;
  }
  return false;
}

async function clearForStaleDay(request: NextRequest) {
  const token = await signClearSessionToken("day");
  return NextResponse.redirect(new URL(sessionClearPath("day", token), request.url));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) {
    if (pathname === "/login") {
      const token = request.cookies.get(SESSION_COOKIE)?.value;
      if (token) {
        const session = await verifySessionToken(token);
        if (session) {
          if (!isSessionLoginDayCurrent(session.loginDay)) {
            return clearForStaleDay(request);
          }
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

  if (!isSessionLoginDayCurrent(session.loginDay)) {
    if (pathname.startsWith("/api/")) {
      const response = NextResponse.json(
        { error: "Sesi berakhir karena hari sudah berganti." },
        { status: 401 },
      );
      clearSessionOn(response);
      return response;
    }
    return clearForStaleDay(request);
  }

  // Inactive users, inactive tenants, and a stale sessionVersion are decided in
  // getCurrentUser (Node, with MySQL) and sent to /api/auth/clear-session?t=…,
  // which drops the cookie and redirects to /login (signed short-lived token).
  // This middleware checks JWT signature and WIB loginDay only.
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
