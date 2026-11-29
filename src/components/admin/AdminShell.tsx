"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Building,
  ExternalLink,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { logout } from "@/actions/auth";
import { GuardedLink } from "./dirty";
import { cx } from "./ui";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/ventures", label: "Ventures", Icon: Building },
  { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox, badge: true },
  { href: "/admin/gallery", label: "Gallery", Icon: Images },
  { href: "/admin/locations", label: "Locations", Icon: MapPinned },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export default function AdminShell({ email, newEnquiries, children }: { email: string; newEnquiries: number; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-4 py-5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-gold-500 font-display text-lg font-bold text-navy-950">T</span>
        <span className="leading-tight">
          <span className="block text-sm font-bold text-white">Tirumalesh</span>
          <span className="block text-xs text-navy-200">Admin panel</span>
        </span>
      </div>
      <ul className="flex-1 space-y-0.5 px-2">
        {NAV.map(({ href, label, Icon, badge }) => (
          <li key={href}>
            <GuardedLink
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-gold-400",
                active(href) ? "bg-white/10 text-white" : "text-navy-100/80 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className={cx("size-4.5", active(href) ? "text-gold-400" : "")} aria-hidden />
              <span className="flex-1">{label}</span>
              {badge && newEnquiries > 0 && (
                <span className="rounded-full bg-gold-500 px-2 py-0.5 text-xs font-bold text-navy-950" aria-label={`${newEnquiries} new`}>
                  {newEnquiries}
                </span>
              )}
            </GuardedLink>
          </li>
        ))}
        <li className="pt-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-100/80 transition hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="size-4.5" aria-hidden /> View site
          </a>
        </li>
      </ul>
      <div className="border-t border-white/10 p-4">
        <p className="truncate text-xs text-navy-200" title={email}>
          Signed in as
          <span className="block truncate text-sm font-medium text-white">{email}</span>
        </p>
        <form action={logout} className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <LogOut className="size-4" aria-hidden /> Log out
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-slate-50 font-sans text-slate-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 bg-navy-950 lg:block">{nav}</aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <span className="text-sm font-bold text-navy-950">Tirumalesh Admin</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-drawer"
          className="flex size-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
        >
          <Menu className="size-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside id="admin-drawer" className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-navy-950 shadow-xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 flex size-9 items-center justify-center rounded-lg text-white hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}

      <main id="admin-main" className="lg:pl-60">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
