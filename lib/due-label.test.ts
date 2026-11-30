import assert from "node:assert/strict";
import test from "node:test";
import { dueDayLabel } from "./due-label";

test("due labels stay in Indonesian", () => {
  assert.equal(dueDayLabel(-3), "Lewat 3 hari");
  assert.equal(dueDayLabel(0), "Hari ini");
  assert.equal(dueDayLabel(5), "5 hari lagi");
});
