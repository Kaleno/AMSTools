import assert from "node:assert/strict";
import test from "node:test";
import {
  HISTORY_MAX_RANGE_DAYS,
  adminListWhere,
  companyListWhere,
  customerListWhere,
  filteredExportHref,
  filtersDiffer,
  inclusiveDaySpan,
  invoiceListWhere,
  productListWhere,
  searchParam,
  suratJalanListWhere,
  textContains,
  textStartsWith,
} from "./list-search";

test("search text trims and ignores a blank query", () => {
  assert.equal(searchParam(undefined), "");
  assert.equal(searchParam("  "), "");
  assert.equal(searchParam("  PT Maju "), "PT Maju");
  assert.equal(searchParam([" 0812 ", "lain"]), "0812");
  assert.equal(textContains("   "), null);
  assert.deepEqual(textContains(" PO-1 "), { contains: "PO-1" });
  assert.equal(textStartsWith("   "), null);
  assert.deepEqual(textStartsWith(" AMS/ "), { startsWith: "AMS/" });
});

test("inclusive day span and history max range", () => {
  assert.equal(inclusiveDaySpan("2026-01-01", "2026-01-01"), 1);
  assert.equal(inclusiveDaySpan("2026-01-01", "2026-01-31"), 31);
  assert.equal(inclusiveDaySpan("2026-12-01", "2026-11-01"), Number.POSITIVE_INFINITY);
  assert.equal(HISTORY_MAX_RANGE_DAYS, 366);
});

test("a list is filtered only when search or a non-default filter is set", () => {
  assert.equal(filtersDiffer({ status: "aktif", kirim: "semua" }, { status: "aktif", kirim: "semua" }), false);
  assert.equal(filtersDiffer({ status: "lunas", kirim: "semua" }, { status: "aktif", kirim: "semua" }), true);
  assert.equal(filtersDiffer({ status: "aktif" }, { status: "aktif" }, "  ams "), true);
  assert.equal(
    filtersDiffer(
      { customerId: "", from: "2026-11-01", to: "2026-11-30" },
      { customerId: "", from: "2026-11-01", to: "2026-11-30" },
    ),
    false,
  );
  assert.equal(
    filtersDiffer(
      { customerId: "c1", from: "2026-11-01", to: "2026-11-30" },
      { customerId: "", from: "2026-11-01", to: "2026-11-30" },
    ),
    true,
  );
});

test("export links keep filters and stay unpaged", () => {
  assert.equal(filteredExportHref("/products/export", { q: "", page: "3" }), "/products/export");
  assert.equal(filteredExportHref("/products/export", { q: "baut" }), "/products/export?q=baut");
  assert.equal(
    filteredExportHref("/reports/due-dates/export", { filter: "overdue", page: "2" }),
    "/reports/due-dates/export?filter=overdue",
  );
});

test("customer, product, company, and admin search stay inside their access scope", () => {
  assert.deepEqual(customerListWhere("tenant-1", "  "), { tenantId: "tenant-1" });
  assert.deepEqual(customerListWhere("tenant-1", "Maju"), {
    tenantId: "tenant-1",
    OR: [{ namaPt: { contains: "Maju" } }, { picName: { contains: "Maju" } }, { noTelp: { contains: "Maju" } }],
  });

  assert.deepEqual(productListWhere("tenant-1", "PRD"), {
    tenantId: "tenant-1",
    OR: [{ namaProduk: { contains: "PRD" } }, { kodeProduk: { startsWith: "PRD" } }],
  });

  assert.deepEqual(companyListWhere(""), {});
  assert.deepEqual(companyListWhere("AMS"), { namaPt: { contains: "AMS" } });

  assert.deepEqual(adminListWhere("tenant-1", ""), { tenantId: "tenant-1", role: "ADMIN" });
  assert.deepEqual(adminListWhere("tenant-1", "dina"), {
    tenantId: "tenant-1",
    role: "ADMIN",
    OR: [{ name: { contains: "dina" } }, { email: { contains: "dina" } }],
  });
});

test("invoice filters combine and unknown values do not invent a status", () => {
  assert.deepEqual(invoiceListWhere("tenant-1", "aktif", "semua", ""), {
    tenantId: "tenant-1",
    statusDokumen: "AKTIF",
  });
  assert.deepEqual(invoiceListWhere("tenant-1", "belum", "sebagian", "PO-9"), {
    tenantId: "tenant-1",
    statusDokumen: "AKTIF",
    statusPembayaran: { in: ["BELUM_LUNAS", "SEBAGIAN"] },
    statusPengiriman: "SEBAGIAN",
    OR: [
      { noInvoice: { startsWith: "PO-9" } },
      { noPo: { startsWith: "PO-9" } },
      { customer: { namaPt: { contains: "PO-9" } } },
    ],
  });
  assert.deepEqual(invoiceListWhere("tenant-1", "foo", "bar", ""), { tenantId: "tenant-1" });
});

test("surat jalan search keeps the tenant and the status filter", () => {
  assert.deepEqual(suratJalanListWhere("tenant-1", "semua", ""), { tenantId: "tenant-1" });
  const dikirim = suratJalanListWhere("tenant-1", "dikirim", "SJ-2");
  assert.equal(dikirim.tenantId, "tenant-1");
  assert.equal(dikirim.statusPengiriman, "DIKIRIM");
  assert.deepEqual(dikirim.invoice, { statusDokumen: "AKTIF" });
  assert.deepEqual(dikirim.AND, [
    {
      OR: [
        { noSuratJalan: { startsWith: "SJ-2" } },
        { noPo: { startsWith: "SJ-2" } },
        { invoice: { noPo: { startsWith: "SJ-2" } } },
        { invoice: { customer: { namaPt: { contains: "SJ-2" } } } },
      ],
    },
  ]);
  assert.deepEqual(suratJalanListWhere("tenant-1", "batal", ""), {
    tenantId: "tenant-1",
    statusPengiriman: "BATAL",
  });
});
