"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";

export const actionMenuLabel = "Tindakan lain";

export const actionMenuItemClass =
  "flex min-h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/30";

export const actionMenuDangerClass =
  "flex min-h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200";

const triggerClass =
  "relative z-50 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/30";

const tabStopSelector =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function nextTabStop(trigger: HTMLElement, menu: HTMLElement): HTMLElement | null {
  const stops = Array.from(document.querySelectorAll<HTMLElement>(tabStopSelector)).filter((el) => {
    if (menu.contains(el) || el.tabIndex < 0) return false;
    if (el.closest("[hidden]")) return false;
    if (el.getAttribute("aria-hidden") === "true") return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  });
  const index = stops.indexOf(trigger);
  if (index < 0) return null;
  return stops[index + 1] ?? null;
}

type MenuCoords = {
  right: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
};

function placeMenu(button: HTMLButtonElement, placement: "down" | "up"): MenuCoords | null {
  const rect = button.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const width = Math.min(224, window.innerWidth - 32);
  const alignRight = window.innerWidth - rect.right;
  const right = Math.min(Math.max(8, alignRight), Math.max(8, window.innerWidth - width - 8));
  const spaceBelow = window.innerHeight - rect.bottom - 8;
  const spaceAbove = rect.top - 8;
  const openUp = placement === "up" || (spaceBelow < 160 && spaceAbove > spaceBelow);
  const space = openUp ? spaceAbove : spaceBelow;
  const maxHeight = Math.min(320, Math.max(0, space));
  if (openUp) {
    return { right, width, maxHeight, bottom: window.innerHeight - rect.top + 4 };
  }
  return { right, width, maxHeight, top: rect.bottom + 4 };
}

export function ActionMenu({
  label = actionMenuLabel,
  placement = "down",
  children,
}: {
  label?: string;
  placement?: "down" | "up";
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fromKeyboard = useRef(false);
  const focusEdge = useRef<"first" | "last">("first");
  const menuId = useId();

  function menuItems() {
    return Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  }

  function focusMenuItem(edge: "first" | "last") {
    const items = menuItems();
    if (items.length === 0) return;
    items[edge === "last" ? items.length - 1 : 0]?.focus();
  }

  function close(restoreFocus: boolean) {
    setOpen(false);
    setCoords(null);
    if (restoreFocus) buttonRef.current?.focus();
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (!buttonRef.current) return;
    let alive = true;
    function place() {
      if (!alive || !buttonRef.current) return;
      setCoords(placeMenu(buttonRef.current, placement));
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      alive = false;
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, placement]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setCoords(null);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const trigger = buttonRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu || menu.hasAttribute("hidden")) return;
      const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
      const active = document.activeElement;
      const onTrigger = active === trigger;
      const itemIndex = items.findIndex((item) => item === active);
      if (!onTrigger && itemIndex < 0) return;

      if (onTrigger && event.shiftKey) {
        setOpen(false);
        setCoords(null);
        return;
      }
      if (onTrigger) {
        if (items.length === 0) return;
        event.preventDefault();
        items[0]?.focus();
        return;
      }

      const leavingForward = !event.shiftKey && itemIndex === items.length - 1;
      const leavingBackward = event.shiftKey && itemIndex === 0;
      if (!leavingForward && !leavingBackward) return;
      event.preventDefault();
      setOpen(false);
      setCoords(null);
      if (leavingBackward) {
        trigger.focus();
        return;
      }
      (nextTabStop(trigger, menu) ?? trigger).focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || !coords || !fromKeyboard.current) return;
    fromKeyboard.current = false;
    const items = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    if (!items || items.length === 0) return;
    items[focusEdge.current === "last" ? items.length - 1 : 0]?.focus();
  }, [open, coords]);

  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    if (items.length === 0) return;
    event.preventDefault();
    const current = items.findIndex((item) => item === document.activeElement);
    let next = 0;
    if (event.key === "ArrowDown") next = current < 0 ? 0 : (current + 1) % items.length;
    else if (event.key === "ArrowUp") next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length;
    else if (event.key === "End") next = items.length - 1;
    items[next]?.focus();
  }

  const visible = open && coords !== null;
  const menu = (
    <>
      {visible && coords ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Tutup menu"
          className="fixed inset-0 z-40 cursor-default bg-transparent"
          onClick={() => close(true)}
        />
      ) : null}
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label={label}
        aria-hidden={!visible}
        hidden={!visible}
        onKeyDown={onMenuKeyDown}
        onClickCapture={() => close(false)}
        style={
          coords
            ? {
                right: coords.right,
                width: coords.width,
                maxHeight: coords.maxHeight,
                top: coords.top,
                bottom: coords.bottom,
              }
            : undefined
        }
        className={
          visible
            ? "fixed z-50 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
            : "hidden"
        }
      >
        {children}
      </div>
    </>
  );

  return (
    <div className="relative" onClick={(event) => event.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        className={triggerClass}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        onClick={() => {
          if (open) close(false);
          else setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const edge = event.key === "ArrowUp" ? "last" : "first";
            focusEdge.current = edge;
            if (visible) {
              focusMenuItem(edge);
              return;
            }
            fromKeyboard.current = true;
            setOpen(true);
            return;
          }
          if ((event.key === "Enter" || event.key === " ") && !open) {
            focusEdge.current = "first";
            fromKeyboard.current = true;
          }
        }}
      >
        <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
      </button>
      {mounted ? createPortal(menu, document.body) : null}
    </div>
  );
}

export function ActionMenuLink({
  href,
  children,
  destructive = false,
}: {
  href: string;
  children: React.ReactNode;
  destructive?: boolean;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className={destructive ? actionMenuDangerClass : actionMenuItemClass}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </Link>
  );
}

export function ActionMenuForm({
  action,
  children,
  destructive = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  children: React.ReactNode;
  destructive?: boolean;
}) {
  return (
    <form action={action}>
      <button type="submit" role="menuitem" className={destructive ? actionMenuDangerClass : actionMenuItemClass}>
        {children}
      </button>
    </form>
  );
}
