import assert from "node:assert/strict";
import test from "node:test";
import { formatRupiah } from "./format";

test("rupiah uses Indonesian grouping and an Rp prefix", () => {
  assert.equal(formatRupiah(1500000), "Rp 1.500.000");
  assert.equal(formatRupiah(0), "Rp 0");
  assert.equal(formatRupiah(10.6), "Rp 11");
});
