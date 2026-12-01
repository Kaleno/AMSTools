-- CreateIndex
CREATE INDEX `Customer_tenantId_namaPt_idx` ON `Customer`(`tenantId`, `namaPt`);

-- CreateIndex
CREATE INDEX `Invoice_tenantId_tanggalInvoice_idx` ON `Invoice`(`tenantId`, `tanggalInvoice`);

-- CreateIndex
CREATE INDEX `Invoice_tenantId_statusDokumen_statusPembayaran_idx` ON `Invoice`(`tenantId`, `statusDokumen`, `statusPembayaran`);

-- CreateIndex
CREATE INDEX `Invoice_tenantId_statusPengiriman_idx` ON `Invoice`(`tenantId`, `statusPengiriman`);

-- CreateIndex
CREATE INDEX `Product_tenantId_namaProduk_idx` ON `Product`(`tenantId`, `namaProduk`);

-- CreateIndex
CREATE INDEX `SuratJalan_tenantId_tanggalSuratJalan_idx` ON `SuratJalan`(`tenantId`, `tanggalSuratJalan`);

-- CreateIndex
CREATE INDEX `SuratJalan_tenantId_statusPengiriman_idx` ON `SuratJalan`(`tenantId`, `statusPengiriman`);

-- RenameIndex
ALTER TABLE `invoice` RENAME INDEX `Invoice_customerId_fkey` TO `Invoice_customerId_idx`;

-- RenameIndex
ALTER TABLE `suratjalan` RENAME INDEX `SuratJalan_invoiceId_fkey` TO `SuratJalan_invoiceId_idx`;
