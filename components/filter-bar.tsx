import { Suspense, type ReactNode } from "react";
import { Download } from "lucide-react";
import { FilterTabs, type FilterTabOption } from "@/components/filter-tabs";
import { FilterSelect, type FilterOption } from "@/components/filter-select";
import { FilterDate } from "@/components/filter-date";
import { SearchField } from "@/components/search-field";
import { secondaryButtonClass } from "@/components/ui";

export type TabFilter = {
  pathname: string;
  param?: string;
  value: string;
  options: FilterTabOption[];
  keep?: Record<string, string | undefined>;
};

export type SelectFilter = {
  param: string;
  label: string;
  value: string;
  options: FilterOption[];
};

export type DateFilter = {
  param: string;
  label: string;
  value: string;
};

export const exportLinkClass =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/30 md:w-auto md:px-3.5";

export function ExcelExportLink({ href }: { href: string }) {
  return (
    <a href={href} aria-label="Unduh Excel" title="Unduh Excel" className={exportLinkClass}>
      <Download className="h-4 w-4 md:hidden" aria-hidden="true" />
      <span className="hidden md:inline">Unduh Excel</span>
    </a>
  );
}

export function FilterBar({
  searchPlaceholder,
  tabs,
  select,
  selects,
  dates,
  filters,
  exportHref,
  exportAction,
  exportBelow = false,
}: {
  searchPlaceholder?: string;
  tabs?: TabFilter;
  select?: SelectFilter;
  selects?: SelectFilter[];
  dates?: DateFilter[];
  filters?: ReactNode;
  exportHref?: string;
  exportAction?: ReactNode;
  exportBelow?: boolean;
}) {
  const selectList = selects?.length ? selects : select ? [select] : [];
  const dateList = dates ?? [];
  const exportNode = exportAction ?? (exportHref ? <ExcelExportLink href={exportHref} /> : null);
  const hasFilters = Boolean(tabs || selectList.length || dateList.length || filters);
  const searchNode = searchPlaceholder ? (
    <div className="w-full min-w-0 md:w-72 md:shrink-0">
      <Suspense fallback={<div className="h-10 w-full rounded-lg bg-slate-100" />}>
        <SearchField placeholder={searchPlaceholder} />
      </Suspense>
    </div>
  ) : null;
  const filterControls = hasFilters ? (
    <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
      {tabs ? (
        <div className="min-w-0 max-w-full overflow-x-auto">
          <FilterTabs
            pathname={tabs.pathname}
            param={tabs.param}
            value={tabs.value}
            options={tabs.options}
            keep={tabs.keep}
          />
        </div>
      ) : null}
      {selectList.map((item) => (
        <div key={item.param} className="min-w-0 shrink-0 md:max-w-full">
          <Suspense fallback={<div className="h-10 w-full rounded-lg bg-slate-100 md:w-64" />}>
            <FilterSelect param={item.param} label={item.label} value={item.value} options={item.options} />
          </Suspense>
        </div>
      ))}
      {dateList.map((item) => (
        <div key={item.param} className="min-w-0 shrink-0 md:max-w-full">
          <Suspense fallback={<div className="h-10 w-full rounded-lg bg-slate-100 md:w-52" />}>
            <FilterDate param={item.param} label={item.label} value={item.value} />
          </Suspense>
        </div>
      ))}
      {filters}
    </div>
  ) : null;

  const exportWrapClass = exportBelow ? "w-full md:ml-auto md:w-auto" : "shrink-0 md:ml-auto";

  return (
    <div className="mb-4 flex min-w-0 max-w-full flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-3">
      {!hasFilters && exportNode ? (
        <div className="flex min-w-0 items-center gap-2 md:contents">
          {searchNode ? <div className="min-w-0 flex-1 md:contents">{searchNode}</div> : null}
          <div className="shrink-0 md:ml-auto">{exportNode}</div>
        </div>
      ) : (
        <>
          {searchNode}
          {filterControls || exportNode ? (
            <div
              className={
                exportBelow
                  ? "flex min-w-0 w-full flex-col gap-2 md:w-auto md:flex-1 md:flex-row md:flex-wrap md:items-center"
                  : "flex min-w-0 items-center gap-2 md:flex-1"
              }
            >
              {filterControls}
              {exportNode ? <div className={exportWrapClass}>{exportNode}</div> : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export const filterSubmitClass = `${secondaryButtonClass} min-h-10 w-full md:w-auto`;
