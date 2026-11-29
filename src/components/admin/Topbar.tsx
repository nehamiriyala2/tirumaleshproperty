"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Bell, ChevronRight, ExternalLink, Inbox, LogOut, Menu, Plus, Search, Settings } from "lucide-react";
import { logout } from "@/actions/auth";
import type { ShellEnquiry, ShellVenture } from "@/lib/admin-queries";
import { GuardedLink, confirmLeave } from "./dirty";
import { NAV_ITEMS, initials, isActivePath, timeAgo } from "./nav";
import type { ShellAdmin } from "./Sidebar";
import { btn, cx } from "./ui";

type Crumb = { label: string; href?: string };

function crumbsFor(pathname: string, ventures: ShellVenture[]): Crumb[] {
  const item = [...NAV_ITEMS].sort((a, b) => b.href.length - a.href.length).find((n) => isActivePath(pathname, n.href));
  if (!item) return [{ label: "Admin" }];
  if (pathname === item.href) return [{ label: item.label }];
  const rest = pathname.slice(item.href.length + 1).split("/")[0];
  if (item.href === "/admin/ventures") {
    if (rest === "new") return [{ label: item.label, href: item.href }, { label: "New venture" }];
    const v = ventures.find((x) => String(x.id) === rest);
    return [{ label: item.label, href: item.href }, { label: v?.name ?? "Edit venture" }];
  }
  return [{ label: item.label, href: item.href }, { label: rest }];
}

const subscribeNoop = () => () => {};
/** "⌘K" on Apple devices, "Ctrl K" elsewhere (server render: "Ctrl K"). */
function useShortcutLabel() {
  return useSyncExternalStore(
    subscribeNoop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => "Ctrl K",
  );
}

