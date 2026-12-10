# Plan Perbaikan Tampilan Company Profile (Landing "/")

Repo: Kaleno/AMSTools · Basis: main @ 3904a4d (10 Des 2026, 20:03 WIB)
Halaman: components/landing/landing-page.tsx (route /, hanya untuk pengunjung yang belum login)
Referensi: docs/Company Profile AMS edit LOGO.pdf (12 halaman A4)
Status: **draft untuk didiskusikan**. Belum ada kode yang diubah.

---

## 1. Tujuan & Arah Desain

**Tujuan:** mengubah landing company profile yang sekarang terasa kaku dan seperti template teks menjadi halaman supplier industrial yang profesional dan membangun kepercayaan B2B, mengikuti bahasa visual company profile PDF AMST.

**Tone:** supplier industrial yang profesional, solid, dan terpercaya. Tegas, rapi, padat informasi, tanpa hiasan berlebihan.

**Prinsip desain (dipetakan ke referensi PDF):**

| Prinsip | Yang dilakukan referensi | Penerapan di landing |
|---|---|---|
| Visual dulu, teks kemudian | Cover kolase produk, foto gudang, kartu foto produk | Foto di hero dan di setiap kartu kategori. Tidak ada section besar yang isinya teks saja |
| Hierarki tegas | Judul besar "ONE STOP INDUSTRIAL SUPPLY SOLUTION" | Slogan jadi h1. Nama PT jadi eyebrow kecil. H2 section lebih bold |
| Ritme gelap–terang | Cover dan back cover gelap, isi terang, band kontak gelap | Hero gelap, isi terang, CTA/Kontak dan footer gelap |
| Potongan diagonal | Foto gudang/pabrik dipotong miring | Aksen diagonal halus di hero dan CTA (CSS clip-path), disederhanakan di HP |
| Kartu ikon | 6 keunggulan dan layanan berupa kartu/baris berikon | Keunggulan dan Layanan Kami pakai ikon lucide-react |
| Alur yang jelas | Cara Pemesanan 4 langkah + QR WhatsApp | Section Cara Pemesanan + tombol WhatsApp di CTA dan tombol floating di HP |
| Kontak mudah dijangkau | Kontak berulang di halaman akhir | WhatsApp selalu terlihat: CTA band dan floating button (HP) |

**Batasan:**
- Warna brand steel tidak diubah: #0168CC, #01378C, #EEF5FC, #C5DBF2, surface #F8FAFC. Warna netral slate boleh.
- Konsisten dengan komponen app (components/ui.tsx: rounded-lg, shadow-sm, focus ring ring-steel/40).
- Tampilan HP harus tetap bagus. Dicek di lebar 360px dan 390px.
- Satu PR per perbaikan. Setiap PR lolos tsc, lint, test, build.
- Ada 2 migrasi baru dari landing (20261210120000_tenant_landing_content, 20261210130000_rebrand_landing_pt_amst). Kalau nanti ada field baru, tambah migrasi baru dan jalankan prisma migrate deploy saat deploy.

---

## 2. Design Tokens

### 2.1 Warna (yang sudah ada, tidak ditambah)
| Token | Nilai | Pemakaian |
|---|---|---|
| steel | #0168CC | Eyebrow, link, ikon |
| steel-dark | #01378C | Header, hero, CTA band, footer |
| steel-tint | #EEF5FC | Background kotak ikon, hover halus |
| steel-border | #C5DBF2 | Border kartu di area terang |
| surface | #F8FAFC | Background section selang-seling |
| slate-900/700/600/500 | default Tailwind | Teks |

