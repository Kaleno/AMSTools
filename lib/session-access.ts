export type SessionAccount = {
  isActive: boolean;
  sessionVersion: number;
  tenant: { isActive: boolean } | null;
};

export type SessionBlockReason = "inactive" | "password";

export type SessionAccess = { ok: true } | { ok: false; reason: SessionBlockReason };

/**
 * A signed cookie is not an active account. Deactivated users and tenants, and
 * a missing user, must lose the cookie. A version mismatch is the existing
 * password-change logout.
 */
export function sessionAccess(account: SessionAccount | null, tokenVersion: number): SessionAccess {
  if (!account || !account.isActive || (account.tenant != null && !account.tenant.isActive)) {
    return { ok: false, reason: "inactive" };
  }
  if (account.sessionVersion !== tokenVersion) {
    return { ok: false, reason: "password" };
  }
  return { ok: true };
}

export function sessionClearPath(reason: SessionBlockReason) {
  if (reason === "inactive") return "/api/auth/clear-session?reason=inactive";
  return "/api/auth/clear-session";
}

/** Login still holding a signed cookie. The database check runs here before /dashboard. */
export const LOGIN_RESUME_PATH = "/api/auth/resume";

export function clearedSessionLoginUrl(requestUrl: string) {
  const incoming = new URL(requestUrl);
  const loginUrl = new URL("/login", incoming);
  if (incoming.searchParams.get("reason") !== "inactive") {
    loginUrl.searchParams.set("reason", "password");
  }
  return loginUrl;
}

/** Turning an admin off must make every existing cookie fail the version check. */
export function nextAdminActiveState(currentlyActive: boolean) {
  if (currentlyActive) {
    return { isActive: false, sessionVersion: { increment: 1 } };
  }
  return { isActive: true };
}

/** Turning a company off must bump every user of that tenant. Turning it on does not. */
export function nextCompanyActiveState(currentlyActive: boolean) {
  if (currentlyActive) {
    return { isActive: false, bumpSessions: true };
  }
  return { isActive: true, bumpSessions: false };
}
