-- Rebrand seeded landing copy from CV to PT AMST (only exact previous seed text)
UPDATE `Tenant`
SET
  `landingAboutText` = 'PT. Abadi Multi Supply Teknindo bergerak di bidang industrial supply dan engineering support untuk kebutuhan manufaktur, maintenance, dan proyek. Kami menyediakan packaging, fastener, consumable, electrical, tools, dan sparepart dengan produk berkualitas serta harga kompetitif.\n\nKami berkomitmen memberikan layanan terpercaya dan solusi yang tepat agar operasional industri Anda berjalan lancar.'
WHERE
  `landingAboutText` LIKE '%CV. Abadi Makmur Sejahtera%';

UPDATE `Tenant`
SET
  `namaPt` = 'PT. Abadi Multi Supply Teknindo'
WHERE
  `namaPt` LIKE '%Abadi Makmur Sejahtera%'
  OR `namaPt` IN (
    'CV. Abadi Makmur Sejahtera',
    'CV Abadi Makmur Sejahtera',
    'CV.ABADI MAKMUR SEJAHTERA'
  );

UPDATE `Tenant`
SET
  `tagline` = 'ONE STOP FOR ALL YOUR INDUSTRIAL NEED'
WHERE
  `tagline` IS NULL
  OR TRIM(`tagline`) = ''
  OR `tagline` LIKE '%GENERAL TRADING%';
