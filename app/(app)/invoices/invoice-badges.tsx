import { docBadgeLabel, paymentBadgeLabel, shipBadgeLabel } from "@/lib/invoice-status-label";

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

export function InvoiceTableStatus({
  dokumen,
  metode,
  pembayaran,
  pengiriman,
}: {
  dokumen: string;
  metode: string;
  pembayaran: string;
  pengiriman: string;
}) {
  const voided = dokumen === "VOID";
  return (
    <div className="flex flex-col items-start gap-1 xl:flex-row xl:flex-nowrap xl:items-center">
      <div className="flex flex-nowrap items-center gap-1">
        <DocBadge status={dokumen} />
        <PaymentBadge metode={metode} status={pembayaran} />
      </div>
      {voided ? null : (
        <div className="flex shrink-0 flex-nowrap items-center gap-1">
          <ShipBadge status={pengiriman} />
        </div>
      )}
    </div>
  );
}

export function ItemShipBadge({ status }: { status: "BELUM" | "PROSES" | "SELESAI" }) {
  if (status === "SELESAI") return <Pill tone="steel">Selesai</Pill>;
  if (status === "PROSES") return <Pill tone="amber">Proses</Pill>;
  return <Pill tone="slate">Belum</Pill>;
}
