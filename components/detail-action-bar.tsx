"use client";

import { ActionMenu } from "@/components/action-menu";

export const printActionLabel = "Cetak";

export type DetailActionPlace = "header" | "sticky";

const controlSize =
  "[&_a]:min-h-10 [&_button]:min-h-10 [&_a]:whitespace-nowrap [&_button]:whitespace-nowrap";
const growSlot = `min-w-0 flex-1 overflow-hidden ${controlSize} [&_a]:w-full [&_a]:min-w-0 [&_a]:overflow-hidden [&_button]:w-full [&_button]:min-w-0 [&_button]:overflow-hidden`;
const shrinkSlot = `shrink-0 ${controlSize}`;

// Phone bar: py-2 + 2.5rem control, placed with .above-tabbar (3.5rem + safe area) so it sits on the tab bar.
// The shell already pads 5.5rem + safe area; pb-24 keeps the last line above that one-row bar.
export const detailActionPageClass = "space-y-5 pb-24 lg:pb-0";

export function DetailActionBar({
  place,
  primary,
  secondary,
  danger,
  menu,
}: {
  place: DetailActionPlace;
  primary?: React.ReactNode;
  secondary?: React.ReactNode;
  danger?: React.ReactNode;
  menu?: React.ReactNode;
}) {
  if (place === "header") {
    return (
      <div className={`hidden shrink-0 items-center gap-2 lg:flex ${controlSize}`}>
        {primary ? (
          <div key="primary" className={shrinkSlot}>
            {primary}
          </div>
        ) : null}
        {secondary ? (
          <div key="secondary" className={shrinkSlot}>
            {secondary}
          </div>
        ) : null}
        {danger ? (
          <div key="danger" className={shrinkSlot}>
            {danger}
          </div>
        ) : null}
        {menu ? <ActionMenu key="menu" placement="down">{menu}</ActionMenu> : null}
      </div>
    );
  }

  return (
    <div className="above-tabbar fixed inset-x-0 z-30 border-t border-slate-200 bg-white px-4 py-2 shadow-lg lg:hidden">
      <div className="flex min-w-0 items-center gap-2">
        {primary ? <div className={growSlot}>{primary}</div> : null}
        {secondary ? <div className={primary ? shrinkSlot : growSlot}>{secondary}</div> : null}
        {danger ? <div className={shrinkSlot}>{danger}</div> : null}
        {menu ? <ActionMenu placement="up">{menu}</ActionMenu> : null}
      </div>
    </div>
  );
}
