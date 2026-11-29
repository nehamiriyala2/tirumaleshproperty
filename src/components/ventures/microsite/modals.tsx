"use client";

import { useCallback, useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { CircleCheck, Download, LoaderCircle, TriangleAlert } from "lucide-react";
import { enquirySchema } from "@/lib/validation";
import { useT } from "@/lib/i18n/client";
import type { BrochureDTO } from "@/lib/types";
import EnquiryForm, { type VentureOption } from "@/components/enquiry/EnquiryForm";
import Dialog from "./Dialog";

/* ---------------------------------------------------------------- events */

const OPEN_ENQUIRY = "td:open-enquiry";
const OPEN_BROCHURE = "td:open-brochure";

export const openEnquiry = (plot?: string) => window.dispatchEvent(new CustomEvent(OPEN_ENQUIRY, { detail: plot ?? "" }));
export const openBrochure = () => window.dispatchEvent(new Event(OPEN_BROCHURE));

export function EnquireButton({ plot, className, children }: { plot?: string; className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => openEnquiry(plot)}>
      {children}
    </button>
  );
}

export function BrochureButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={openBrochure}>
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- brochure download */

const LEAD_KEY = "td:brochure-lead";

function startDownload(b: BrochureDTO, slug: string) {
  if (b.url.startsWith("/")) {
    const ext = b.url.split("?")[0].split(".").pop() ?? (b.isPdf ? "pdf" : "webp");
    const a = document.createElement("a");
    a.href = b.url;
    a.download = `${slug}-brochure.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    // Cross-origin (Cloudinary): browsers ignore `download`, so open it in a new tab.
    window.open(b.url, "_blank", "noopener,noreferrer");
  }
}

function hasLead(): boolean {
  try {
    return sessionStorage.getItem(LEAD_KEY) === "1";
  } catch {
    return false;
  }
}

function BrochureLeadForm({ venture, brochure, onDone }: { venture: VentureOption; brochure: BrochureDTO; onDone: () => void }) {
  const { t } = useT();
  const uid = useId();
  const pathname = usePathname();
  const [f, setF] = useState({ name: "", phone: "", website: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone", string>>>({});
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" } | { kind: "error"; msg: string }>({ kind: "idle" });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = { ...f, ventureSlug: venture.slug, kind: "enquiry" as const, source: "brochure" as const, sourcePath: pathname };
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errs: typeof errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0];
        if ((k === "name" || k === "phone") && !errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      document.getElementById(`${uid}-${Object.keys(errs)[0] ?? "name"}`)?.focus();
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setState({ kind: "error", msg: data.error ?? t("form.errorGeneric") });
        return;
      }
      try {
        sessionStorage.setItem(LEAD_KEY, "1");
      } catch {}
      setState({ kind: "ok" });
      startDownload(brochure, venture.slug);
    } catch {
      setState({ kind: "error", msg: t("form.errorNetwork") });
    }
  }

  if (state.kind === "ok") {
    return (
      <div role="status" className="flex flex-col items-center py-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CircleCheck className="size-8" aria-hidden />
        </span>
        <p className="mt-4 font-semibold text-navy-950">{t("micro.brochureThanks")}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <a href={brochure.url} target="_blank" rel="noopener noreferrer" className="btn-outline px-5 py-2.5">
            {t("micro.brochureOpen")}
          </a>
          <button type="button" onClick={onDone} className="btn-navy px-5 py-2.5">
            {t("micro.close")}
          </button>
        </div>
      </div>
    );
  }

  const field = (k: "name" | "phone", label: string, extra: Record<string, string>) => (
    <div>
      <label htmlFor={`${uid}-${k}`} className="mb-1.5 block text-sm font-semibold text-navy-950">
        {label} *
      </label>
      <input
        id={`${uid}-${k}`}
        name={k}
        className="field"
        value={f[k]}
        onChange={(e) => {
          setF((s) => ({ ...s, [k]: e.target.value }));
          setErrors((x) => ({ ...x, [k]: undefined }));
        }}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
        required
        {...extra}
      />
      {errors[k] && (
        <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm text-red-700">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {field("name", t("form.name"), { autoComplete: "name" })}
      {field("phone", t("form.phone"), { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "98765 43210" })}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" name="website" value={f.website} onChange={(e) => setF((s) => ({ ...s, website: e.target.value }))} />
        </label>
      </div>
      {state.kind === "error" && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {state.msg}
        </p>
      )}
      <button type="submit" disabled={state.kind === "sending"} className="btn-gold py-3.5 text-[15px]">
        {state.kind === "sending" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
        {state.kind === "sending" ? t("form.sending") : t("micro.downloadBrochure")}
      </button>
      <p className="text-xs text-muted">
        {t("form.consent")}{" "}
        <a href="/privacy-policy" className="underline hover:text-navy-900">
          {t("footer.privacy")}
        </a>
        .
      </p>
    </form>
  );
}

/* ---------------------------------------------------------------- the modals */

/** Rendered once per venture page; opened from any button via openEnquiry()/openBrochure(). */
export default function MicrositeModals({
  venture,
  brochure,
  phone,
  whatsapp,
  companyName,
}: {
  venture: VentureOption;
  brochure: BrochureDTO | null;
  phone: string | null;
  whatsapp: string | null;
  companyName: string;
}) {
  const { t } = useT();
  const [enquiry, setEnquiry] = useState<{ plot: string; key: number } | null>(null);
  const [brochureOpen, setBrochureOpen] = useState(false);

  useEffect(() => {
    const onEnquiry = (e: Event) => setEnquiry({ plot: (e as CustomEvent<string>).detail ?? "", key: Date.now() });
    const onBrochure = () => {
      if (!brochure) return;
      if (hasLead()) startDownload(brochure, venture.slug);
      else setBrochureOpen(true);
    };
    window.addEventListener(OPEN_ENQUIRY, onEnquiry);
    window.addEventListener(OPEN_BROCHURE, onBrochure);
    return () => {
      window.removeEventListener(OPEN_ENQUIRY, onEnquiry);
      window.removeEventListener(OPEN_BROCHURE, onBrochure);
    };
  }, [brochure, venture.slug]);

  const closeEnquiry = useCallback(() => setEnquiry(null), []);
  const closeBrochure = useCallback(() => setBrochureOpen(false), []);

  return (
    <>
      <Dialog open={!!enquiry} onClose={closeEnquiry} title={t("venture.enquire")} description={venture.name}>
        {enquiry && (
          <EnquiryForm
            key={enquiry.key}
            ventures={[venture]}
            fixedVenture={venture}
            phone={phone}
            whatsapp={whatsapp}
            companyName={companyName}
            initialPlot={enquiry.plot}
            listenForPlot={false}
            variant="plain"
          />
        )}
      </Dialog>
      {brochure && (
        <Dialog open={brochureOpen} onClose={closeBrochure} title={t("micro.downloadBrochure")} description={t("micro.brochureForm")}>
          <BrochureLeadForm venture={venture} brochure={brochure} onDone={closeBrochure} />
        </Dialog>
      )}
    </>
  );
}
