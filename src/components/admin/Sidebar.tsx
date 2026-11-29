"use client";

import Image from "next/image";
import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { logout } from "@/actions/auth";
import type { ShellLogo } from "@/lib/admin-queries";
import { GuardedLink, confirmLeave } from "./dirty";
import { NAV_GROUPS, initials, isActivePath } from "./nav";
import { cx } from "./ui";

export type ShellAdmin = { name: string; email: string };

/** Navy brand sidebar (desktop rail and mobile drawer). The rest of the admin stays bright. */
export default function Sidebar({
  pathname,
  collapsed,
  onToggle,
  onClose,
  admin,
  logo,
  companyName,
  newEnquiries,
}: {
  pathname: string;
  /** Icon rail (desktop only). */
  collapsed: boolean;
  /** Desktop: collapse / expand. */
  onToggle?: () => void;
  /** Mobile drawer: close button. */
  onClose?: () => void;
  admin: ShellAdmin;
  logo: ShellLogo;
  companyName: string;
  newEnquiries: number;
}) {
  const remote = /^https?:\/\//.test(logo.src) && !logo.src.startsWith("https://res.cloudinary.com/");
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold";

  return (
    <div className="flex h-full w-full flex-col bg-gradient-to-b from-sidebar-from to-sidebar-to text-white">
      {/* Brand: the navy logo artwork sits on a white badge */}
      <div className={cx("flex shrink-0 gap-2", collapsed ? "flex-col items-center px-2 pb-2 pt-4" : "items-start px-4 pb-2 pt-3")}>
        <GuardedLink
          href="/admin"
          aria-label={`${companyName} admin dashboard`}
          className={cx("block rounded-xl", focus, collapsed ? "" : "min-w-0 flex-1")}
        >
          {collapsed ? (
            logo.custom ? (
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gold text-sm font-bold text-brand-navy">
                {initials(companyName)}
              </span>
            ) : (
              <span className="flex size-10 items-center justify-center rounded-xl bg-white shadow-sm">
                <Image src="/images/logo-mark.png" alt="" width={1204} height={360} priority className="h-[11px] w-[37px] object-contain" />
              </span>
            )
          ) : (
            <>
              <span className="flex h-11 w-[104px] items-center justify-center rounded-xl bg-white px-2 py-1 shadow-sm">
                <Image
                  src={logo.src}
                  alt={companyName}
                  width={logo.width}
                  height={logo.height}
                  priority
                  unoptimized={remote}
                  className="h-full w-auto max-w-full object-contain"
                />
              </span>
              <span className="mt-1.5 block text-[10px] font-semibold uppercase leading-4 tracking-[0.16em] text-brand-gold">Admin Panel</span>
            </>
          )}
        </GuardedLink>
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cx(
              "flex size-8 shrink-0 items-center justify-center rounded-lg text-white/70 transition duration-150 hover:bg-white/10 hover:text-white",
              focus,
              collapsed && "mt-1",
            )}
          >
            {collapsed ? <PanelLeftOpen className="size-[18px]" aria-hidden /> : <PanelLeftClose className="size-[18px]" aria-hidden />}
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={cx("flex size-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white", focus)}
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>

      {/* Navigation — sized to fit without scrolling at ≥ 720px height; thin scrollbar below that */}
      <nav aria-label="Admin" className="admin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-1.5">
        {NAV_GROUPS.map((g, gi) => (
          <div key={g.label} className={gi ? "mt-2.5" : ""}>
            {collapsed ? (
              gi > 0 && <div className="mx-2 mb-2 border-t border-white/10" aria-hidden />
            ) : (
              <p className="mb-0.5 px-3 text-[11px] font-semibold uppercase leading-5 tracking-[0.12em] text-white/50">{g.label}</p>
            )}
            <ul className="space-y-0.5">
              {g.items.map(({ href, label, Icon, badge }) => {
                const active = isActivePath(pathname, href);
                const count = badge === "enquiries" ? newEnquiries : 0;
                return (
                  <li key={href}>
                    <GuardedLink
                      href={href}
                      aria-current={active ? "page" : undefined}
                      aria-label={collapsed ? (count ? `${label}, ${count} new` : label) : undefined}
                      title={collapsed ? label : undefined}
                      className={cx(
                        "relative flex h-[38px] items-center gap-3 rounded-xl text-sm transition duration-150",
                        focus,
                        collapsed ? "justify-center" : "px-3",
                        active
                          ? "bg-white/10 font-semibold text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-brand-gold"
                          : "font-medium text-white/80 hover:bg-white/[0.07] hover:text-white",
                      )}
                    >
                      <Icon className={cx("size-[18px] shrink-0", active ? "text-brand-gold" : "text-white/70")} aria-hidden />
                      {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
                      {count > 0 &&
                        (collapsed ? (
                          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-brand-gold ring-2 ring-sidebar-from" aria-hidden />
                        ) : (
                          <span className="rounded-full bg-brand-gold px-2 py-0.5 text-xs font-bold tabular-nums text-brand-navy" aria-label={`${count} new`}>
                            {count}
                          </span>
                        ))}
                    </GuardedLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* View site + user card. pb-14 (56px) keeps the Next.js dev indicator clear of the logout button. */}
      <div className={cx("shrink-0 space-y-2 border-t border-white/10 pb-14 pt-2.5", collapsed ? "px-3" : "px-3")}>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={collapsed ? "View live site (opens in a new tab)" : undefined}
          title={collapsed ? "View live site" : undefined}
          className={cx(
            "flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/25 text-sm font-semibold text-white transition duration-150 hover:bg-white/10",
            focus,
            !collapsed && "px-3",
          )}
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden />
          {!collapsed && (
            <>
              View live site<span className="sr-only"> (opens in a new tab)</span>
            </>
          )}
        </a>

        <div className={cx("flex items-center gap-2.5 rounded-xl bg-white/5", collapsed ? "flex-col p-1.5" : "p-1.5")}>
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-gold text-sm font-bold text-brand-navy"
            title={collapsed ? `${admin.name} · ${admin.email}` : undefined}
            aria-hidden
          >
            {initials(admin.name || admin.email)}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-semibold text-white">{admin.name}</span>
              <span className="block truncate text-xs text-white/70" title={admin.email}>
                {admin.email}
              </span>
            </span>
          )}
          <form action={logout} className="shrink-0" onSubmit={(e) => !confirmLeave() && e.preventDefault()}>
            <button
              type="submit"
              aria-label="Log out"
              title="Log out"
              className={cx("flex size-9 items-center justify-center rounded-lg text-white transition duration-150 hover:bg-white/15", focus)}
            >
              <LogOut className="size-[18px]" aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
