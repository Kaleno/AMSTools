import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LOGIN_RESUME_PATH,
  clearedSessionLoginUrl,
  nextAdminActiveState,
  nextCompanyActiveState,
  sessionAccess,
  sessionClearPath,
} from "./session-access";

const active = {
  isActive: true,
  sessionVersion: 2,
  tenant: { isActive: true },
};

describe("session access", () => {
  it("allows an active user whose cookie version matches", () => {
    assert.deepEqual(sessionAccess(active, 2), { ok: true });
    assert.deepEqual(sessionAccess({ ...active, tenant: null }, 2), { ok: true });
  });

  it("clears the cookie when the user or the tenant is inactive, or the user is gone", () => {
    assert.deepEqual(sessionAccess(null, 2), { ok: false, reason: "inactive" });
    assert.deepEqual(sessionAccess({ ...active, isActive: false }, 2), { ok: false, reason: "inactive" });
    assert.deepEqual(sessionAccess({ ...active, tenant: { isActive: false } }, 2), {
      ok: false,
      reason: "inactive",
    });
    assert.equal(
      sessionClearPath("inactive", "tok"),
      "/api/auth/clear-session?t=tok&reason=inactive",
    );
  });

  it("prefers the inactive reason when a deactivate also bumped the version", () => {
    assert.deepEqual(sessionAccess({ ...active, isActive: false, sessionVersion: 3 }, 2), {
      ok: false,
      reason: "inactive",
    });
  });

  it("keeps the password-change logout when only the version moved", () => {
    assert.deepEqual(sessionAccess(active, 1), { ok: false, reason: "password" });
    assert.equal(sessionClearPath("password", "tok"), "/api/auth/clear-session?t=tok");
  });
});

describe("cleared session login url", () => {
  it("keeps the password notice for the existing clear-session path", () => {
    const url = clearedSessionLoginUrl("http://localhost/api/auth/clear-session");
    assert.equal(url.pathname, "/login");
    assert.equal(url.searchParams.get("reason"), "password");
  });

  it("lands on a plain login page when the account or tenant was deactivated", () => {
    const url = clearedSessionLoginUrl("http://localhost/api/auth/clear-session?reason=inactive");
    assert.equal(url.pathname, "/login");
    assert.equal(url.searchParams.get("reason"), null);
  });

  it("honors an explicit reason hint from a verified clear-session token", () => {
    const url = clearedSessionLoginUrl("http://localhost/api/auth/clear-session", "inactive");
    assert.equal(url.searchParams.get("reason"), null);
  });

  it("shows the day notice after a calendar-day logout", () => {
    const url = clearedSessionLoginUrl("http://localhost/api/auth/clear-session?reason=day", "day");
    assert.equal(url.searchParams.get("reason"), "day");
  });
});

describe("deactivate session bump", () => {
  it("increments the admin session only when the account is turned off", () => {
    assert.deepEqual(nextAdminActiveState(true), { isActive: false, sessionVersion: { increment: 1 } });
    assert.deepEqual(nextAdminActiveState(false), { isActive: true });
  });

  it("bumps every company user only when the tenant is turned off", () => {
    assert.deepEqual(nextCompanyActiveState(true), { isActive: false, bumpSessions: true });
    assert.deepEqual(nextCompanyActiveState(false), { isActive: true, bumpSessions: false });
  });

  it("sends a signed login cookie through the database check before the dashboard", () => {
    assert.equal(LOGIN_RESUME_PATH, "/api/auth/resume");
  });
});
