export type TextContains = { contains: string };
export type TextStartsWith = { startsWith: string };

/** Trimmed `q`. Repeated params use the first value. Blank becomes "". */
export function searchParam(value: string | string[] | undefined | null): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}

/** Prisma `contains` (mid-string). Blank search is omitted. Prefer for free-text names. */
export function textContains(q: string): TextContains | null {
  const trimmed = q.trim();
  if (!trimmed) return null;
  return { contains: trimmed };
}

/** Prisma `startsWith` (prefix). Prefer for document/product codes so indexes can help. */
export function textStartsWith(q: string): TextStartsWith | null {
  const trimmed = q.trim();
  if (!trimmed) return null;
  return { startsWith: trimmed };
}

/** True when `q` is set or any filter differs from the list default. */
export function filtersDiffer(current: Record<string, string>, defaults: Record<string, string>, q = ""): boolean {
  if (q.trim()) return true;
  return Object.keys(defaults).some((key) => current[key] !== defaults[key]);
}

/** Export link for the active filters. Page is never included; empty values are dropped. */
export function filteredExportHref(pathname: string, params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "page" || !value) continue;
    search.set(key, value);
  }
  const query = search.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function customerListWhere(tenantId: string, q: string) {
  const contains = textContains(q);
  return {
    tenantId,
    ...(contains ? { OR: [{ namaPt: contains }, { picName: contains }, { noTelp: contains }] } : {}),
  };
}

export function productListWhere(tenantId: string, q: string) {
  const contains = textContains(q);
  const prefix = textStartsWith(q);
  return {
    tenantId,
    ...(contains || prefix
      ? {
          OR: [
            ...(contains ? [{ namaProduk: contains }] : []),
            ...(prefix ? [{ kodeProduk: prefix }] : []),
          ],
        }
      : {}),
  };
}

/** Companies are the tenants. Super-admin access stays at the page; search is nama PT only. */
export function companyListWhere(q: string) {
  const contains = textContains(q);
  return {
    ...(contains ? { namaPt: contains } : {}),
  };
}

export function adminListWhere(tenantId: string, q: string) {
  const contains = textContains(q);
  return {
    tenantId,
    role: "ADMIN",
    ...(contains ? { OR: [{ name: contains }, { email: contains }] } : {}),
  };
}

export function invoiceListWhere(tenantId: string, status: string, kirim: string, q: string) {
  const contains = textContains(q);
  const prefix = textStartsWith(q);
  return {
    tenantId,
    ...(status === "aktif" ? { statusDokumen: "AKTIF" } : {}),
    ...(status === "void" ? { statusDokumen: "VOID" } : {}),
    ...(status === "belum"
      ? { statusDokumen: "AKTIF", statusPembayaran: { in: ["BELUM_LUNAS", "SEBAGIAN"] } }
      : {}),
    ...(status === "lunas" ? { statusDokumen: "AKTIF", statusPembayaran: "LUNAS" } : {}),
    ...(kirim === "belum" ? { statusPengiriman: "BELUM_DIKIRIM" } : {}),
    ...(kirim === "sebagian" ? { statusPengiriman: "SEBAGIAN" } : {}),
    ...(kirim === "terkirim" ? { statusPengiriman: "TERKIRIM" } : {}),
    ...(prefix || contains
      ? {
          OR: [
            ...(prefix ? [{ noInvoice: prefix }, { noPo: prefix }] : []),
            ...(contains ? [{ customer: { namaPt: contains } }] : []),
          ],
        }
      : {}),
  };
}

export function suratJalanListWhere(tenantId: string, status: string, q: string) {
  const contains = textContains(q);
  const prefix = textStartsWith(q);
  const statusWhere =
    status === "dikirim"
      ? { statusPengiriman: "DIKIRIM", invoice: { statusDokumen: "AKTIF" } }
      : status === "diterima"
        ? { statusPengiriman: "DITERIMA" }
        : status === "batal"
          ? { statusPengiriman: "BATAL" }
          : {};
  // AND keeps a status constraint on `invoice` from being replaced by the PO/customer match.
  const searchWhere =
    prefix || contains
      ? {
          OR: [
            ...(prefix
              ? [{ noSuratJalan: prefix }, { noPo: prefix }, { invoice: { noPo: prefix } }]
              : []),
            ...(contains ? [{ invoice: { customer: { namaPt: contains } } }] : []),
          ],
        }
      : null;
  return {
    tenantId,
    ...statusWhere,
    ...(searchWhere ? { AND: [searchWhere] } : {}),
  };
}

/** Inclusive calendar-day span between YYYY-MM-DD bounds (WIB date strings). */
export function inclusiveDaySpan(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00+07:00`);
  const end = Date.parse(`${to}T00:00:00+07:00`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return Number.POSITIVE_INFINITY;
  return Math.round((end - start) / (24 * 60 * 60 * 1000)) + 1;
}

/** Max inclusive days for riwayat view/export (keeps scans bounded). */
export const HISTORY_MAX_RANGE_DAYS = 366;
