const tones = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/15",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/10",
  steel: "bg-steel-tint text-steel-dark ring-steel/15",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/15",
} as const;

export type StatusTone = keyof typeof tones;

export function StatusBadge({ tone, children }: { tone: StatusTone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}
