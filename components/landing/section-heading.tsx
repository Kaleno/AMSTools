export function SectionHeading({
  eyebrow,
  title,
  lead,
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: "light" | "dark";
}) {
  const eyebrowClass =
    tone === "dark"
      ? "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70 before:h-px before:w-6 before:bg-current"
      : "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-steel before:h-px before:w-6 before:bg-current";
  const titleClass =
    tone === "dark"
      ? "mt-3 text-[1.75rem] font-bold tracking-tight text-white sm:text-4xl"
      : "mt-3 text-[1.75rem] font-bold tracking-tight text-slate-900 sm:text-4xl";
  const leadClass =
    tone === "dark"
      ? "mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg"
      : "mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg";

  return (
    <div>
      <p className={eyebrowClass}>{eyebrow}</p>
      <h2 className={titleClass}>{title}</h2>
      {lead ? <p className={leadClass}>{lead}</p> : null}
    </div>
  );
}
