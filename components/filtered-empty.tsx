import Link from "next/link";
import { EmptyState, secondaryButtonClass } from "@/components/ui";

export function FilteredEmpty({
  title,
  resetHref,
  hint = "Ubah pencarian atau filter.",
}: {
  title: string;
  resetHref: string;
  hint?: string;
}) {
  return (
    <EmptyState
      title={title}
      hint={hint}
      action={
        <Link href={resetHref} className={`${secondaryButtonClass} min-h-10`}>
          Reset filter
        </Link>
      }
    />
  );
}
