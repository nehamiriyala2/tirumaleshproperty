"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { ImageOff, LoaderCircle, Save, Upload } from "lucide-react";
import { updateSettings } from "@/actions/content";
import { IMAGE_ACCEPT } from "@/lib/upload-client";
import { fieldErrors, settingsSchema } from "@/lib/validation";
import type { SettingsValues } from "@/lib/admin-queries";
import { UploadButton } from "./Dropzone";
import { useUnsavedWarning } from "./dirty";
import { Card, Field, PLOT_LABEL, btn, cx, inputCls } from "./ui";
import { DEFAULT_STATUS_COLORS, type PlotStatusKey } from "@/lib/format";
import { readableText } from "@/lib/status-colors";

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const COLOR_FIELDS: { key: "colorAvailable" | "colorBooked" | "colorSold" | "colorHold"; status: PlotStatusKey }[] = [
  { key: "colorAvailable", status: "AVAILABLE" },
  { key: "colorBooked", status: "BOOKED" },
  { key: "colorSold", status: "SOLD" },
  { key: "colorHold", status: "HOLD" },
];

export default function SettingsForm({ initial, heroImageUrl, logoUrl }: { initial: SettingsValues; heroImageUrl: string | null; logoUrl: string | null }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify(v) !== saved, [v, saved]);
  useUnsavedWarning(dirty);

  const inp = (k: keyof SettingsValues, extra: Record<string, unknown> = {}) => ({
    id: `s-${k}`,
    className: inputCls,
    value: v[k],
    onChange: (e: { target: { value: string } }) => {
      setV((s) => ({ ...s, [k]: e.target.value }));
      if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest);
    },
    "aria-invalid": errors[k] ? true : undefined,
    ...extra,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = settingsSchema.safeParse(v);
    if (!parsed.success) {
      const fe = fieldErrors(parsed.error);
      setErrors(fe);
      toast.error("Please fix the highlighted fields.");
      document.getElementById(`s-${Object.keys(fe)[0]}`)?.focus();
      return;
    }
    start(async () => {
      const r = await updateSettings(v);
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        setSaved(JSON.stringify(v));
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.error);
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6 pb-24">
      <Section title="Company & contact">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Company name *" htmlFor="s-companyName" error={errors.companyName}>
            <input {...inp("companyName")} />
          </Field>
          <Field label="Tagline" htmlFor="s-tagline" error={errors.tagline}>
            <input {...inp("tagline")} />
          </Field>
          <Field label="Phone (shown on the site)" htmlFor="s-phone" error={errors.phone} hint="e.g. +91 91822 69660">
            <input {...inp("phone", { type: "tel" })} />
          </Field>
          <Field label="WhatsApp number" htmlFor="s-whatsapp" error={errors.whatsapp} hint="Digits with country code, no + or spaces: 919182269660">
            <input {...inp("whatsapp", { inputMode: "numeric" })} />
          </Field>
          <Field label="WhatsApp default message" htmlFor="s-whatsappMessage" error={errors.whatsappMessage} className="md:col-span-2">
            <input {...inp("whatsappMessage")} />
          </Field>
          <Field label="Email" htmlFor="s-email" error={errors.email}>
            <input {...inp("email", { type: "email" })} />
          </Field>
          <Field label="Office hours" htmlFor="s-officeHours" error={errors.officeHours} hint="e.g. Mon–Sat, 9:30 am – 6:30 pm">
            <input {...inp("officeHours")} />
          </Field>
          <Field label="Address" htmlFor="s-address" error={errors.address} className="md:col-span-2">
            <textarea {...inp("address")} rows={2} />
          </Field>
        </div>
      </Section>

      <Section title="Social links" description="Leave empty to hide an icon.">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Facebook" htmlFor="s-facebookUrl" error={errors.facebookUrl}>
            <input {...inp("facebookUrl", { type: "url", placeholder: "https://facebook.com/…" })} />
          </Field>
          <Field label="Instagram" htmlFor="s-instagramUrl" error={errors.instagramUrl}>
            <input {...inp("instagramUrl", { type: "url", placeholder: "https://instagram.com/…" })} />
          </Field>
          <Field label="YouTube" htmlFor="s-youtubeUrl" error={errors.youtubeUrl}>
            <input {...inp("youtubeUrl", { type: "url", placeholder: "https://youtube.com/…" })} />
          </Field>
        </div>
      </Section>

      <Section title="Home page hero">
        <div className="grid gap-4 md:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <Field label="Hero title" htmlFor="s-heroTitle" error={errors.heroTitle}>
              <input {...inp("heroTitle")} />
            </Field>
            <Field label="Hero subtitle" htmlFor="s-heroSubtitle" error={errors.heroSubtitle}>
              <textarea {...inp("heroSubtitle")} rows={3} />
            </Field>
          </div>
          <ImageSetting label="Hero image" url={heroImageUrl} target={{ kind: "hero" }} onUploaded={() => router.refresh()} />
        </div>
      </Section>

      <Section title="Logo">
        <ImageSetting label="Logo (PNG with transparent background works best)" url={logoUrl} target={{ kind: "logo" }} onUploaded={() => router.refresh()} contain />
      </Section>

      <Section title="Home page stats" description="Leave a number empty to calculate it automatically from the published ventures.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Ventures" htmlFor="s-statVentures" error={errors.statVentures}>
            <input {...inp("statVentures", { inputMode: "numeric", placeholder: "auto" })} />
          </Field>
          <Field label="Locations" htmlFor="s-statLocations" error={errors.statLocations}>
            <input {...inp("statLocations", { inputMode: "numeric", placeholder: "auto" })} />
          </Field>
          <Field label="TUDA-approved layouts" htmlFor="s-statTuda" error={errors.statTuda}>
            <input {...inp("statTuda", { inputMode: "numeric", placeholder: "auto" })} />
          </Field>
          <Field label="Happy buyers" htmlFor="s-statHappyBuyers" error={errors.statHappyBuyers} hint="Hidden when empty.">
            <input {...inp("statHappyBuyers", { inputMode: "numeric" })} />
          </Field>
        </div>
      </Section>

      <Section
        title="Plot status colours"
        description="Used for the status chips, the legend and the layout map hotspots, on the site and here. Text colour is picked automatically for contrast."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLOR_FIELDS.map(({ key, status }) => {
            const val = v[key];
            const valid = HEX.test(val);
            return (
              <Field key={key} label={PLOT_LABEL[status]} htmlFor={`s-${key}`} error={errors[key]}>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${PLOT_LABEL[status]} colour picker`}
                    className="h-9 w-11 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                    value={valid && val.length === 7 ? val : DEFAULT_STATUS_COLORS[status]}
                    onChange={(e) => setV((s) => ({ ...s, [key]: e.target.value.toUpperCase() }))}
                  />
                  <input {...inp(key, { maxLength: 7, placeholder: DEFAULT_STATUS_COLORS[status] })} />
                </div>
                <span
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-black/10"
                  style={{ background: valid ? val : DEFAULT_STATUS_COLORS[status], color: readableText(valid ? val : DEFAULT_STATUS_COLORS[status]) }}
                >
                  Plot 12 · {PLOT_LABEL[status]}
                </span>
              </Field>
            );
          })}
        </div>
        <button
          type="button"
          className={`${btn.ghost} mt-3`}
          onClick={() =>
            setV((s) => ({
              ...s,
              colorAvailable: DEFAULT_STATUS_COLORS.AVAILABLE,
              colorBooked: DEFAULT_STATUS_COLORS.BOOKED,
              colorSold: DEFAULT_STATUS_COLORS.SOLD,
              colorHold: DEFAULT_STATUS_COLORS.HOLD,
            }))
          }
        >
          Reset to defaults
        </button>
      </Section>

      <Section title="About text" description="Shown on the home page and About Us page. Leave a blank line between paragraphs.">
        <Field label="About us" htmlFor="s-aboutText" error={errors.aboutText}>
          <textarea {...inp("aboutText")} rows={8} />
        </Field>
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <span className={cx("text-sm", dirty ? "font-semibold text-amber-700" : "text-slate-500")} aria-live="polite">
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
          <button type="submit" className={btn.gold} disabled={pending || !dirty}>
            {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />} Save settings
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-sans text-base font-bold text-slate-900">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      <div className="mt-4">{children}</div>
    </Card>
  );
}

function ImageSetting({
  label,
  url,
  target,
  onUploaded,
  contain,
}: {
  label: string;
  url: string | null;
  target: { kind: "hero" } | { kind: "logo" };
  onUploaded: () => void;
  contain?: boolean;
}) {
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-slate-800">{label}</p>
      <div className={cx("relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100", contain ? "h-28 w-64" : "aspect-[4/3] w-full")}>
        {url ? (
          <Image src={url} alt={label} fill sizes="280px" className={contain ? "object-contain p-2" : "object-cover"} unoptimized />
        ) : (
          <ImageOff className="absolute inset-0 m-auto size-6 text-slate-400" aria-hidden />
        )}
      </div>
      <div className="mt-2">
        <UploadButton
          accept={IMAGE_ACCEPT}
          target={target}
          onUploaded={() => {
            toast.success(`${label.split(" (")[0]} updated`);
            onUploaded();
          }}
          className={btn.secondary}
        >
          <Upload className="size-4" aria-hidden /> {url ? "Replace" : "Upload"}
        </UploadButton>
      </div>
    </div>
  );
}
