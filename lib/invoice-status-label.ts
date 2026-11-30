export function docBadgeLabel(status: string) {
  return status === "VOID" ? "Batal" : "Aktif";
}

export function paymentBadgeLabel(metode: string, status: string) {
  if (status === "LUNAS") return "Lunas";
  if (status === "SEBAGIAN") return "Bayar sebagian";
  if (metode === "CREDIT") return "Tempo · Belum lunas";
  return "Belum lunas";
}

export function shipBadgeLabel(status: string) {
  if (status === "TERKIRIM") return "Terkirim";
  if (status === "SEBAGIAN") return "Kirim sebagian";
  return "Belum dikirim";
}

export function listPaymentLabel(status: string) {
  if (status === "LUNAS") return "Lunas";
  if (status === "SEBAGIAN") return "Sebagian";
  return "Belum";
}

export function listShipLabel(status: string) {
  if (status === "TERKIRIM") return "Terkirim";
  if (status === "SEBAGIAN") return "Sebagian";
  return "Belum";
}
