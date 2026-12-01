import Link from "next/link";

export type FilterTabOption = {
  value: string;
  label: string;
  /** Extra query params merged into the href (e.g. from/to for date presets). */
  params?: Record<string, string | undefined>;
};

export function FilterTabs({
  pathname,
  param,
  value,
  options,
  keep,
}: {
  pathname: string;
  /** When set, written as `param=option.value`. Omit when options only use `params`. */
  param?: string;
  value: string;
  options: FilterTabOption[];
  keep?: Record<string, string | undefined>;
}) {
  return (
    <div className="flex max-w-full min-w-0 gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
      {options.map((option) => {
        const params = new URLSearchParams();
        if (keep) {
          for (const [key, kept] of Object.entries(keep)) {
            if (key === "page" || !kept) continue;
            params.set(key, kept);
          }
        }
        if (param) params.set(param, option.value);
        if (option.params) {
          for (const [key, next] of Object.entries(option.params)) {
            if (key === "page" || !next) continue;
            params.set(key, next);
          }
        }
        const query = params.toString();
        const href = query ? `${pathname}?${query}` : pathname;
        const active = value === option.value;
        return (
          <Link
            key={option.value}
            href={href}
            className={
              active
                ? "inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-sm"
                : "inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            }
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
