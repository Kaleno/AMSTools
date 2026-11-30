export function formatRupiah(value: number) {
  const amount = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
  return `Rp ${amount}`;
}
