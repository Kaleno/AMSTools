import Link from "next/link";

export function ListCard({
  href,
  label,
  menu,
  children,
  footer,
}: {
  href: string;
  label: string;
  menu: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="panel relative min-w-0 p-4">
      <Link
        href={href}
        aria-label={label}
        className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-steel/40"
      />
      <div className="relative z-10 flex items-start gap-3">
        <div className="pointer-events-none min-w-0 flex-1">{children}</div>
        <div className="pointer-events-auto shrink-0">{menu}</div>
      </div>
      {footer ? <div className="pointer-events-none relative z-10 mt-2 [&_a]:pointer-events-auto">{footer}</div> : null}
    </div>
  );
}
