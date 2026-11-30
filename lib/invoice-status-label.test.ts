import assert from "node:assert/strict";
import test from "node:test";
import { docBadgeLabel, listPaymentLabel, listShipLabel, paymentBadgeLabel, shipBadgeLabel } from "./invoice-status-label";

test("partial payment and partial shipment never share a label", () => {
  const payment = paymentBadgeLabel("CREDIT", "SEBAGIAN");
  const shipment = shipBadgeLabel("SEBAGIAN");
  assert.equal(payment, "Bayar sebagian");
  assert.equal(shipment, "Kirim sebagian");
  assert.notEqual(payment, shipment);
  assert.equal(paymentBadgeLabel("CASH", "SEBAGIAN"), "Bayar sebagian");
});

test("payment, shipment, and document labels stay specific", () => {
  assert.equal(paymentBadgeLabel("CREDIT", "LUNAS"), "Lunas");
  assert.equal(paymentBadgeLabel("CASH", "LUNAS"), "Lunas");
  assert.equal(paymentBadgeLabel("CREDIT", "BELUM_LUNAS"), "Tempo · Belum lunas");
  assert.equal(paymentBadgeLabel("CASH", "BELUM_LUNAS"), "Belum lunas");
  assert.equal(shipBadgeLabel("TERKIRIM"), "Terkirim");
  assert.equal(shipBadgeLabel("BELUM_DIKIRIM"), "Belum dikirim");
  assert.equal(docBadgeLabel("VOID"), "Batal");
  assert.equal(docBadgeLabel("AKTIF"), "Aktif");
});

test("invoice list columns use one short word each", () => {
  assert.equal(listPaymentLabel("LUNAS"), "Lunas");
  assert.equal(listPaymentLabel("SEBAGIAN"), "Sebagian");
  assert.equal(listPaymentLabel("BELUM_LUNAS"), "Belum");
  assert.equal(listShipLabel("TERKIRIM"), "Terkirim");
  assert.equal(listShipLabel("SEBAGIAN"), "Sebagian");
  assert.equal(listShipLabel("BELUM_DIKIRIM"), "Belum");
  assert.equal(listPaymentLabel("SEBAGIAN"), listShipLabel("SEBAGIAN"));
});
