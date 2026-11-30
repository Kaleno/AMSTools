import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { waHref } from "./phone";

describe("waHref", () => {
  it("converts a local 08 number to 62", () => {
    assert.equal(waHref("08123456789"), "https://wa.me/628123456789");
    assert.equal(waHref("0812-3456-789"), "https://wa.me/628123456789");
  });

  it("strips a leading plus from +62 and keeps the country code", () => {
    assert.equal(waHref("+6281234567890"), "https://wa.me/6281234567890");
    assert.equal(waHref("+62 812 3456 7890"), "https://wa.me/6281234567890");
  });

  it("keeps a number that already starts with 62", () => {
    assert.equal(waHref("628123456789"), "https://wa.me/628123456789");
    assert.equal(waHref("62 812-3456-789"), "https://wa.me/628123456789");
  });

  it("prefixes 62 when the number starts with 8 and has no country code", () => {
    assert.equal(waHref("8123456789"), "https://wa.me/628123456789");
    assert.equal(waHref("812-3456-789"), "https://wa.me/628123456789");
  });

  it("ignores spaces, dashes, and surrounding punctuation", () => {
    assert.equal(waHref("0812 3456 789"), "https://wa.me/628123456789");
    assert.equal(waHref("  0812-3456-789  "), "https://wa.me/628123456789");
    assert.equal(waHref("(0812) 3456-789"), "https://wa.me/628123456789");
  });

  it("drops a trunk zero typed after the country code", () => {
    assert.equal(waHref("+62 0812-3456-7890"), "https://wa.me/6281234567890");
    assert.equal(waHref("6208123456789"), "https://wa.me/628123456789");
    assert.equal(waHref("008123456789"), "https://wa.me/628123456789");
  });

  it("still converts a local landline that starts with 0", () => {
    assert.equal(waHref("021-7654-3210"), "https://wa.me/622176543210");
  });

  it("accepts the shortest usable length and rejects one digit under it", () => {
    assert.equal(waHref("8123456"), "https://wa.me/628123456");
    assert.equal(waHref("812345"), null);
    assert.equal(waHref("08123456"), "https://wa.me/628123456");
    assert.equal(waHref("0812345"), null);
  });

  it("returns null for empty or non-numeric values", () => {
    assert.equal(waHref(""), null);
    assert.equal(waHref("   "), null);
    assert.equal(waHref("---"), null);
    assert.equal(waHref("abc"), null);
    assert.equal(waHref("belum diisi"), null);
    assert.equal(waHref("+"), null);
    assert.equal(waHref("0"), null);
    assert.equal(waHref("0000000"), null);
  });

  it("returns null when the number is too short", () => {
    assert.equal(waHref("0812"), null);
    assert.equal(waHref("62"), null);
    assert.equal(waHref("+62"), null);
    assert.equal(waHref("62812"), null);
  });

  it("returns null for numbers that are clearly not Indonesian or too long", () => {
    assert.equal(waHref("+1 415 555 2671"), null);
    assert.equal(waHref("12345678901"), null);
    assert.equal(waHref("628123456789012"), "https://wa.me/628123456789012");
    assert.equal(waHref("6281234567890123"), null);
  });
});
