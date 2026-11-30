import { WhatsAppLink } from "@/components/whatsapp-link";

export function CustomerBlock({
  title,
  name,
  pic,
  phone,
  address,
}: {
  title: string;
  name: string;
  pic?: string | null;
  phone?: string | null;
  address?: string | null;
}) {
  return (
    <section className="panel min-w-0 p-4 lg:p-5">
      <h2 className="text-xs font-medium uppercase tracking-wide text-slate-400">{title}</h2>
      <p className="mt-1 break-words text-sm font-semibold text-slate-900">{name}</p>
      {address ? <p className="mt-1 break-words text-sm leading-relaxed text-slate-600">{address}</p> : null}
      <WhatsAppLink phone={phone} pic={pic} />
    </section>
  );
}
