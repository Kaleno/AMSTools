import assert from "node:assert/strict";
import test from "node:test";
import { telHref, waHref } from "./phone";

test("whatsapp links use an Indonesian country code", () => {
  assert.equal(waHref("0812-3456-7890"), "https://wa.me/6281234567890");
  assert.equal(waHref("+62 812 3456 7890"), "https://wa.me/6281234567890");
  assert.equal(waHref("6281234567890"), "https://wa.me/6281234567890");
  assert.equal(waHref("81234567890"), "https://wa.me/6281234567890");
});

test("whatsapp link is empty when the number is missing or too short", () => {
  assert.equal(waHref(null), null);
  assert.equal(waHref(""), null);
  assert.equal(waHref("abc"), null);
  assert.equal(waHref("12345"), null);
});

test("telephone links keep a leading plus", () => {
  assert.equal(telHref("0812-3456"), "tel:08123456");
  assert.equal(telHref("+62 812"), "tel:+62812");
});
