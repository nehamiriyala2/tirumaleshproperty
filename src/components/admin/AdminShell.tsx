"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { ShellEnquiry, ShellLogo, ShellVenture } from "@/lib/admin-queries";
import CommandPalette from "./CommandPalette";
import Sidebar, { type ShellAdmin } from "./Sidebar";
import Topbar from "./Topbar";

/* ---------------------------------------------------------------- collapse preference (localStorage) */

const KEY = "td-admin-sidebar-collapsed";
const listeners = new Set<() => void>();
let collapsedPref: boolean | null = null;

function readPref(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      collapsedPref = readPref();
      cb();
    }
  };
  listeners.add(cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
const getSnapshot = () => (collapsedPref ??= readPref());
/** Server render and hydration always use the expanded sidebar, so markup matches; the stored preference applies right after. */
const getServerSnapshot = () => false;
function setPref(v: boolean) {
  collapsedPref = v;
  try {
    window.localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* private mode / blocked storage: keep the in-memory value */
  }
  listeners.forEach((l) => l());
}

/* ---------------------------------------------------------------- shell */

export default function AdminShell({
  admin,
  logo,
  companyName,
  newEnquiries,
  latestNew,
  ventures,
  children,
}: {
  admin: ShellAdmin;
  logo: ShellLogo;
  companyName: string;
  newEnquiries: number;
  latestNew: ShellEnquiry[];
  ventures: ShellVenture[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);

  // Close the drawer / palette when the route changes.
  useEffect(() => {
    setDrawer(false);
    setPalette(false);
  }, [pathname]);

  // Ctrl/Cmd+K toggles the command palette from anywhere in the admin.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDrawer(false);
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closePalette = useCallback(() => setPalette(false), []);
  const shared = { pathname, admin, logo, companyName, newEnquiries };

  return (
    <div
      className="admin-ui min-h-dvh font-sans text-[15px] antialiased"
      style={{ "--admin-sidebar-w": collapsed ? "72px" : "264px" } as CSSProperties}
    >
      <a
        href="#admin-main"
        className="sr-only z-50 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside
        aria-label="Sidebar"
        className="fixed inset-y-0 left-0 z-30 hidden w-[var(--admin-sidebar-w)] overflow-hidden border-r border-white/10 transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block"
      >
        <Sidebar {...shared} collapsed={collapsed} onToggle={() => setPref(!collapsed)} />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <MobileDrawer onClose={() => setDrawer(false)}>
          <Sidebar {...shared} collapsed={false} onClose={() => setDrawer(false)} />
        </MobileDrawer>
      )}

      <div className="transition-[padding] duration-200 ease-out motion-reduce:transition-none lg:pl-[var(--admin-sidebar-w)]">
        <Topbar
          {...shared}
          ventures={ventures}
          latestNew={latestNew}
          menuOpen={drawer}
          onOpenMenu={() => setDrawer(true)}
          onOpenPalette={() => setPalette(true)}
        />
        <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[1440px] px-4 py-6 focus:outline-none sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {palette && <CommandPalette ventures={ventures} onClose={closePalette} />}
    </div>
  );
}

/** Off-canvas drawer on a modal <dialog>: focus is trapped, Esc closes, page scroll is locked. */
function MobileDrawer({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    d.showModal();
    d.querySelector<HTMLElement>("[aria-current=page]")?.focus();
    const onCancel = (e: Event) => {
      e.preventDefault();
      onCloseRef.current();
    };
    // Close on desktop resize so the drawer never lingers next to the sidebar.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && onCloseRef.current();
    mq.addEventListener("change", onMq);
    d.addEventListener("cancel", onCancel);
    return () => {
      d.removeEventListener("cancel", onCancel);
      mq.removeEventListener("change", onMq);
      document.body.style.overflow = overflow;
      if (d.open) d.close();
      prev?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      id="admin-drawer"
      aria-label="Admin menu"
      className="admin-drawer-in fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[288px] max-w-[85vw] border-r border-white/10 bg-sidebar-from p-0 shadow-admin-lift backdrop:bg-brand-navy/40 lg:hidden"
      onMouseDown={(e) => {
        if (e.target === ref.current) onCloseRef.current();
      }}
    >
      {children}
    </dialog>
  );
}
