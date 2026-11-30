-- One surat jalan can keep up to 5 proof photos. Existing single-file
-- buktiTerimaUrl values stay on disk and are copied into this table.
CREATE TABLE `SuratJalanPhoto` (
    `id` VARCHAR(191) NOT NULL,
    `tenantId` VARCHAR(191) NOT NULL,
    `suratJalanId` VARCHAR(191) NOT NULL,
    `path` VARCHAR(191) NOT NULL,
    `mime` VARCHAR(191) NOT NULL,
    `size` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdById` VARCHAR(191) NULL,

    UNIQUE INDEX `SuratJalanPhoto_path_key`(`path`),
    INDEX `SuratJalanPhoto_tenantId_suratJalanId_idx`(`tenantId`, `suratJalanId`),
    INDEX `SuratJalanPhoto_suratJalanId_idx`(`suratJalanId`),
    INDEX `SuratJalanPhoto_createdById_idx`(`createdById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `SuratJalanPhoto` ADD CONSTRAINT `SuratJalanPhoto_tenantId_fkey` FOREIGN KEY (`tenantId`) REFERENCES `Tenant`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `SuratJalanPhoto` ADD CONSTRAINT `SuratJalanPhoto_suratJalanId_fkey` FOREIGN KEY (`suratJalanId`) REFERENCES `SuratJalan`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `SuratJalanPhoto` ADD CONSTRAINT `SuratJalanPhoto_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- size 0 means the legacy file size was not stored. The file path is unchanged.
INSERT INTO `SuratJalanPhoto` (`id`, `tenantId`, `suratJalanId`, `path`, `mime`, `size`, `createdAt`, `createdById`)
SELECT
    CONCAT('mig_', `id`),
    `tenantId`,
    `id`,
    `buktiTerimaUrl`,
    CASE
        WHEN LOWER(`buktiTerimaUrl`) LIKE '%.png' THEN 'image/png'
        WHEN LOWER(`buktiTerimaUrl`) LIKE '%.webp' THEN 'image/webp'
        WHEN LOWER(`buktiTerimaUrl`) LIKE '%.jpg' OR LOWER(`buktiTerimaUrl`) LIKE '%.jpeg' THEN 'image/jpeg'
        ELSE 'application/octet-stream'
    END,
    0,
    COALESCE(`tanggalDiterima`, `updatedAt`),
    `createdById`
FROM `SuratJalan`
WHERE `buktiTerimaUrl` IS NOT NULL AND `buktiTerimaUrl` <> '';
