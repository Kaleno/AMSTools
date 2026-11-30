import { StatusBadge } from "@/components/status-badge";
import { docBadgeLabel, listPaymentLabel, listShipLabel, paymentBadgeLabel, shipBadgeLabel } from "@/lib/invoice-status-label";

export function PaymentBadge({ metode, status }: { metode: string; status: string }) {
  const label = paymentBadgeLabel(metode, status);
  if (status === "LUNAS") return <StatusBadge tone="green">{label}</StatusBadge>;
  return <StatusBadge tone="amber">{label}</StatusBadge>;
}

export function DocBadge({ status }: { status: string }) {
  if (status === "VOID") return <StatusBadge tone="slate">{docBadgeLabel(status)}</StatusBadge>;
  return <StatusBadge tone="steel">{docBadgeLabel(status)}</StatusBadge>;
}

export function ShipBadge({ status }: { status: string }) {
  const label = shipBadgeLabel(status);
  if (status === "TERKIRIM") return <StatusBadge tone="steel">{label}</StatusBadge>;
  if (status === "SEBAGIAN") return <StatusBadge tone="amber">{label}</StatusBadge>;
  return <StatusBadge tone="slate">{label}</StatusBadge>;
}

export function ListPayBadge({ dokumen, status }: { dokumen: string; status: string }) {
  if (dokumen === "VOID") return <StatusBadge tone="slate">Batal</StatusBadge>;
  const label = listPaymentLabel(status);
  return <StatusBadge tone={status === "LUNAS" ? "green" : "amber"}>{label}</StatusBadge>;
}

export function ListShipBadge({ dokumen, status }: { dokumen: string; status: string }) {
  if (dokumen === "VOID") return <span className="text-xs text-slate-400">—</span>;
  const label = listShipLabel(status);
  const tone = status === "TERKIRIM" ? "steel" : status === "SEBAGIAN" ? "amber" : "slate";
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

export function ItemShipBadge({ status }: { status: "BELUM" | "PROSES" | "SELESAI" }) {
  if (status === "SELESAI") return <StatusBadge tone="steel">Selesai</StatusBadge>;
  if (status === "PROSES") return <StatusBadge tone="amber">Proses</StatusBadge>;
  return <StatusBadge tone="slate">Belum</StatusBadge>;
}
