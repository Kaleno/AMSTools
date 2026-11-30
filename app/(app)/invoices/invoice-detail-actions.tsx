import { ActionMenuLink } from "@/components/action-menu";
import { DetailActionBar, printActionLabel, type DetailActionPlace } from "@/components/detail-action-bar";
import { PrimaryLink, SecondaryLink } from "@/components/ui";
import { RecordPaymentButton, VoidButton } from "./invoice-actions";

const suratJalanLabel = "Buat Surat Jalan";
const editLabel = "Ubah";

export function InvoiceDetailActions({
  place,
  invoiceId,
  primary,
  showSuratJalan,
  showPayment,
  canVoid,
  remaining,
  today,
}: {
  place: DetailActionPlace;
  invoiceId: string;
  primary: "surat-jalan" | "pembayaran" | null;
  showSuratJalan: boolean;
  showPayment: boolean;
  canVoid: boolean;
  remaining: number;
  today: string;
}) {
  return (
    <DetailActionBar
      place={place}
      primary={
        primary === "surat-jalan" ? (
          <PrimaryLink href={`/invoices/${invoiceId}/surat-jalan/new`}>{suratJalanLabel}</PrimaryLink>
        ) : primary === "pembayaran" ? (
          <RecordPaymentButton id={invoiceId} remaining={remaining} today={today} emphasis="primary" />
        ) : null
      }
      secondary={<SecondaryLink href={`/print/invoice/${invoiceId}`}>{printActionLabel}</SecondaryLink>}
      menu={
        <>
          {showSuratJalan ? <ActionMenuLink href={`/invoices/${invoiceId}/surat-jalan/new`}>{suratJalanLabel}</ActionMenuLink> : null}
          {showPayment ? <RecordPaymentButton id={invoiceId} remaining={remaining} today={today} menuItem /> : null}
          <ActionMenuLink href={`/invoices/${invoiceId}/edit`}>{editLabel}</ActionMenuLink>
          {canVoid ? <VoidButton id={invoiceId} menuItem /> : null}
        </>
      }
    />
  );
}