Catatan:
- Landing sekarang pakai bg-[#F7F9FC]. Ganti ke bg-surface supaya konsisten dengan token.
- Gradient hero sekarang memakai via-[#024a96], nilai di luar token. Usul: pakai from-steel-dark to-steel saja. Bukan warna brand baru, cukup dikonfirmasi.

### 2.2 Tipografi (Inter, font yang sudah dipakai)
| Peran | Mobile | Desktop | Kelas |
|---|---|---|---|
| H1 hero (slogan) | 40px | 64px | text-[2.5rem] sm:text-5xl lg:text-[4rem] font-extrabold uppercase leading-[0.95] tracking-tight |
| H2 section | 28px | 36px | text-[1.75rem] sm:text-4xl font-bold tracking-tight |
| H3 kartu | 16px | 18px | text-base sm:text-lg font-semibold |
| Lead / paragraf | 16px | 18px | text-base sm:text-lg leading-relaxed |
| Body kartu | 14px | 14px | text-sm leading-relaxed text-slate-600 |
| Eyebrow | 12px | 12px | text-xs font-semibold uppercase tracking-[0.18em] text-steel, dengan garis pendek di depan |

### 2.3 Spacing & ritme section
- Container: mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 (sama seperti sekarang).
- Padding vertikal section: HP py-14, tablet sm:py-20, desktop lg:py-28. Hero dan CTA boleh lg:py-32.
- Eyebrow ke H2: mt-3. H2 ke lead: mt-4. Header section ke konten: mt-10 lg:mt-14.
- Gap grid: gap-4 sm:gap-6.
- Offset anchor untuk sticky header: scroll-mt-16.

### 2.4 Radius & shadow
- Kartu: rounded-xl. Tombol dan input: rounded-lg (sama dengan ui.tsx). Kotak ikon: rounded-lg. Pill: rounded-full.
- Shadow default shadow-sm. Hover kartu hover:shadow-md. Floating button shadow-lg.
- Border kartu border border-slate-200, atau border-steel-border di area tint.

### 2.5 Ikon
lucide-react (sudah ada di package.json). Ukuran 20–24px, strokeWidth 1.75, warna text-steel.

| Bagian | Pemetaan ikon |
|---|---|
| Keunggulan | Boxes (Produk Lengkap), BadgeDollarSign (Harga Kompetitif), Truck (Pengiriman Cepat), ShieldCheck (Kualitas Terjamin), PackageCheck (Ready Stock), Headset (Layanan Terbaik) |
| Kategori | Package, Bolt, Wrench, CircuitBoard, Lock, Hammer (opsional, bisa diganti foto) |
| Layanan | Factory, Wrench, HardHat, PanelTop, Settings, Building2 |
| Cara Pemesanan | MessageCircle, ClipboardList, ReceiptText, Truck |
| Kontak | Phone, Mail, MapPin |

Ikon WhatsApp: pakai SVG yang sudah ada di components/whatsapp-link.tsx. Kalau perlu, export jadi komponen bersama, jangan duplikasi path.

### 2.6 Perlakuan gambar
- Rasio: hero kolase 4:5 (desktop) / 16:10 (HP). Kartu kategori 4:3. Foto tentang/gudang 4:3.
- Format **WebP** (kualitas ±75–80), disimpan di public/landing/.
- Pakai next/image dengan sizes yang benar, misal kartu: (min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw.
- Hero: priority (LCP). Gambar lain: lazy (default).
- placeholder="blur" dengan blurDataURL kecil.
- width/height atau aspect ratio eksplisit supaya tidak ada layout shift.

### 2.7 Motion
- Transisi: transition duration-200 ease-out.
- Hover kartu: hover:-translate-y-0.5 hover:shadow-md. Gambar di dalam kartu: group-hover:scale-[1.03] dalam overflow-hidden.
- Scroll halus anchor: scroll-smooth di wrapper landing saja (lebih aman daripada di html).
- Reveal saat scroll (opsional, fase akhir): fade + translate kecil dengan IntersectionObserver ringan, tanpa library animasi baru.
- **Wajib motion-reduce:** motion-reduce:transition-none motion-reduce:transform-none motion-reduce:hover:translate-y-0. Untuk scroll-smooth tambahkan CSS @media (prefers-reduced-motion: reduce) { scroll-behavior: auto }.

---

## 3. Information Architecture

### 3.1 Urutan section final
1. Header / nav (+ menu mobile)
2. Hero
3. Trust/stats strip (**opsional**, hanya jika ada data nyata)
4. Tentang + Keunggulan
5. Kategori Produk
6. Layanan Kami (baru)
7. Cara Pemesanan (baru)
8. CTA / Kontak band
9. Footer
10. Floating WhatsApp (HP saja)

### 3.2 Wireframe per section

**1. Header / nav**
~~~
Desktop: [LOGO]                     Beranda  Tentang  Produk  Layanan  Kontak   [Login]
Mobile : [LOGO]                                                      [Login] [≡]
         menu terbuka (panel di bawah header):
            Beranda / Tentang / Produk / Layanan / Kontak
            [ Chat WhatsApp ]
~~~
- Sticky, bg-steel-dark/95 backdrop-blur, tinggi ±56–64px.
- Menu mobile: client component kecil (landing-mobile-nav.tsx). Tombol punya aria-expanded dan aria-controls, menu tutup saat link diklik atau Esc ditekan, scroll body dikunci saat terbuka.
- Login tetap tombol outline putih seperti sekarang.

**2. Hero**
~~~
Desktop:
+----------------------------------+----------------------+
| PT. ABADI MULTI SUPPLY TEKNINDO  |                      |
| ONE STOP                         |   [Kolase foto       |
| INDUSTRIAL                       |    produk dari       |
| SUPPLY SOLUTION                  |    cover PDF,        |
| Supplier packaging, fastener...  |    potongan diagonal]|
| [Chat WhatsApp] [Lihat Produk]   |                      |
+----------------------------------+----------------------+

Mobile:
+----------------------+
| PT. ABADI MULTI ...  |
| ONE STOP             |
| INDUSTRIAL SUPPLY    |
| SOLUTION             |
| Supplier ...         |
| [Chat WhatsApp    ]  |
| [Lihat Produk     ]  |
| [Foto 16:10       ]  |
+----------------------+
~~~
- Hapus logo besar di hero (logo sudah ada di header).
- h1 = slogan. Nama PT = eyebrow di atas slogan.
- CTA utama "Chat WhatsApp" (waMeLink), CTA sekunder "Lihat Produk" (#produk).
- Background bg-steel-dark dengan gradient halus ke steel. Pola garis blueprint tipis opsional (dari cover PDF, opacity rendah).

**3. Trust/stats strip (opsional)**
~~~
[ Produk Lengkap ] [ Ready Stock ] [ Pengiriman Cepat ] [ Harga Kompetitif ]
~~~
- **Tidak boleh ada angka yang dikarang** (misal "10+ tahun", "500+ klien").
- Opsi aman: strip berisi 4 keunggulan singkat berikon, tanpa angka. Kalau Kaleno punya angka nyata, baru dijadikan strip statistik.
- Kalau tidak dipakai, section ini dilewati.

**4. Tentang + Keunggulan**
~~~
Desktop:
+-------------------------------+------------------------+
| TENTANG KAMI                  | [Foto gudang,          |
| Mitra supply untuk ...        |  potongan diagonal]    |
| paragraf 1...                 |                        |
| paragraf 2...                 |                        |
+-------------------------------+------------------------+
| KEUNGGULAN KAMI                                        |
| [ikon Produk] [ikon Harga] [ikon Kirim]                |
| [ikon Mutu  ] [ikon Stok ] [ikon Layanan]              |

Mobile: teks -> foto -> grid 2 kolom kartu keunggulan
~~~
- Keunggulan tampil **sekali** saja (sekarang dobel: di hero kanan dan di Tentang).

**5. Kategori Produk**
~~~
Desktop 3 kolom / tablet 2 / HP 1 atau 2:
+-----------+ +-----------+ +-----------+
|  [foto]   | |  [foto]   | |  [foto]   |
| Packaging | | Fastener  | | Consumable|
| blurb...  | | blurb...  | | blurb...  |
+-----------+ +-----------+ +-----------+
... total 6 kartu
~~~
- Hapus nomor 01–06 dan garis gap-px.
- HP: 1 kolom kartu horizontal (foto kiri ±40%, teks kanan) supaya halaman tidak terlalu panjang, atau 2 kolom.

**6. Layanan Kami (baru)**
~~~
Desktop: kiri daftar 6 segmen berikon | kanan foto teknisi/pabrik (diagonal)
HP: judul -> grid 2 kolom segmen -> foto
~~~
Segmen: Pabrik, Workshop, Kontraktor, Panel Maker, Maintenance Departement, Proyek Industri.

**7. Cara Pemesanan (baru)**
~~~
Desktop: 4 langkah horizontal dengan garis penghubung
(01) Hubungi Kami -- (02) Kirim Kebutuhan -- (03) Penawaran Harga -- (04) Pengiriman Barang
HP: timeline vertikal, ikon di kiri, garis vertikal, teks di kanan
~~~

**8. CTA / Kontak band**
~~~
+----------------------------------------------------------+
|  Siap memenuhi kebutuhan industri Anda?                  |
|  [ Chat WhatsApp ]   [ Email ]                           |
|  Telp 0821 2999 9231   Email dody.heryanto11@gmail.com   |
|  Alamat ...                                              |
+----------------------------------------------------------+
~~~
- Background bg-steel-dark text-white. Desktop 2 kolom (ajakan + kontak), HP 1 kolom.

**9. Footer**
- Lebih ringkas: logo kecil, nama PT, tagline, link nav cepat, copyright (components/copyright.tsx).

**10. Floating WhatsApp (HP)**
- fixed di kanan bawah, 52–56px, rounded-full bg-steel text-white shadow-lg, dengan jarak aman env(safe-area-inset-bottom).
- Sembunyi di desktop (lg:hidden) karena CTA band sudah punya tombol WA.

---

## 4. Detail per Section: Sumber Konten, Komponen, Kelas

### 4.0 Pemecahan komponen
Sekarang semua ada di components/landing/landing-page.tsx (231 baris). Usul struktur:
~~~
components/landing/
  landing-page.tsx          komposisi saja
  landing-header.tsx        server
  landing-mobile-nav.tsx    client (toggle menu)
  landing-hero.tsx
  landing-trust-strip.tsx   opsional
  landing-about.tsx
  landing-categories.tsx
  landing-services.tsx
  landing-order-steps.tsx
  landing-contact.tsx
  landing-footer.tsx
  landing-whatsapp-fab.tsx
  section-heading.tsx       eyebrow + h2 + lead bersama
~~~
Tipe LandingTenant dipindah ke lib/landing-content.ts.

section-heading.tsx (struktur):
~~~tsx
<p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-steel before:h-px before:w-6 before:bg-current">{eyebrow}</p>
<h2 className="mt-3 text-[1.75rem] font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
{lead && <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{lead}</p>}
~~~

### 4.1 Header
- Sumber: tenant.namaPt (alt logo), logo statis /images/logo-ams.png.
- Nav: tambah item "Layanan" (#layanan).
- Kelas: header sticky top-0 z-40 border-b border-white/10 bg-steel-dark/95 backdrop-blur. Link inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white.

### 4.2 Hero
- Sumber:
  - Eyebrow nama PT: tenant.namaPt.
  - Slogan (h1): tenant.tagline, default "ONE STOP FOR ALL YOUR INDUSTRIAL NEED". **Masalah:** slogan di cover PDF adalah "ONE STOP INDUSTRIAL SUPPLY SOLUTION". Perlu keputusan Kaleno (lihat pertanyaan terbuka).
  - Paragraf: landingHeroText (sudah bisa diedit Owner).
- Komponen: landing-hero.tsx.
- Kelas:
  - Section: relative overflow-hidden bg-steel-dark text-white
  - Grid: mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-28
  - h1: text-[2.5rem] font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-[4rem]
  - Baris CTA: mt-8 flex flex-col gap-3 sm:flex-row
  - Tombol utama: inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-steel-dark shadow-sm hover:bg-steel-tint
  - Tombol sekunder: inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-semibold text-white hover:bg-white/10
- Field baru: tidak wajib. Opsional landingHeroHeadline jika Owner ingin slogan berbeda dari tagline, karena tagline juga dipakai di tempat lain (perlu dicek pemakaiannya di print).

### 4.3 Trust/stats strip (opsional)
- Sumber: keunggulan singkat dari landingHighlights, atau data nyata dari Kaleno.
- Field baru (hanya jika pakai angka): landingStats (JSON) + migrasi. Default: tidak dibuat sampai ada data nyata.
- Kelas: border-y border-slate-200 bg-white, list grid grid-cols-2 gap-4 py-6 lg:grid-cols-4.

### 4.4 Tentang + Keunggulan
- Sumber: landingAboutText, landingHighlights (sudah bisa diedit Owner).
- Komponen: landing-about.tsx.
- Ikon keunggulan dipetakan berdasarkan urutan (array ikon tetap), karena teksnya bisa diedit. Baris ke-7 dan seterusnya pakai ikon default CheckCircle2.
- Kelas:
  - Kartu keunggulan: flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5
  - Kotak ikon: flex h-11 w-11 items-center justify-center rounded-lg bg-steel-tint text-steel
  - Grid: grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3

### 4.5 Kategori Produk
- Sumber: LANDING_CATEGORY_KEYS, LANDING_CATEGORY_LABELS, landingCategoryBlurbs (sudah bisa diedit).
- Gambar: statis di public/landing/kategori-*.webp, dipetakan per key di kode (tidak perlu field DB).
- Komponen: landing-categories.tsx.
- Kelas:
  - Grid: mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:mt-14 lg:grid-cols-3
  - Kartu: group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0
  - Foto: wrapper relative aspect-[4/3] overflow-hidden bg-steel-tint, Image object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transform-none
  - Isi: p-5

### 4.6 Layanan Kami
- Sumber: konten statis dari PDF hlm. 10 (6 segmen), disimpan sebagai konstanta di lib/landing-content.ts.
- Field baru opsional landingServices (Text, satu baris per segmen) + migrasi, hanya jika Kaleno ingin bisa diedit Owner.
- Komponen: landing-services.tsx.

### 4.7 Cara Pemesanan
- Sumber: statis dari PDF hlm. 11 (4 langkah). Field baru opsional, sama seperti Layanan.
- Komponen: landing-order-steps.tsx.
- Kelas:
  - HP: relative space-y-8, garis vertikal pakai pseudo-element absolute left-6 top-2 bottom-2 w-px bg-steel-border
  - Desktop: lg:grid lg:grid-cols-4 lg:gap-6 lg:space-y-0
  - Lingkaran ikon: relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-steel-border bg-white text-steel
  - Label "Langkah 01": text-xs font-semibold uppercase tracking-[0.16em] text-steel

### 4.8 CTA / Kontak
- Sumber: tenant.telpPt, landingEmail, tenant.alamatPt.
- Komponen: landing-contact.tsx.
- Kelas: section bg-steel-dark text-white, grid lg:grid-cols-[1.1fr_0.9fr], item kontak flex items-start gap-3.

### 4.9 Footer & floating WA
- Footer: landing-footer.tsx, border-t border-white/10 bg-steel-dark.
- FAB: landing-whatsapp-fab.tsx, fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex h-14 w-14 items-center justify-center rounded-full bg-steel text-white shadow-lg lg:hidden, aria-label "Chat WhatsApp".

### 4.10 Ringkasan field & migrasi
| Kebutuhan | Field | Migrasi? |
|---|---|---|
| Hero paragraf, tentang, keunggulan, blurb kategori, email | sudah ada | Tidak |
| Headline hero berbeda dari tagline | landingHeroHeadline String? | Opsional, hanya jika disetujui |
| Layanan Kami / Cara Pemesanan editable | landingServices, landingOrderSteps | Opsional |
| Stats angka | landingStats (JSON) | Opsional, hanya jika ada data nyata |
| Tenant utama landing | env LANDING_TENANT_ID atau kolom Tenant.isLandingPrimary | Env: tidak. Kolom: ya |

---

## 5. Daftar Aset

Semua dari docs/Company Profile AMS edit LOGO.pdf, diekstrak dengan pdfimages/pdftoppm lalu dikonversi ke WebP. Disimpan di public/landing/.

| File | Sumber PDF | Isi | Ukuran target (px) | Rasio | Perkiraan bobot |
|---|---|---|---|---|---|
| hero-kolase.webp | hlm. 1 (cover) | Kolase sarung tangan, lakban, MCB, gerinda, baut | 1200x1500 | 4:5 | ≤ 180 KB |
| hero-kolase-mobile.webp | hlm. 1 | Crop landscape dari kolase yang sama | 960x600 | 16:10 | ≤ 120 KB |
| hero-pattern.webp (opsional) | hlm. 1 / 12 | Pola garis blueprint | 1600x1200 | – | ≤ 60 KB |
| tentang-gudang.webp | hlm. 2 | Foto gudang rak | 1200x900 | 4:3 | ≤ 150 KB |
| kategori-packaging.webp | hlm. 9 (Produk Unggulan) atau hlm. 3 | Foto packaging | 800x600 | 4:3 | ≤ 80 KB |
| kategori-fastener.webp | hlm. 9 atau hlm. 4 | Foto fastener | 800x600 | 4:3 | ≤ 80 KB |
| kategori-consumable.webp | hlm. 9 atau hlm. 5 | Foto consumable | 800x600 | 4:3 | ≤ 80 KB |
| kategori-accessories.webp | hlm. 9 atau hlm. 6 | Foto accessories panel | 800x600 | 4:3 | ≤ 80 KB |
| kategori-electrical.webp | hlm. 9 atau hlm. 7 | Foto electrical | 800x600 | 4:3 | ≤ 80 KB |
| kategori-tools.webp | hlm. 9 atau hlm. 8 | Foto tools & sparepart | 800x600 | 4:3 | ≤ 80 KB |
| layanan-industrial.webp | hlm. 10 | Foto teknisi panel / pabrik | 1200x900 | 4:3 | ≤ 150 KB |
| og-landing.jpg | hlm. 1 (cover) | Gambar share media sosial | 1200x630 | ~1.9:1 | ≤ 200 KB |
| qr-whatsapp.webp (opsional) | hlm. 11 | QR WhatsApp | 320x320 | 1:1 | ≤ 20 KB |

Catatan:
- Hlm. 9 paling cocok untuk 6 kartu kategori karena keenam fotonya bergaya seragam.
- Ikon keunggulan, layanan, dan langkah pakai lucide-react, bukan dipotong dari PDF, supaya tajam dan ringan.
- Logo tetap /images/logo-ams.png. Ada juga public/NewlogoApp/new logo AMS.svg jika ingin versi SVG.
- Pastikan hasil potongan tidak memuat teks PDF yang jadi tidak terbaca di ukuran kecil.
- Hak pakai foto di PDF perlu dikonfirmasi ke Kaleno.

---

## 6. Aksesibilitas, SEO, Performa

**Aksesibilitas**
- Satu h1 (slogan di hero). h2 per section, h3 untuk judul kartu.
- Alt text deskriptif, misal "Produk packaging: stretch film, lakban, dan strapping". Gambar dekoratif (pola) alt="" dan aria-hidden.
- Kontras: teks putih di steel-dark aman. Hindari text-white/45 untuk teks penting (sekarang dipakai di footer). Minimal text-white/70 untuk teks kecil.
- Focus state terlihat: focus-visible:ring-2 focus-visible:ring-white/70 di area gelap, focus-visible:ring-steel/40 di area terang.
- Menu mobile: aria-expanded, aria-controls, fokus pindah ke menu saat dibuka, Esc menutup.
- Target sentuh minimal 44x44px.
- motion-reduce untuk semua animasi.

**SEO**
- generateMetadata di app/page.tsx khusus landing: title "PT. Abadi Multi Supply Teknindo — Industrial Supply", description dari landingHeroText.
- Open Graph + Twitter card dengan /landing/og-landing.jpg, metadataBase dari APP_URL.
- JSON-LD Organization (nama, logo, telepon, alamat, email).
- app/robots.ts dan app/sitemap.ts sederhana (opsional).
- Title global di app/layout.tsx saat ini "AMS Tools". Jangan diubah untuk app, cukup override di landing.

**Performa**
- LCP = gambar hero: priority, ukuran pas, WebP.
- Gambar lain lazy.
- Target: LCP < 2.5 detik di 4G, total gambar above-the-fold ≤ 250 KB.
- **CLS budget < 0.05.** Semua gambar punya dimensi/rasio eksplisit. Font Inter sudah pakai next/font.
- Menu mobile satu-satunya client component. Section lain server component.

---

## 7. Perbaikan Konten & Logika

### 7.1 Typo "Accessories"
- lib/landing-content.ts: label accesories: "Accesories" diubah menjadi "Accessories".
- Key accesories tersimpan di JSON landingCategoryBlurbs milik tenant. **Jangan ubah key**, supaya data yang sudah disimpan Owner tidak hilang. Cukup ubah label tampilan.
- Cek lib/landing-content.test.ts jika menguji label.

### 7.2 Pemilihan tenant di "/"
- Sekarang app/page.tsx memakai prisma.tenant.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } }). Karena app multi-tenant, tenant aktif paling lama belum tentu PT AMST.
- **Usulan (perlu keputusan Kaleno):**
  1. **Env LANDING_TENANT_ID** (paling sederhana, tanpa migrasi): kalau di-set, ambil tenant itu. Kalau kosong atau tidak ketemu, fallback ke perilaku sekarang atau redirect /login.
  2. Kolom Tenant.isLandingPrimary Boolean @default(false) + migrasi, diatur dari panel. Lebih fleksibel, tapi lebih banyak kerja.
- Rekomendasi: opsi 1 dulu.

---

## 8. Pembagian PR (6 PR kecil, berurutan)

Semua PR: lolos tsc, lint, test, build, dicek di HP (360/390px) dan desktop, tanpa mengubah warna brand.

**PR 1 — Fondasi: pecah komponen, token, typo, aset**
- Scope: pecah landing-page.tsx jadi components/landing/* tanpa perubahan tampilan besar. Ganti bg-[#F7F9FC] ke bg-surface. Tambah section-heading.tsx. Perbaiki label "Accessories". Siapkan aset WebP di public/landing/.
- File: components/landing/*, lib/landing-content.ts, public/landing/*.
- Acceptance: tampilan sama seperti sebelumnya (kecuali label), semua test lolos, aset sesuai tabel ukuran.

**PR 2 — Header + menu mobile + hero**
- Scope: nav dengan "Layanan", menu hamburger HP, hero baru (slogan h1, hapus logo dobel, 2 CTA, foto kolase, aksen diagonal).
- File: landing-header.tsx, landing-mobile-nav.tsx, landing-hero.tsx.
- Acceptance: h1 = slogan, tidak ada logo dobel, menu HP bisa dibuka/ditutup dengan keyboard, gambar hero priority, tidak ada CLS.

**PR 3 — Tentang + Keunggulan (+ trust strip opsional)**
- Scope: foto gudang, 6 kartu keunggulan berikon, hilangkan duplikasi daftar keunggulan.
- File: landing-about.tsx, landing-trust-strip.tsx (jika disetujui).
- Acceptance: keunggulan tampil sekali, grid 2 kolom di HP, ikon konsisten.

**PR 4 — Kategori Produk dengan foto**
- Scope: kartu foto 6 kategori, hapus nomor dan gap-px, hover halus.
- File: landing-categories.tsx, aset kategori-*.webp.
- Acceptance: 1/2/3 kolom sesuai breakpoint, gambar lazy, sizes benar.

**PR 5 — Section baru: Layanan Kami + Cara Pemesanan**
- Scope: dua section baru dari PDF hlm. 10–11.
- File: landing-services.tsx, landing-order-steps.tsx, lib/landing-content.ts (migrasi hanya jika field editable disetujui).
- Acceptance: timeline vertikal di HP dan horizontal di desktop, urutan section sesuai IA.

**PR 6 — CTA/Kontak band, footer, floating WA, SEO**
- Scope: kontak jadi band gelap berikon, footer ringkas, FAB WA di HP, metadata/OG/JSON-LD, pemilihan tenant landing (jika sudah diputuskan).
- File: landing-contact.tsx, landing-footer.tsx, landing-whatsapp-fab.tsx, app/page.tsx.
- Acceptance: WA bisa diklik dari CTA dan FAB, FAB tidak menutupi konten, OG image tampil, kontras footer lolos.

---

## 9. Pertanyaan Terbuka untuk Kaleno

1. **Headline hero:** pakai slogan cover PDF "ONE STOP INDUSTRIAL SUPPLY SOLUTION" atau tagline yang sekarang "ONE STOP FOR ALL YOUR INDUSTRIAL NEED"? Kalau beda, perlu field terpisah supaya tagline lain tidak ikut berubah.
2. **Tenant landing:** setuju pakai env LANDING_TENANT_ID, atau mau kolom isLandingPrimary?
3. **Trust/stats:** ada angka nyata (tahun berdiri, jumlah klien/produk)? Kalau tidak, strip pakai keunggulan tanpa angka, atau dihilangkan.
4. **Foto:** boleh memotong foto dari PDF company profile? Ada foto asli resolusi tinggi?
5. **Konten editable:** Layanan Kami dan Cara Pemesanan perlu bisa diedit Owner, atau cukup statis?
6. **Aksen merah** di PDF (kata "INDUSTRIAL"): diabaikan karena warna brand tidak diubah. Setuju?
7. **Floating WhatsApp:** hanya HP, atau desktop juga?
8. **Email kontak** masih Gmail pribadi (dody.heryanto11@gmail.com). Tetap, atau ada email perusahaan?
9. **Nama di PDF:** hlm. 2 dan 12 masih menulis "CV. Abadi Makmur Sejahtera", sedangkan brand sekarang PT AMST. Landing pakai PT AMST, benar?
