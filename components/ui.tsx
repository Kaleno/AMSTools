"use client";

import { Children, cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ChevronLeft } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";

export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-steel px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-steel-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/40 disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/30";

export const dangerButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200";

/** Solid CTA — same steel fill as primary (payment / confirm success). */
export const successButtonClass = primaryButtonClass;

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-steel focus:ring-2 focus:ring-steel/20 disabled:bg-slate-50 disabled:text-slate-500";

/** Desktop/list tables only render at lg+; avoid forcing horizontal scroll on tablet. */
export const tableClass = "w-full border-collapse text-left";
export const theadClass = "bg-slate-50";
export const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500";
export const trClass = "border-t border-slate-100 transition-colors hover:bg-slate-50";
export const tdClass = "px-4 py-3.5 align-middle text-sm text-slate-700";
export const moneyClass = "whitespace-nowrap px-4 py-3.5 text-right text-sm font-semibold tabular-nums text-slate-900";
export const fitTableClass = "w-full border-collapse text-left text-[13px]";
export const fitThClass =
  "sticky top-0 z-10 whitespace-nowrap bg-slate-50 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500";
export const fitTdClass = "px-3 py-1.5 align-middle text-[13px] leading-tight text-slate-700";
export const fitMoneyClass =
  "whitespace-nowrap px-3 py-1.5 text-right text-[13px] font-semibold tabular-nums leading-tight text-slate-900";

export function PageHeader({
  title,
  description,
  action,
  showOnMobile = false,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  showOnMobile?: boolean;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className={showOnMobile ? "min-w-0" : "hidden min-w-0 lg:block"}>
        <h1 className="break-words text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl break-words text-sm leading-relaxed text-slate-500">{description}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900">
      <ChevronLeft className="h-4 w-4" />
      {children}
    </Link>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={primaryButtonClass}>
      {children}
    </Link>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={secondaryButtonClass}>
      {children}
    </Link>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="panel px-6 py-14 text-center">
      <p className="text-base font-semibold text-slate-800">{title}</p>
      {hint ? <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{hint}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const autoId = useId();
  const child = Children.count(children) === 1 && isValidElement(children) ? children : null;
  const childId =
    child && typeof (child.props as { id?: unknown }).id === "string"
      ? ((child.props as { id: string }).id as string)
      : undefined;
  const id = childId ?? autoId;
  const content = child
    ? cloneElement(child as React.ReactElement<{ id?: string }>, { id })
    : children;
  return (
    <div className="block">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {content}
    </div>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode; pending?: boolean }) {
  const status = useFormStatus();
  const pending = status.pending;
  return (
    <button type="submit" disabled={pending} className={primaryButtonClass}>
      {pending ? "Menyimpan..." : children}
    </button>
  );
}

export function ErrorText({ message }: { message?: string | null }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!message) return;
    ref.current?.scrollIntoView({ block: "start" });
  }, [message]);
  if (!message) return null;
  return (
    <p ref={ref} className="scroll-mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-100">
      {message}
    </p>
  );
}

export function StatusRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-1.5">{children}</div>;
}

export function Badge({ active }: { active: boolean }) {
  return <StatusBadge tone={active ? "green" : "rose"}>{active ? "Aktif" : "Nonaktif"}</StatusBadge>;
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function ListSummary({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-sm text-slate-500">{children}</p>;
}

export function MetaGrid({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="panel grid overflow-hidden sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="border-b border-slate-100 px-5 py-4 sm:[&:nth-child(odd)]:border-r">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Toast({ message }: { message: string }) {
  return (
    <div className="pointer-events-none fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom))] right-4 z-[70] max-w-sm rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg lg:bottom-4">
      {message}
    </div>
  );
}
