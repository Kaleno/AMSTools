export type SessionAccount = {
  isActive: boolean;
  sessionVersion: number;
  tenant: { isActive: boolean } | null;
};

export type SessionBlockReason = "inactive" | "password" | "day";

export type SessionAccess = { ok: true } | { ok: false; reason: SessionBlockReason };

/**
 * A signed cookie is not an active account. Deactivated users and tenants, and
 * a missing user, must lose the cookie. A version mismatch is the existing
 * password-change logout. Calendar day is checked separately via loginDay.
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

export function sessionClearPath(reason: SessionBlockReason, token: string) {
  const params = new URLSearchParams({ t: token });
  if (reason === "inactive") params.set("reason", "inactive");
  if (reason === "day") params.set("reason", "day");
  return `/api/auth/clear-session?${params.toString()}`;
}

/** Login still holding a signed cookie. The database check runs here before /dashboard. */
export const LOGIN_RESUME_PATH = "/api/auth/resume";

export function clearedSessionLoginUrl(requestUrl: string, reasonHint?: SessionBlockReason | null) {
  const incoming = new URL(requestUrl);
  const loginUrl = new URL("/login", incoming);
  const fromQuery = incoming.searchParams.get("reason");
  const reason: SessionBlockReason =
    reasonHint ??
    (fromQuery === "inactive" ? "inactive" : fromQuery === "day" ? "day" : "password");
  if (reason === "password") {
    loginUrl.searchParams.set("reason", "password");
  } else if (reason === "day") {
    loginUrl.searchParams.set("reason", "day");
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
