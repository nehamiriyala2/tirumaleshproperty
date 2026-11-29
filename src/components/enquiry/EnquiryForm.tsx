"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { CircleCheck, LoaderCircle, Phone, Send, TriangleAlert } from "lucide-react";
import { enquirySchema } from "@/lib/validation";
import { telHref, whatsappHref } from "@/lib/format";
import { useT } from "@/lib/i18n/client";
import { WhatsAppIcon } from "../BrandIcons";

type Fields = { name: string; phone: string; ventureSlug: string; plot: string; visitDate: string; message: string; website: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "ok" } | { kind: "error"; msg: string };

export type VentureOption = { slug: string; name: string };

/** Event used by the plot table to pre-fill the plot field. */
export const ENQUIRE_PLOT_EVENT = "td:enquire-plot";

export default function EnquiryForm({
  ventures,
  fixedVenture,
  phone,
  whatsapp,
  companyName,
  initialPlot = "",
  listenForPlot = true,
  variant = "card",
}: {
  ventures: VentureOption[];
  /** When set, the form is for this venture only (no venture select). */
  fixedVenture?: VentureOption;
  phone: string | null;
  whatsapp: string | null;
  companyName: string;
  /** Pre-filled plot number (e.g. from a plot hotspot). */
  initialPlot?: string;
  /** Respond to ENQUIRE_PLOT_EVENT (the inline form does; modal copies don't). */
  listenForPlot?: boolean;
  /** "card" = white rounded card; "plain" = no outer card (inside a modal). */
  variant?: "card" | "plain";
}) {
  const uid = useId();
  const { t } = useT();
  const pathname = usePathname();
  const [f, setF] = useState<Fields>({ name: "", phone: "", ventureSlug: fixedVenture?.slug ?? "", plot: initialPlot, visitDate: "", message: "", website: "" });
  const [minDate, setMinDate] = useState<string>();
  useEffect(() => setMinDate(new Date().toLocaleDateString("en-CA")), []);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    if (!listenForPlot) return;
    const onPlot = (e: Event) => {
      const plot = (e as CustomEvent<string>).detail;
      setF((s) => ({ ...s, plot }));
      setStatus({ kind: "idle" });
      setTimeout(() => document.getElementById(`${uid}-name`)?.focus({ preventScroll: true }), 400);
    };
    window.addEventListener(ENQUIRE_PLOT_EVENT, onPlot);
    return () => window.removeEventListener(ENQUIRE_PLOT_EVENT, onPlot);
  }, [uid, listenForPlot]);

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const ventureName = fixedVenture?.name ?? ventures.find((v) => v.slug === f.ventureSlug)?.name ?? "";

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = { ...f, kind: "enquiry" as const, source: "enquiry" as const, sourcePath: pathname };
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof Fields] ??= i.message;
      setErrors(errs);
      document.getElementById(`${uid}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: Errors };
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus({ kind: "error", msg: data.error ?? t("form.errorGeneric") });
        return;
      }
      setStatus({ kind: "ok" });
      setF((s) => ({ ...s, name: "", phone: "", plot: "", visitDate: "", message: "" }));
    } catch {
      setStatus({ kind: "error", msg: t("form.errorNetwork") });
    }
  }

  const waText = [
    `Hello ${companyName},`,
    ventureName ? `I am interested in ${ventureName}${f.plot ? `, plot ${f.plot}` : ""}.` : "I would like to know about your plots.",
    f.name && `Name: ${f.name}`,
    f.phone && `Mobile: ${f.phone}`,
    f.visitDate && `Site visit: ${f.visitDate}`,
    f.message,
  ]
    .filter(Boolean)
    .join("\n");
  const wa = whatsappHref(whatsapp, waText);
  const tel = telHref(phone);

  if (status.kind === "ok") {
    return (
      <div role="status" className={`flex flex-col items-center text-center ${variant === "card" ? "rounded-3xl bg-white p-8 sm:p-10" : "py-6"}`}>
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CircleCheck className="size-9" aria-hidden />
        </span>
        <h3 className="mt-5 text-2xl font-semibold text-navy-950">{t("form.thanks")}</h3>
        <p className="mt-2 max-w-sm text-muted">{t("form.thanksText")}</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="btn-outline mt-6 px-5 py-2.5">
          {t("form.again")}
        </button>
      </div>
    );
  }

  const busy = status.kind === "sending";
  const label = "mb-1.5 block text-sm font-semibold text-navy-950";
  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm text-red-700">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Fields) => ({
    id: `${uid}-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className={variant === "card" ? "rounded-3xl bg-white p-6 sm:p-8" : ""}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={label}>
            {t("form.name")} *
          </label>
          <input {...aria("name")} className="field" autoComplete="name" value={f.name} onChange={set("name")} required />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={label}>
            {t("form.phone")} *
          </label>
          <input
            {...aria("phone")}
            className="field"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={f.phone}
            onChange={set("phone")}
            placeholder="98765 43210"
            required
          />
          {err("phone")}
        </div>
        {fixedVenture ? (
          <div>
            <p className={label}>{t("form.venture")}</p>
            <p className="field bg-paper text-navy-950">{fixedVenture.name}</p>
          </div>
        ) : (
          <div>
            <label htmlFor={`${uid}-ventureSlug`} className={label}>
              {t("form.venture")}
            </label>
            <select
              {...aria("ventureSlug")}
              className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%230b2560%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10"
              value={f.ventureSlug}
              onChange={set("ventureSlug")}
            >
              <option value="">{t("form.ventureAny")}</option>
              {ventures.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor={`${uid}-plot`} className={label}>
            {t("form.plot")}
          </label>
          <input {...aria("plot")} className="field" value={f.plot} onChange={set("plot")} placeholder="e.g. 11" />
          {err("plot")}
        </div>
        <div>
          <label htmlFor={`${uid}-visitDate`} className={label}>
            {t("form.visitDate")} <span className="font-normal text-muted">({t("form.optional")})</span>
          </label>
          <input {...aria("visitDate")} type="date" className="field" min={minDate} value={f.visitDate} onChange={set("visitDate")} />
          {err("visitDate")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-message`} className={label}>
            {t("form.message")}
          </label>
          <textarea {...aria("message")} className="field min-h-28 resize-y" rows={4} value={f.message} onChange={set("message")} />
          {err("message")}
        </div>
        {/* Honeypot — hidden from people and assistive tech; bots tend to fill it. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" name="website" value={f.website} onChange={set("website")} />
          </label>
        </div>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {status.msg}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="submit" disabled={busy} className="btn-gold flex-1 py-3.5 text-[15px]">
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {busy ? t("form.sending") : t("form.submit")}
        </button>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 py-3.5 text-[15px]">
            <WhatsAppIcon className="size-4" /> {t("cta.whatsapp")}
          </a>
        )}
        {tel && (
          <a href={tel} className="btn-outline flex-1 py-3.5 text-[15px]">
            <Phone className="size-4" aria-hidden /> {t("cta.callNow")}
          </a>
        )}
      </div>
      <p className="mt-4 text-xs text-muted">
        {t("form.consent")}{" "}
        <a href="/privacy-policy" className="underline hover:text-navy-900">
          {t("footer.privacy")}
        </a>
        .
      </p>
    </form>
  );
}
