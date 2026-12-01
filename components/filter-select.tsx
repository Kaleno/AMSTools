"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { withFilterQuery } from "@/lib/pagination";
import { inputClass } from "@/components/ui";

export type FilterOption = { value: string; label: string };

export function FilterSelect({
  param,
  label,
  value,
  options,
}: {
  param: string;
  label: string;
  value: string;
  options: FilterOption[];
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [current, setCurrent] = useState(value);

  useEffect(() => {
    setCurrent(value);
  }, [value]);

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value;
    setCurrent(next);
    const query = withFilterQuery(params.toString(), param, next);
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <label className="flex min-h-10 w-full min-w-0 items-center gap-2 md:w-auto">
      <span className="shrink-0 text-sm font-medium text-slate-600">{label}</span>
      <select
        aria-label={label}
        value={current}
        onChange={onChange}
        className={`${inputClass} min-h-10 min-w-0 flex-1 bg-white md:w-52 md:flex-none`}
      >
        {options.map((option) => (
          <option key={option.value || "__all"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
