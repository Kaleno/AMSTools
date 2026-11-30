export type InvoicePrimaryAction = "surat-jalan" | "pembayaran" | null;

export type InvoiceActionInput = {
  voided: boolean;
  fullyShipped: boolean;
  canCreateSuratJalan: boolean;
  canRecordPayment: boolean;
};

export function invoicePrimaryAction(input: InvoiceActionInput): InvoicePrimaryAction {
  if (!input.voided && !input.fullyShipped && input.canCreateSuratJalan) return "surat-jalan";
  if (!input.voided && input.fullyShipped && input.canRecordPayment) return "pembayaran";
  return null;
}

export function invoiceMenuActions(input: InvoiceActionInput) {
  const primary = invoicePrimaryAction(input);
  return {
    primary,
    showSuratJalan: primary !== "surat-jalan" && input.canCreateSuratJalan && !input.voided && !input.fullyShipped,
    showPayment: primary !== "pembayaran" && input.canRecordPayment && !input.voided,
  };
}
