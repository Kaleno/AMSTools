export const LANDING_CATEGORY_KEYS = [
  "packaging",
  "fastener",
  "consumable",
  "accesories",
  "electrical",
  "tools",
] as const;

export type LandingCategoryKey = (typeof LANDING_CATEGORY_KEYS)[number];

export const LANDING_CATEGORY_LABELS: Record<LandingCategoryKey, string> = {
  packaging: "Packaging",
  fastener: "Fastener",
  consumable: "Consumable",
  accesories: "Accessories",
  electrical: "Electrical",
  tools: "Tools & Sparepart",
};

export const LANDING_CATEGORY_IMAGES: Record<LandingCategoryKey, string> = {
  packaging: "/landing/kategori-packaging.jpg",
  fastener: "/landing/kategori-fastener.jpg",
  consumable: "/landing/kategori-consumable.jpg",
  accesories: "/landing/kategori-accesories.jpg",
  electrical: "/landing/kategori-electrical.jpg",
  tools: "/landing/kategori-tools.jpg",
};

export const LANDING_CATEGORY_ALTS: Record<LandingCategoryKey, string> = {
  packaging: "Produk packaging: stretch film, lakban, dan material pengemasan",
  fastener: "Produk fastener: baut, mur, dan ring industri",
  consumable: "Produk consumable: abrasif, glove, dan kebutuhan habis pakai",
  accesories: "Aksesori panel: hinge, lock, dan komponen enclosure",
  electrical: "Komponen electrical: kontaktor dan perlengkapan listrik industri",
  tools: "Tools dan sparepart: hand tools, power tools, dan sparepart",
};

export const LANDING_DEFAULT_HERO_HEADLINE = "ONE STOP INDUSTRIAL SUPPLY SOLUTION";
export const LANDING_DEFAULT_TAGLINE = "ONE STOP FOR ALL YOUR INDUSTRIAL NEED";

export const LANDING_SERVICES = [
  { title: "Pabrik", description: "Supply kebutuhan operasional dan maintenance pabrik." },
  { title: "Workshop", description: "Material kerja bengkel, tools, dan sparepart siap pakai." },
  { title: "Kontraktor", description: "Kebutuhan proyek lapangan dengan pengiriman cepat." },
  { title: "Panel Maker", description: "Aksesori panel, electrical, dan komponen enclosure." },
  { title: "Maintenance Departement", description: "Dukungan stok rutin untuk tim maintenance." },
  { title: "Proyek Industri", description: "Solusi supply terpadu untuk proyek industri." },
] as const;

export const LANDING_ORDER_STEPS = [
  {
    title: "Hubungi Kami",
    description: "Chat WhatsApp atau telepon untuk konsultasi kebutuhan Anda.",
  },
  {
    title: "Kirim Kebutuhan",
    description: "Sampaikan daftar barang, spesifikasi, dan jumlah yang dibutuhkan.",
  },
  {
    title: "Penawaran Harga",
    description: "Kami kirimkan penawaran kompetitif beserta ketersediaan stok.",
  },
  {
    title: "Pengiriman Barang",
    description: "Pesanan diproses dan dikirim sesuai kesepakatan.",
  },
] as const;

export const LANDING_DEFAULTS = {
  heroHeadline: LANDING_DEFAULT_HERO_HEADLINE,
  heroText:
    "One stop for all your industrial need — supplier packaging, fastener, consumable, electrical, tools, dan sparepart.",
  aboutText:
    "PT. Abadi Multi Supply Teknindo bergerak di bidang industrial supply dan engineering support untuk kebutuhan manufaktur, maintenance, dan proyek. Kami menyediakan packaging, fastener, consumable, electrical, tools, dan sparepart dengan produk berkualitas serta harga kompetitif.\n\nKami berkomitmen memberikan layanan terpercaya dan solusi yang tepat agar operasional industri Anda berjalan lancar.",
  highlights: [
    "Produk Lengkap",
    "Harga Kompetitif",
    "Pengiriman Cepat",
    "Kualitas Terjamin",
    "Ready Stock",
    "Layanan Terbaik",
  ],
  categoryBlurbs: {
    packaging: "Solusi lengkap kebutuhan packaging yang aman dan efisien.",
    fastener: "Berbagai jenis baut, mur, ring, dan fastener industri.",
    consumable: "Kebutuhan habis pakai abrasif, glove, chemical, dan lainnya.",
    accesories: "Panel hinges, locks, wiring duct, dan aksesori enclosure.",
    electrical: "MCB, kabel, kontaktor, dan komponen electrical.",
    tools: "Hand tools, power tools, dan sparepart pendukung kerja.",
  } satisfies Record<LandingCategoryKey, string>,
  email: "dody.heryanto11@gmail.com",
} as const;

export type LandingCategoryBlurbs = Record<LandingCategoryKey, string>;

export type LandingTenant = {
  namaPt: string;
  tagline?: string | null;
  alamatPt: string;
  telpPt: string;
  landingHeroHeadline?: string | null;
  landingHeroText?: string | null;
  landingAboutText?: string | null;
  landingHighlights?: string | null;
  landingCategoryBlurbs?: string | null;
  landingEmail?: string | null;
};

export function parseLandingHighlights(raw: string | null | undefined): string[] {
  const lines = String(raw ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : [...LANDING_DEFAULTS.highlights];
}

export function serializeLandingHighlights(lines: string[]): string {
  return lines.map((line) => line.trim()).filter(Boolean).join("\n");
}

export function parseLandingCategoryBlurbs(raw: string | null | undefined): LandingCategoryBlurbs {
  const fallback = { ...LANDING_DEFAULTS.categoryBlurbs };
  if (!raw?.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const key of LANDING_CATEGORY_KEYS) {
      const value = parsed[key];
      if (typeof value === "string" && value.trim()) fallback[key] = value.trim();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function serializeLandingCategoryBlurbs(blurbs: Partial<Record<LandingCategoryKey, string>>): string {
  const next: LandingCategoryBlurbs = { ...LANDING_DEFAULTS.categoryBlurbs };
  for (const key of LANDING_CATEGORY_KEYS) {
    const value = blurbs[key];
    if (typeof value === "string" && value.trim()) next[key] = value.trim();
  }
  return JSON.stringify(next);
}

export function resolveLandingCopy(tenant: {
  landingHeroHeadline?: string | null;
  landingHeroText?: string | null;
  landingAboutText?: string | null;
  landingHighlights?: string | null;
  landingCategoryBlurbs?: string | null;
  landingEmail?: string | null;
  tagline?: string | null;
}) {
  return {
    heroHeadline: tenant.landingHeroHeadline?.trim() || LANDING_DEFAULT_HERO_HEADLINE,
    heroText: tenant.landingHeroText?.trim() || LANDING_DEFAULTS.heroText,
    aboutText: tenant.landingAboutText?.trim() || LANDING_DEFAULTS.aboutText,
    highlights: parseLandingHighlights(tenant.landingHighlights),
    categoryBlurbs: parseLandingCategoryBlurbs(tenant.landingCategoryBlurbs),
    email: tenant.landingEmail?.trim() || LANDING_DEFAULTS.email,
    tagline: tenant.tagline?.trim() || LANDING_DEFAULT_TAGLINE,
  };
}

export function waMeLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  const withCountry = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${withCountry}`;
}

export const LANDING_NAV = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang" },
  { href: "#produk", label: "Produk" },
  { href: "#layanan", label: "Layanan" },
  { href: "#kontak", label: "Kontak" },
] as const;
