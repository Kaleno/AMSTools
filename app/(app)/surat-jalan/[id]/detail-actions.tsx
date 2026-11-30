import { ActionMenuLink } from "@/components/action-menu";
import { DetailActionBar, printActionLabel, type DetailActionPlace } from "@/components/detail-action-bar";
import { SecondaryLink } from "@/components/ui";
import { CancelSuratJalanButton } from "./cancel-button";

const invoiceLabel = "Lihat invoice";

export function SuratJalanDetailActions({
  place,
  suratJalanId,
  invoiceId,
  canCancel,
}: {
  place: DetailActionPlace;
  suratJalanId: string;
  invoiceId: string;
  canCancel: boolean;
}) {
  return (
    <DetailActionBar
      place={place}
      secondary={<SecondaryLink href={`/print/surat-jalan/${suratJalanId}`}>{printActionLabel}</SecondaryLink>}
      menu={
        <>
          <ActionMenuLink href={`/invoices/${invoiceId}`}>{invoiceLabel}</ActionMenuLink>
          {canCancel ? <CancelSuratJalanButton id={suratJalanId} menuItem /> : null}
        </>
      }
    />
  );
}
