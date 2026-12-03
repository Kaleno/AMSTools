import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isSessionLoginDayCurrent,
  isWibLoginDay,
  secondsUntilNextWibMidnight,
  wibDateString,
} from "./datetime";
import { clearedSessionLoginUrl, sessionClearPath } from "./session-access";

describe("WIB login day helpers", () => {
  it("accepts YYYY-MM-DD only", () => {
    assert.equal(isWibLoginDay("2026-12-03"), true);
    assert.equal(isWibLoginDay("2026-12-3"), false);
    assert.equal(isWibLoginDay(""), false);
    assert.equal(isWibLoginDay(null), false);
  });

  it("matches the current WIB calendar day", () => {
    const today = wibDateString();
    assert.equal(isSessionLoginDayCurrent(today), true);
    assert.equal(isSessionLoginDayCurrent("2000-01-01"), false);
  });

  it("returns at least one second until next WIB midnight", () => {
    const seconds = secondsUntilNextWibMidnight();
    assert.ok(seconds >= 1);
    assert.ok(seconds <= 24 * 60 * 60);
  });
});

describe("day clear-session paths", () => {
  it("puts day on the clear-session and login URLs", () => {
    assert.equal(sessionClearPath("day", "tok"), "/api/auth/clear-session?t=tok&reason=day");
    const url = clearedSessionLoginUrl("http://localhost/api/auth/clear-session?reason=day", "day");
    assert.equal(url.pathname, "/login");
    assert.equal(url.searchParams.get("reason"), "day");
  });
});
