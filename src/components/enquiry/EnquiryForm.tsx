"use client";

import { useId, useState, type FormEvent } from "react";
import { CircleCheck, LoaderCircle, PhoneCall, Send, TriangleAlert } from "lucide-react";
import { enquirySchema } from "@/lib/enquiry-schema";
import { site } from "@/data/site";
import { WhatsAppIcon } from "../BrandIcons";

type Fields = { name: string; mobile: string; venture: string; plot: string; message: string; website: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = { kind: "idle" } | { kind: "sending"; type: "enquiry" | "callback" } | { kind: "ok"; type: "enquiry" | "callback" } | { kind: "error"; msg: string };

export default function EnquiryForm({
  ventureNames,
  defaultVenture = "",
  compact = false,
}: {
  ventureNames: string[];
  defaultVenture?: string;
  compact?: boolean;
}) {
  const uid = useId();
  const [f, setF] = useState<Fields>({ name: "", mobile: "", venture: defaultVenture, plot: "", message: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(type: "enquiry" | "callback", e?: FormEvent) {
    e?.preventDefault();
    const parsed = enquirySchema.safeParse({ ...f, type });
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof Fields] ??= i.message;
      setErrors(errs);
      setStatus({ kind: "idle" });
      document.getElementById(`${uid}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setStatus({ kind: "sending", type });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, type }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: Errors };
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus({ kind: "error", msg: data.error ?? "Something went wrong. Please try again." });
        return;
      }
      setStatus({ kind: "ok", type });
      setF((s) => ({ ...s, name: "", mobile: "", plot: "", message: "" }));
    } catch {
      setStatus({ kind: "error", msg: "Network error. Please check your connection and try again." });
    }
  }

  function whatsapp() {
    const number = site.contact.whatsapp.replace(/\D/g, "");
    const lines = [
      `Hello ${site.name},`,
      f.venture ? `I am interested in ${f.venture}${f.plot ? `, plot ${f.plot}` : ""}.` : "I would like to know about your plots.",
      f.name && `Name: ${f.name}`,
      f.mobile && `Mobile: ${f.mobile}`,
      f.message,
    ].filter(Boolean);
    const text = encodeURIComponent(lines.join("\n"));
    if (number) window.open(`https://wa.me/${number}?text=${text}`, "_blank", "noopener,noreferrer");
    else submit("enquiry");
  }

  if (status.kind === "ok") {
    return (
      <div role="status" className="flex flex-col items-center rounded-3xl bg-white p-8 text-center sm:p-10">
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CircleCheck className="size-9" />
        </span>
        <h3 className="mt-5 text-2xl font-semibold text-navy-950">
          {status.type === "callback" ? "Callback requested" : "Thank you — enquiry received"}
        </h3>
        <p className="mt-2 max-w-sm text-muted">
          {status.type === "callback"
            ? "Our team will call you back on the number you shared."
            : "Our team will contact you shortly with details and availability."}
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="btn-outline mt-6 px-5 py-2.5">
          Send another enquiry
        </button>
      </div>
    );
  }

  const busy = status.kind === "sending";
  const label = "mb-1.5 block text-sm font-semibold text-navy-950";
  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm text-red-600">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Fields) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });

  return (
    <form onSubmit={(e) => submit("enquiry", e)} noValidate className={`rounded-3xl bg-white ${compact ? "p-6" : "p-6 sm:p-8"}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={label}>Full Name *</label>
          <input {...aria("name")} className="field" autoComplete="name" value={f.name} onChange={set("name")} placeholder="Your name" />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${uid}-mobile`} className={label}>Mobile Number *</label>
          <input {...aria("mobile")} className="field" type="tel" inputMode="tel" autoComplete="tel" value={f.mobile} onChange={set("mobile")} placeholder="10-digit mobile" />
          {err("mobile")}
        </div>
        <div>
          <label htmlFor={`${uid}-venture`} className={label}>Interested Venture</label>
          <select {...aria("venture")} className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%230b2560%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10" value={f.venture} onChange={set("venture")}>
            <option value="">Any / not sure yet</option>
            {ventureNames.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-plot`} className={label}>Preferred Plot Number</label>
          <input {...aria("plot")} className="field" value={f.plot} onChange={set("plot")} placeholder="e.g. 11" />
          {err("plot")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-message`} className={label}>Message</label>
          <textarea {...aria("message")} className="field min-h-28 resize-y" rows={compact ? 3 : 4} value={f.message} onChange={set("message")} placeholder="Tell us what you are looking for — plot size, facing, site visit date…" />
          {err("message")}
        </div>
        {/* Honeypot (hidden from people) */}
        <div className="hidden" aria-hidden="true">
          <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label>
        </div>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {status.msg}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="submit" disabled={busy} className="btn-gold flex-1 py-3.5 text-[15px]">
          {busy && status.type === "enquiry" ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
          Submit Enquiry
        </button>
        <button type="button" disabled={busy} onClick={whatsapp} className="btn-whatsapp flex-1 py-3.5 text-[15px]">
          <WhatsAppIcon className="size-4" /> WhatsApp Us
        </button>
        <button type="button" disabled={busy} onClick={() => submit("callback")} className="btn-outline flex-1 py-3.5 text-[15px]">
          {busy && status.type === "callback" ? <LoaderCircle className="size-4 animate-spin" /> : <PhoneCall className="size-4" />}
          Request a Callback
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">
        By submitting, you agree to be contacted about our ventures. See our{" "}
        <a href="/privacy-policy" className="underline hover:text-navy-900">Privacy Policy</a>.
      </p>
    </form>
  );
}
