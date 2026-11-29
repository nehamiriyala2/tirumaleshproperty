"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Building2, CornerDownLeft, Inbox, LandPlot, Plus, Search, type LucideIcon } from "lucide-react";
import type { ShellVenture } from "@/lib/admin-queries";
import { confirmLeave } from "./dirty";
import { NAV_ITEMS } from "./nav";
import { cx } from "./ui";

type Item = { id: string; group: string; label: string; hint?: string; href: string; Icon: LucideIcon; keywords?: string };

const MAX_VENTURES = 8;

/**
 * Ctrl/Cmd+K command palette: jump to pages, create a venture, open a venture by name, or search
 * plots / enquiries. Combobox + listbox pattern; focus stays in the input (Tab is trapped), Esc closes.
 */
export default function CommandPalette({ ventures, onClose }: { ventures: ShellVenture[]; onClose: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const uid = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const prev = document.activeElement as HTMLElement | null;
    d.showModal();
    input.current?.focus();
    const onCancel = (e: Event) => {
      e.preventDefault();
      onCloseRef.current();
    };
    d.addEventListener("cancel", onCancel);
    return () => {
      d.removeEventListener("cancel", onCancel);
      if (d.open) d.close();
      prev?.focus?.();
    };
  }, []);

  const items = useMemo<Item[]>(() => {
    const s = q.trim().toLowerCase();
    const match = (it: Item) => !s || `${it.label} ${it.hint ?? ""} ${it.keywords ?? ""}`.toLowerCase().includes(s);
    const actions: Item[] = [
      { id: "new-venture", group: "Actions", label: "Create venture", href: "/admin/ventures/new", Icon: Plus, keywords: "add new venture" },
      { id: "new-enquiries", group: "Actions", label: "View new enquiries", href: "/admin/enquiries?status=NEW", Icon: Inbox, keywords: "leads" },
    ];
    const pages: Item[] = NAV_ITEMS.map((n) => ({ id: `page-${n.href}`, group: "Pages", label: n.label, href: n.href, Icon: n.Icon, keywords: n.keywords }));
    const vents: Item[] = ventures.map((v) => ({
      id: `venture-${v.id}`,
      group: "Ventures",
      label: v.name,
      hint: [v.location, v.status === "DRAFT" ? "Draft" : null].filter(Boolean).join(" · ") || undefined,
      href: `/admin/ventures/${v.id}`,
      Icon: Building2,
    }));
    const out = [...actions.filter(match), ...pages.filter(match), ...vents.filter(match).slice(0, s ? 20 : MAX_VENTURES)];
    if (s) {
      const enc = encodeURIComponent(q.trim());
      out.push(
        { id: "search-plots", group: "Search", label: `Search plots for “${q.trim()}”`, href: `/admin/plots?q=${enc}`, Icon: LandPlot },
        { id: "search-enquiries", group: "Search", label: `Search enquiries for “${q.trim()}”`, href: `/admin/enquiries?q=${enc}`, Icon: Inbox },
      );
    }
    return out;
  }, [q, ventures]);

  const current = Math.min(active, Math.max(0, items.length - 1));

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${current}"]`)?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const go = (it: Item | undefined) => {
    if (!it || !confirmLeave()) return;
    onCloseRef.current();
    router.push(it.href);
  };

  const optionId = (i: number) => `${uid}-opt-${i}`;
  let lastGroup = "";

  return (
    <dialog
      ref={ref}
      aria-label="Command palette"
      className="admin-pop mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-admin-border bg-admin-surface p-0 text-admin-ink shadow-admin-lift backdrop:bg-brand-navy/40 backdrop:backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === ref.current) onCloseRef.current();
      }}
    >
      <div className="flex items-center gap-3 border-b border-admin-border px-4">
        <Search className="size-5 shrink-0 text-admin-muted" aria-hidden />
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((current + 1) % Math.max(1, items.length));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((current - 1 + items.length) % Math.max(1, items.length));
            } else if (e.key === "Home" && e.ctrlKey) {
              setActive(0);
            } else if (e.key === "End" && e.ctrlKey) {
              setActive(items.length - 1);
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(items[current]);
            } else if (e.key === "Tab") {
              e.preventDefault(); // keep focus inside the palette
            }
          }}
          role="combobox"
          aria-expanded
          aria-controls={`${uid}-list`}
          aria-activedescendant={items.length ? optionId(current) : undefined}
          aria-autocomplete="list"
          aria-label="Search pages, ventures, plots and enquiries"
          placeholder="Search ventures, plots, enquiries…"
          className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-admin-ink placeholder:text-admin-muted focus:outline-none"
          autoComplete="off"
          spellCheck={false}
        />
        <kbd className="hidden rounded-md border border-admin-border px-1.5 py-0.5 font-sans text-[11px] font-semibold text-admin-ink-2 sm:block">Esc</kbd>
      </div>

      <ul ref={listRef} id={`${uid}-list`} role="listbox" aria-label="Results" className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
        {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-admin-ink-2">No results for “{q}”.</li>}
        {items.map((it, i) => {
          const header = it.group !== lastGroup;
          lastGroup = it.group;
          return (
            <li key={it.id} role="presentation">
              {header && (
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-admin-muted" aria-hidden>
                  {it.group}
                </p>
              )}
              <div
                id={optionId(i)}
                role="option"
                aria-selected={i === current}
                data-index={i}
                onMouseMove={() => i !== current && setActive(i)}
                onClick={() => go(it)}
                className={cx(
                  "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-100",
                  i === current ? "bg-gold-soft text-brand-navy" : "text-admin-ink",
                )}
              >
                <it.Icon className={cx("size-4 shrink-0", i === current ? "text-brand-navy" : "text-admin-muted")} aria-hidden />
                <span className="min-w-0 flex-1 truncate font-medium">{it.label}</span>
                {it.hint && <span className="hidden shrink-0 text-xs text-admin-ink-2 sm:inline">{it.hint}</span>}
                {i === current && <CornerDownLeft className="size-4 shrink-0 text-admin-muted" aria-hidden />}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center gap-4 border-t border-admin-border bg-admin-bg px-4 py-2 text-xs text-admin-ink-2">
        <span>
          <kbd className="font-sans font-semibold">↑</kbd> <kbd className="font-sans font-semibold">↓</kbd> to move
        </span>
        <span>
          <kbd className="font-sans font-semibold">Enter</kbd> to open
        </span>
        <span>
          <kbd className="font-sans font-semibold">Esc</kbd> to close
        </span>
      </div>
    </dialog>
  );
}
