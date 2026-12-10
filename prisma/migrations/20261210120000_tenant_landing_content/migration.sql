-- AlterTable
ALTER TABLE `Tenant`
  ADD COLUMN `landingHeroText` TEXT NULL,
  ADD COLUMN `landingAboutText` TEXT NULL,
  ADD COLUMN `landingHighlights` TEXT NULL,
  ADD COLUMN `landingCategoryBlurbs` TEXT NULL,
  ADD COLUMN `landingEmail` VARCHAR(191) NULL;

-- Seed defaults from company profile PDF for existing tenants with empty landing fields
UPDATE `Tenant`
SET
  `landingHeroText` = 'One stop for all your industrial need — supplier packaging, fastener, consumable, electrical, tools, dan sparepart.',
  `landingAboutText` = 'CV. Abadi Makmur Sejahtera merupakan perusahaan yang bergerak di bidang supplier kebutuhan industri, electrical, tools, sparepart, packaging, fastener dan consumable, dengan berbagai produk berkualitas dan harga kompetitif untuk mendukung kebutuhan industri anda.\n\nKami berkomitmen menyediakan produk berkualitas, layanan terpercaya, dan solusi yang tepat bagi pelanggan manufaktur, maintenance, dan proyek.',
  `landingHighlights` = 'Produk Lengkap\nHarga Kompetitif\nPengiriman Cepat\nKualitas Terjamin\nReady Stock\nLayanan Terbaik',
  `landingCategoryBlurbs` = '{"packaging":"Solusi lengkap kebutuhan packaging yang aman dan efisien.","fastener":"Berbagai jenis baut, mur, ring, dan fastener industri.","consumable":"Kebutuhan habis pakai abrasif, glove, chemical, dan lainnya.","accesories":"Panel hinges, locks, wiring duct, dan aksesori enclosure.","electrical":"MCB, kabel, kontaktor, dan komponen electrical.","tools":"Hand tools, power tools, dan sparepart pendukung kerja."}',
  `landingEmail` = 'dody.heryanto11@gmail.com'
WHERE
  `landingHeroText` IS NULL
  AND `landingAboutText` IS NULL
  AND `landingHighlights` IS NULL
  AND `landingCategoryBlurbs` IS NULL
  AND `landingEmail` IS NULL;
