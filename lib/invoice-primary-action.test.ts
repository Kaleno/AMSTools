import assert from "node:assert/strict";
import test from "node:test";
import { invoiceMenuActions, invoicePrimaryAction } from "./invoice-primary-action";

const base = {
  voided: false,
  fullyShipped: false,
  canCreateSuratJalan: true,
  canRecordPayment: true,
};

test("unshipped invoice keeps surat jalan as the only primary action", () => {
  assert.equal(invoicePrimaryAction(base), "surat-jalan");
  assert.deepEqual(invoiceMenuActions(base), {
    primary: "surat-jalan",
    showSuratJalan: false,
    showPayment: true,
  });
});

test("fully shipped unpaid invoice promotes catat pembayaran", () => {
  const input = { ...base, fullyShipped: true, canCreateSuratJalan: false };
  assert.equal(invoicePrimaryAction(input), "pembayaran");
  assert.deepEqual(invoiceMenuActions(input), {
    primary: "pembayaran",
    showSuratJalan: false,
    showPayment: false,
  });
});

test("fully shipped and paid invoice has no primary action", () => {
  const input = { ...base, fullyShipped: true, canCreateSuratJalan: false, canRecordPayment: false };
  assert.equal(invoicePrimaryAction(input), null);
  assert.equal(invoiceMenuActions(input).showPayment, false);
  assert.equal(invoiceMenuActions(input).showSuratJalan, false);
});

test("void invoice hides surat jalan and payment even if flags are stale", () => {
  const input = { ...base, voided: true };
  assert.equal(invoicePrimaryAction(input), null);
  const menu = invoiceMenuActions(input);
  assert.equal(menu.primary, null);
  assert.equal(menu.showSuratJalan, false);
  assert.equal(menu.showPayment, false);
});

test("missing surat jalan permission does not invent a primary payment button before the goods are shipped", () => {
  const input = { ...base, canCreateSuratJalan: false };
  assert.equal(invoicePrimaryAction(input), null);
  assert.deepEqual(invoiceMenuActions(input), {
    primary: null,
    showSuratJalan: false,
    showPayment: true,
  });
});

test("payment stays in the menu while a surat jalan can still be created", () => {
  const menu = invoiceMenuActions({ ...base, fullyShipped: false, canRecordPayment: true });
  assert.equal(menu.primary, "surat-jalan");
  assert.equal(menu.showPayment, true);
});
