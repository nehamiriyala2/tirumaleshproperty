"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Building2, ChevronRight, LandPlot, Search } from "lucide-react";
import { Modal } from "./Confirm";
import { confirmLeave } from "./dirty";
import { btn, cx, inputCls } from "./ui";

export type PickerVenture = { id: number; name: string; status: "DRAFT" | "PUBLISHED"; location?: string | null };

/**
 * "Add plots" action: opens a searchable venture picker, then goes to that venture's Plots tab with
 * the Add plot dialog already open (?tab=plots&add=1).
 */
export function AddPlotsButton({ ventures, variant = "secondary", label = "Add plots" }: { ventures: PickerVenture[]; variant?: keyof typeof btn; label?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? ventures.filter((v) => `${v.name} ${v.location ?? ""}`.toLowerCase().includes(s)) : ventures;
  }, [q, ventures]);

  const pick = (id: number) => {
    if (!confirmLeave()) return;
    setOpen(false);
    router.push(`/admin/ventures/${id}?tab=plots&add=1`);
  };

  return (
    <>
      <button type="button" className={btn[variant]} onClick={() => {
          setQ("");
          setOpen(true);
        }} aria-haspopup="dialog">
        <LandPlot className="size-4" aria-hidden /> {label}
      </button>
      {open && (
        <Modal title="Add plots to which venture?" onClose={() => setOpen(false)} size="sm">
          {ventures.length === 0 ? (
            <p className="text-sm text-admin-ink-2">Create a venture first, then add its plots.</p>
          ) : (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-muted" aria-hidden />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && list[0]) {
                      e.preventDefault();
                      pick(list[0].id);
                    }
                  }}
                  placeholder="Search ventures…"
                  aria-label="Search ventures"
                  className={cx(inputCls, "pl-9")}
                  data-autofocus
                />
              </div>
              <ul className="-mx-1 mt-3 max-h-80 space-y-0.5 overflow-y-auto px-1" aria-label="Ventures">
                {list.map((v) => (
                  <li key={v.id}>
                    <button
                      type="button"
                      onClick={() => pick(v.id)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition duration-150 hover:bg-gold-soft focus-visible:bg-gold-soft focus-visible:outline-none"
                    >
                      <Building2 className="size-4 shrink-0 text-admin-muted" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-admin-ink">{v.name}</span>
                        {(v.location || v.status === "DRAFT") && (
                          <span className="block truncate text-xs text-admin-ink-2">
                            {[v.location, v.status === "DRAFT" ? "Draft" : null].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-admin-muted" aria-hidden />
                    </button>
                  </li>
                ))}
                {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-admin-ink-2">No ventures match “{q}”.</li>}
              </ul>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
