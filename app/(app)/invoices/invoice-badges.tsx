import { docBadgeLabel, listPaymentLabel, listShipLabel, paymentBadgeLabel, shipBadgeLabel } from "@/lib/invoice-status-label";

function Pill({ tone, children }: { tone: "green" | "amber" | "slate" | "steel"; children: React.ReactNode }) {
  const tones = {
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    amber: "bg-amber-50 text-amber-800 ring-amber-600/15",
    slate: "bg-slate-100 text-slate-600 ring-slate-500/10",
    steel: "bg-steel-tint text-steel-dark ring-steel/15",
  };
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function PaymentBadge({ metode, status }: { metode: string; status: string }) {
  const label = paymentBadgeLabel(metode, status);
  if (status === "LUNAS") return <Pill tone="green">{label}</Pill>;
  return <Pill tone="amber">{label}</Pill>;
}

export function DocBadge({ status }: { status: string }) {
  if (status === "VOID") return <Pill tone="slate">{docBadgeLabel(status)}</Pill>;
  return <Pill tone="steel">{docBadgeLabel(status)}</Pill>;
}

export function ShipBadge({ status }: { status: string }) {
  const label = shipBadgeLabel(status);
  if (status === "TERKIRIM") return <Pill tone="steel">{label}</Pill>;
  if (status === "SEBAGIAN") return <Pill tone="amber">{label}</Pill>;
  return <Pill tone="slate">{label}</Pill>;
}

export function ListPayBadge({ dokumen, status }: { dokumen: string; status: string }) {
  if (dokumen === "VOID") return <Pill tone="slate">Batal</Pill>;
  const label = listPaymentLabel(status);
  return <Pill tone={status === "LUNAS" ? "green" : "amber"}>{label}</Pill>;
}

export function ListShipBadge({ dokumen, status }: { dokumen: string; status: string }) {
  if (dokumen === "VOID") return <span className="text-xs text-slate-400">—</span>;
  const label = listShipLabel(status);
  const tone = status === "TERKIRIM" ? "steel" : status === "SEBAGIAN" ? "amber" : "slate";
  return <Pill tone={tone}>{label}</Pill>;
}

export function ItemShipBadge({ status }: { status: "BELUM" | "PROSES" | "SELESAI" }) {
  if (status === "SELESAI") return <Pill tone="steel">Selesai</Pill>;
  if (status === "PROSES") return <Pill tone="amber">Proses</Pill>;
  return <Pill tone="slate">Belum</Pill>;
}
