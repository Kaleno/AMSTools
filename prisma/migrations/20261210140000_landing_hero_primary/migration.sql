-- AlterTable
ALTER TABLE `Tenant` ADD COLUMN `landingHeroHeadline` VARCHAR(191) NULL,
    ADD COLUMN `isLandingPrimary` BOOLEAN NOT NULL DEFAULT false;

-- Prefer PT AMST as landing primary when present
UPDATE `Tenant`
SET `isLandingPrimary` = true
WHERE `isActive` = true
  AND (
    `namaPt` LIKE '%Abadi Multi Supply Teknindo%'
    OR `namaPt` LIKE '%AMST%'
  )
ORDER BY `createdAt` ASC
LIMIT 1;