export default function Topbar({
  pathname,
  admin,
  ventures,
  newEnquiries,
  latestNew,
  onOpenMenu,
  onOpenPalette,
  menuOpen,
}: {
  pathname: string;
  admin: ShellAdmin;
  ventures: ShellVenture[];
  newEnquiries: number;
  latestNew: ShellEnquiry[];
  onOpenMenu: () => void;
  onOpenPalette: () => void;
  menuOpen: boolean;
}) {
  const crumbs = crumbsFor(pathname, ventures);
  const shortcut = useShortcutLabel();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-admin-border bg-admin-surface/95 px-4 backdrop-blur sm:gap-3 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="admin-drawer"
        className="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-lg text-admin-ink-2 hover:bg-admin-hover hover:text-admin-ink lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 shrink">
        <ol className="flex min-w-0 items-center gap-1 text-sm">
          {crumbs.map((c, i) => (
            <li key={i} className={cx("min-w-0 items-center gap-1", i < crumbs.length - 1 ? "hidden sm:flex" : "flex")}>
              {i > 0 && <ChevronRight className="size-4 shrink-0 text-admin-muted" aria-hidden />}
              {c.href ? (
                <GuardedLink href={c.href} className="truncate font-medium text-admin-ink-2 hover:text-admin-ink hover:underline">
                  {c.label}
                </GuardedLink>
              ) : (
                <span aria-current="page" className="truncate font-semibold text-admin-ink">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Global search → command palette */}
      <div className="flex flex-1 justify-end md:justify-center">
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Search ventures, plots, enquiries"
          aria-keyshortcuts="Control+K Meta+K"
          className="hidden h-10 w-full max-w-md items-center gap-2 rounded-xl border border-admin-border bg-admin-bg px-3 text-left text-sm text-admin-muted transition duration-150 hover:border-admin-border-strong hover:bg-admin-surface md:flex"
        >
          <Search className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate">Search ventures, plots, enquiries…</span>
          <kbd className="rounded-md border border-admin-border bg-admin-surface px-1.5 py-0.5 font-sans text-[11px] font-semibold text-admin-ink-2">
            {shortcut}
          </kbd>
        </button>
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Search"
          className="flex size-10 items-center justify-center rounded-lg text-admin-ink-2 hover:bg-admin-hover hover:text-admin-ink md:hidden"
        >
          <Search className="size-5" aria-hidden />
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <div className="hidden sm:block">
          <GuardedLink href="/admin/ventures/new" className={btn.gold}>
            <Plus className="size-4" aria-hidden /> <span className="hidden xl:inline">Add venture</span>
            <span className="sr-only xl:hidden">Add venture</span>
          </GuardedLink>
        </div>
        <NotificationBell count={newEnquiries} items={latestNew} />
        <UserMenu admin={admin} />
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- dropdown */

/** Small accessible menu button: outside click / Esc close, arrow keys move between items. */
function Dropdown({
  label,
  button,
  children,
  width = "w-80",
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  width?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = `dd-${label.replace(/\W+/g, "-").toLowerCase()}`;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = () => Array.from(panel.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
  const focusItem = (i: number) => {
    const list = items();
    if (list.length) list[(i + list.length) % list.length].focus();
  };
  const onPanelKey = (e: ReactKeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 };
    if (e.key in moves) {
      e.preventDefault();
      focusItem(moves[e.key]);
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => focusItem(0));
          }
        }}
        className={cx(
          "relative flex size-10 items-center justify-center rounded-xl text-admin-ink-2 transition duration-150 hover:bg-admin-hover hover:text-admin-ink",
          open && "bg-admin-hover text-admin-ink",
        )}
      >
        {button}
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={onPanelKey}
          className={cx(
            "admin-pop absolute right-0 top-full z-40 mt-2 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-admin-border bg-admin-surface shadow-admin-lift",
            width,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

const menuItemCls =
  "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-admin-ink transition duration-150 hover:bg-admin-hover focus-visible:bg-admin-hover focus-visible:outline-none";

function NotificationBell({ count, items }: { count: number; items: ShellEnquiry[] }) {
  return (
    <Dropdown
      label={count ? `Notifications: ${count} new enquir${count === 1 ? "y" : "ies"}` : "Notifications"}
      button={
        <>
          <Bell className="size-5" aria-hidden />
          {count > 0 && (
            <span className="absolute right-1 top-1 flex min-w-[18px] items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold leading-[18px] tabular-nums text-brand-navy ring-2 ring-admin-surface">
              {count > 99 ? "99+" : count}
            </span>
          )}
        </>
      }
    >
      {(close) => (
        <>
          <div className="flex items-center justify-between border-b border-admin-border px-4 py-3">
            <p className="text-sm font-semibold text-admin-ink">New enquiries</p>
            {count > 0 && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-xs font-bold tabular-nums text-warning-ink">{count} new</span>}
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Inbox className="mx-auto size-6 text-admin-muted" aria-hidden />
              <p className="mt-2 text-sm font-medium text-admin-ink">You&apos;re all caught up</p>
              <p className="text-xs text-admin-ink-2">New website enquiries will show up here.</p>
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {items.map((e) => (
                <li key={e.id}>
                  <GuardedLink role="menuitem" href={`/admin/enquiries?open=${e.id}`} onClick={close} className={cx(menuItemCls, "items-start")}>
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-gold" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{e.name}</span>
                      <span className="block truncate text-xs text-admin-ink-2">
                        {e.ventureName ?? "General enquiry"} · {e.phone}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-admin-muted">{timeAgo(e.createdAt)}</span>
                  </GuardedLink>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-admin-border">
            <GuardedLink role="menuitem" href="/admin/enquiries" onClick={close} className={cx(menuItemCls, "justify-center font-semibold text-brand-navy")}>
              View all enquiries
            </GuardedLink>
          </div>
        </>
      )}
    </Dropdown>
  );
}

function UserMenu({ admin }: { admin: ShellAdmin }) {
  return (
    <Dropdown
      label="Account menu"
      width="w-72"
      button={
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-navy text-xs font-bold text-white" aria-hidden>
          {initials(admin.name || admin.email)}
        </span>
      }
    >
      {(close) => (
        <>
          <div className="border-b border-admin-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-admin-ink">{admin.name}</p>
            <p className="truncate text-xs text-admin-ink-2" title={admin.email}>
              {admin.email}
            </p>
          </div>
          <div className="py-1">
            <a role="menuitem" href="/" target="_blank" rel="noopener noreferrer" onClick={close} className={menuItemCls}>
              <ExternalLink className="size-4 text-admin-muted" aria-hidden /> View site<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <GuardedLink role="menuitem" href="/admin/settings" onClick={close} className={menuItemCls}>
              <Settings className="size-4 text-admin-muted" aria-hidden /> Settings
            </GuardedLink>
          </div>
          <form action={logout} className="border-t border-admin-border py-1" onSubmit={(e) => !confirmLeave() && e.preventDefault()}>
            <button type="submit" role="menuitem" className={cx(menuItemCls, "text-danger-ink hover:bg-danger-soft focus-visible:bg-danger-soft")}>
              <LogOut className="size-4" aria-hidden /> Log out
            </button>
          </form>
        </>
      )}
    </Dropdown>
  );
}
