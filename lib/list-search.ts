export type TextContains = { contains: string };

/** Trimmed `q`. Repeated params use the first value. Blank becomes "". */
export function searchParam(value: string | string[] | undefined | null): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}

/** Prisma `contains`. Blank search is omitted so the list is not forced through an empty OR. */
export function textContains(q: string): TextContains | null {
  const trimmed = q.trim();
  if (!trimmed) return null;
  return { contains: trimmed };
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
  return {
    tenantId,
    ...(contains ? { OR: [{ namaProduk: contains }, { kodeProduk: contains }] } : {}),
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
    ...(contains
      ? {
          OR: [{ noInvoice: contains }, { customer: { namaPt: contains } }, { noPo: contains }],
        }
      : {}),
  };
}

export function suratJalanListWhere(tenantId: string, status: string, q: string) {
  const contains = textContains(q);
  const statusWhere =
    status === "dikirim"
      ? { statusPengiriman: "DIKIRIM", invoice: { statusDokumen: "AKTIF" } }
      : status === "diterima"
        ? { statusPengiriman: "DITERIMA" }
        : status === "batal"
          ? { statusPengiriman: "BATAL" }
          : {};
  // AND keeps a status constraint on `invoice` from being replaced by the PO/customer match.
  const searchWhere = contains
    ? {
        OR: [
          { noSuratJalan: contains },
          { noPo: contains },
          { invoice: { noPo: contains } },
          { invoice: { customer: { namaPt: contains } } },
        ],
      }
    : null;
  return {
    tenantId,
    ...statusWhere,
    ...(searchWhere ? { AND: [searchWhere] } : {}),
  };
}
