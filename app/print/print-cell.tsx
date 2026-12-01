import type { ReactNode } from "react";

/** Inner wrapper keeps empty padded rows tall enough for print borders. */
export function PrintCell({ children, align }: { children?: ReactNode; align?: "right" }) {
  const content = children === null || children === undefined || children === "" ? "\u00A0" : children;
  return <div className={align === "right" ? "print-cell right" : "print-cell"}>{content}</div>;
}
