"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, LoaderCircle, Plus, Save, X } from "lucide-react";
import { createVenture, updateVenture } from "@/actions/ventures";
import { AmenityIcon } from "@/lib/amenity-icons";
import { PRICE_UNITS, PRICE_UNIT_LABEL, SALE_STATUSES, coordsFromMapLink, slugify } from "@/lib/format";
import { fieldErrors, ventureSchema } from "@/lib/validation";
import type { VentureFormValues } from "@/lib/admin-queries";
import { useUnsavedWarning } from "../dirty";
import { Card, Field, btn, cx, inputCls, saveBarCls, saveBarInnerCls } from "../ui";
import SelectOrOther from "../SelectOrOther";

const APPROVAL_TYPES = [
  { value: "TUDA", label: "TUDA (Tirupati Urban Development Authority)" },
  { value: "DTCP", label: "DTCP (Town & Country Planning)" },
  { value: "RERA", label: "RERA" },
  { value: "TUDA & RERA", label: "TUDA & RERA" },
  { value: "Gram Panchayat", label: "Gram Panchayat" },
];

const SALE_LABEL: Record<(typeof SALE_STATUSES)[number], string> = {
  AVAILABLE: "Plots available",
  ENQUIRE: "Enquire for availability",
  UPCOMING: "Coming soon",
  SOLD_OUT: "Sold out",
};

export type VentureFormSection = "basics" | "descriptions" | "price" | "approval" | "highlights" | "location" | "amenities" | "seo";

type Props = {
  mode: "create" | "edit";
  ventureId?: number;
  initial: VentureFormValues;
  amenities: { id: number; key: string; name: string }[];
  locations: string[];
  /**
   * Which sections to show (default: all). The form always loads and saves the full set of venture
   * values, so a tab that shows only some sections never wipes the others.
   */
  sections?: VentureFormSection[];
};

export default function VentureForm({ mode, ventureId, initial, amenities, locations, sections }: Props) {
  const show = (k: VentureFormSection) => !sections || sections.includes(k);
  const router = useRouter();
  const [v, setV] = useState<VentureFormValues>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify(v) !== saved, [v, saved]);
  useUnsavedWarning(dirty);

  const set = <K extends keyof VentureFormValues>(k: K, val: VentureFormValues[K]) => {
    setV((s) => {
      const next = { ...s, [k]: val };
      if (k === "name" && !slugTouched) next.slug = slugify(String(val));
      return next;
    });
    if (errors[k as string]) setErrors(({ [k as string]: _, ...rest }) => rest);
  };

  const text = (k: keyof VentureFormValues, opts: { placeholder?: string; type?: string; inputMode?: "decimal" | "numeric" } = {}) => ({
    id: `v-${k}`,
    name: k,
    value: v[k] as string,
    onChange: (e: { target: { value: string } }) => set(k, e.target.value as never),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `v-${k}-error` : undefined,
    className: inputCls,
    ...opts,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = { ...v, slug: v.slug.trim(), priceUnit: v.priceUnit || null };
    const parsed = ventureSchema.safeParse(input);
    if (!parsed.success) {
      const fe = fieldErrors(parsed.error);
      setErrors(fe);
      const shownIds = Object.keys(fe).filter((k) => document.getElementById(`v-${k.split(".")[0]}`));
      toast.error(
        shownIds.length ? "Please fix the highlighted fields." : `Please fix: ${Object.entries(fe).map(([k, m]) => `${k} — ${m}`).join("; ")}`,
      );
      document.getElementById(`v-${Object.keys(fe)[0]?.split(".")[0]}`)?.focus();
      return;
    }
    start(async () => {
      const r = mode === "create" ? await createVenture(input) : await updateVenture(ventureId!, input);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.error);
        return;
      }
      toast.success(r.message ?? "Saved");
      setSaved(JSON.stringify(v));
      setErrors({});
      if (mode === "create" && r.data && "id" in r.data) router.push(`/admin/ventures/${r.data.id}?tab=gallery`);
      else router.refresh();
    });
  }

  const coords = coordsFromMapLink(v.mapLink);
  const previewSrc = embedPreview(v);

  return (
    <form onSubmit={submit} noValidate className="space-y-6 pb-24">
      {show("basics") && (
      <Section title="Basics">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Venture name *" htmlFor="v-name" error={errors.name}>
            <input {...text("name", { placeholder: "e.g. Sri Sai Satya Puram" })} required />
          </Field>
          <Field
            label="URL slug"
            htmlFor="v-slug"
            error={errors.slug}
            hint={<>Page address: /ventures/{v.slug || "…"}{mode === "create" && !slugTouched ? " (from the name)" : ""}</>}
          >
            <input
              {...text("slug")}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase());
              }}
            />
          </Field>
          <Field label="Location (area)" htmlFor="v-location" error={errors.location} hint="Used on cards and in the website's location filter. Manage the list in Locations.">
            <SelectOrOther
              id="v-location"
              value={v.location}
              onChange={(val) => set("location", val)}
              options={locations}
              placeholder="Select a location"
              otherLabel="Other location…"
              otherPlaceholder="e.g. Renigunta"
              maxLength={160}
              invalid={!!errors.location}
            />
          </Field>
          <Field label="Sale status (shown on the site)" htmlFor="v-saleStatus">
            <select id="v-saleStatus" className={inputCls} value={v.saleStatus} onChange={(e) => set("saleStatus", e.target.value as VentureFormValues["saleStatus"])}>
              {SALE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {SALE_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Visibility" htmlFor="v-status" hint="Drafts are never shown on the public site.">
            <select id="v-status" className={inputCls} value={v.status} onChange={(e) => set("status", e.target.value as VentureFormValues["status"])}>
              <option value="DRAFT">Draft (hidden)</option>
              <option value="PUBLISHED">Published (live)</option>
            </select>
          </Field>
        </div>
      </Section>
      )}

      {show("descriptions") && (
      <Section title="Descriptions">
        <div className="grid gap-4">
          <Field label="Short description" htmlFor="v-shortDescription" error={errors.shortDescription} hint="One or two sentences for venture cards." counter={{ value: v.shortDescription.length, max: 300 }}>
            <textarea {...text("shortDescription")} rows={2} />
          </Field>
          <Field label="Long description" htmlFor="v-longDescription" error={errors.longDescription} hint="Leave a blank line between paragraphs.">
            <textarea {...text("longDescription")} rows={7} />
          </Field>
        </div>
      </Section>
      )}

      {show("price") && (
      <Section title="Price & plots">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Price text (shown on the site)" htmlFor="v-priceText" error={errors.priceText} className="md:col-span-3" hint='Shown exactly as typed, e.g. "₹65,000 per ankanam". Leave empty to show "Price on request".'>
            <input {...text("priceText")} />
          </Field>
          <Field label="Price value (₹)" htmlFor="v-priceValue" error={errors.priceValue}>
            <input {...text("priceValue", { inputMode: "decimal", placeholder: "65000" })} />
          </Field>
          <Field label="Price unit" htmlFor="v-priceUnit" error={errors.priceUnit}>
            <select id="v-priceUnit" className={inputCls} value={v.priceUnit} onChange={(e) => set("priceUnit", e.target.value as VentureFormValues["priceUnit"])}>
              <option value="">—</option>
              {PRICE_UNITS.map((u) => (
                <option key={u} value={u}>
                  {PRICE_UNIT_LABEL[u]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Total plots" htmlFor="v-totalPlots" error={errors.totalPlots}>
            <input {...text("totalPlots", { inputMode: "numeric" })} />
          </Field>
          <Field label="Plot size range" htmlFor="v-plotSizeRange" error={errors.plotSizeRange} className="md:col-span-3" hint="e.g. 150 – 300 sq yd">
            <input {...text("plotSizeRange")} />
          </Field>
        </div>
      </Section>
      )}

      {show("approval") && (
      <Section title="Approval & attribution">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Approval type" htmlFor="v-approvalType" error={errors.approvalType} hint="TUDA shows the TUDA-approved badge on the website.">
            <SelectOrOther
              id="v-approvalType"
              value={v.approvalType}
              onChange={(val) => set("approvalType", val)}
              options={APPROVAL_TYPES}
              placeholder="Not specified"
              otherLabel="Other approval…"
              otherPlaceholder="e.g. AP-RERA"
              maxLength={80}
              invalid={!!errors.approvalType}
            />
          </Field>
          <Field label="Approval / LP number" htmlFor="v-approvalNumber" error={errors.approvalNumber}>
            <input {...text("approvalNumber")} />
          </Field>
          <Field label="Developer name" htmlFor="v-developerName" error={errors.developerName} hint="Optional. Shown exactly as entered under the venture.">
            <input {...text("developerName")} />
          </Field>
          <Field label="Marketed by" htmlFor="v-marketedBy" error={errors.marketedBy} hint="Optional. Shown exactly as entered under the venture.">
            <input {...text("marketedBy")} />
          </Field>
        </div>
      </Section>
      )}

      {show("location") && (
      <Section title="Location & map">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Address" htmlFor="v-address" error={errors.address} className="md:col-span-3">
            <input {...text("address")} />
          </Field>
          <Field
            label="Why this neighbourhood (short text)"
            htmlFor="v-locationText"
            error={errors.locationText}
            className="md:col-span-3"
            counter={{ value: v.locationText.length, max: 600 }}
            hint="Shown beside the map in the Location section."
          >
            <textarea {...text("locationText")} rows={3} />
          </Field>
          <Field
            label="Google Maps embed"
            htmlFor="v-mapEmbedUrl"
            error={errors.mapEmbedUrl}
            className="md:col-span-3"
            hint="Google Maps → Share → Embed a map → Copy HTML, then paste it here (the whole <iframe> code or just its link). Leave empty to use latitude/longitude."
          >
            <textarea {...text("mapEmbedUrl", { placeholder: '<iframe src="https://www.google.com/maps/embed?pb=…"></iframe>' })} rows={2} />
          </Field>
          <Field
            label="Google Maps link"
            htmlFor="v-mapLink"
            error={errors.mapLink}
            className="md:col-span-3"
            hint={coords && !v.latitude ? `Coordinates found in the link (${coords.lat}, ${coords.lng}) — they will be used when saving.` : "Paste the share link from Google Maps."}
          >
            <input {...text("mapLink", { type: "url", placeholder: "https://maps.google.com/…" })} />
          </Field>
          <Field label="Latitude" htmlFor="v-latitude" error={errors.latitude}>
            <input {...text("latitude", { inputMode: "decimal", placeholder: "13.6383" })} />
          </Field>
          <Field label="Longitude" htmlFor="v-longitude" error={errors.longitude}>
            <input {...text("longitude", { inputMode: "decimal", placeholder: "79.5120" })} />
          </Field>
          <div className="md:col-span-3">
            <p className="mb-1 text-sm font-semibold text-slate-800">Map preview</p>
            {previewSrc ? (
              <iframe
                key={previewSrc}
                src={previewSrc}
                title="Map preview"
                className="h-64 w-full rounded-lg border border-slate-200"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <p className="rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
                Paste an embed link or enter latitude and longitude to preview the map.
              </p>
            )}
          </div>
        </div>
      </Section>
      )}

      {show("highlights") && (
      <Section title="Highlights (short bullets)" description="Optional short points. The Near-by list with distances is edited in the Location tab.">
        <ul className="space-y-2">
          {v.highlights.map((h, i) => (
            <li key={i} className="flex items-start gap-2">
              <div className="flex-1">
                <input
                  id={i === 0 ? "v-highlights" : undefined}
                  aria-label={`Highlight ${i + 1}`}
                  className={inputCls}
                  value={h}
                  aria-invalid={errors[`highlights.${i}`] ? true : undefined}
                  onChange={(e) => set("highlights", v.highlights.map((x, n) => (n === i ? e.target.value : x)))}
                />
                {errors[`highlights.${i}`] && <p className="mt-1 text-xs text-rose-600">{errors[`highlights.${i}`]}</p>}
              </div>
              <button type="button" className={btn.icon} aria-label="Move up" disabled={i === 0} onClick={() => set("highlights", move(v.highlights, i, i - 1))}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className={btn.icon} aria-label="Move down" disabled={i === v.highlights.length - 1} onClick={() => set("highlights", move(v.highlights, i, i + 1))}>
                <ArrowDown className="size-4" />
              </button>
              <button type="button" className={`${btn.icon} text-rose-600 hover:bg-rose-50`} aria-label={`Remove highlight ${i + 1}`} onClick={() => set("highlights", v.highlights.filter((_, n) => n !== i))}>
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={`${btn.secondary} mt-3`} onClick={() => set("highlights", [...v.highlights, ""])}>
          <Plus className="size-4" aria-hidden /> Add highlight
        </button>
      </Section>
      )}

      {show("amenities") && (
      <Section title="Amenities" description={`${v.amenityIds.length} selected — shown as an icon grid on the venture page.`}>
        <fieldset>
          <legend className="sr-only">Amenities</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {amenities.map((a) => {
              const on = v.amenityIds.includes(a.id);
              return (
                <label
                  key={a.id}
                  className={cx(
                    "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition focus-within:ring-2 focus-within:ring-gold-400",
                    on ? "border-navy-700 bg-navy-50 text-navy-950" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                  )}
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-navy-800"
                    checked={on}
                    onChange={() => set("amenityIds", on ? v.amenityIds.filter((x) => x !== a.id) : [...v.amenityIds, a.id])}
                  />
                  <AmenityIcon iconKey={a.key} className="size-5 shrink-0 text-gold-600" />
                  <span>{a.name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </Section>
      )}

      {show("seo") && (
      <Section title="SEO" description="Optional. Used for Google results and link previews; defaults to the venture name and short description.">
        <div className="grid gap-4">
          <Field label="SEO title" htmlFor="v-seoTitle" error={errors.seoTitle} counter={{ value: v.seoTitle.length, max: 60 }} hint="Around 50–60 characters works best.">
            <input {...text("seoTitle")} />
          </Field>
          <Field label="SEO description" htmlFor="v-seoDescription" error={errors.seoDescription} counter={{ value: v.seoDescription.length, max: 160 }} hint="Around 150–160 characters works best.">
            <textarea {...text("seoDescription")} rows={3} />
          </Field>
        </div>
      </Section>
      )}

      {/* Sticky save bar */}
      <div className={saveBarCls}>
        <div className={saveBarInnerCls}>
          <span className={cx("text-sm", dirty ? "font-semibold text-amber-700" : "text-slate-500")} aria-live="polite">
            {dirty ? "Unsaved changes" : mode === "create" ? "New venture" : "All changes saved"}
          </span>
          <div className="flex gap-2">
            {dirty && mode === "edit" && (
              <button type="button" className={btn.secondary} disabled={pending} onClick={() => { setV(JSON.parse(saved)); setErrors({}); }}>
                Discard
              </button>
            )}
            <button type="submit" className={btn.gold} disabled={pending || (!dirty && mode === "edit")}>
              {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}
              {mode === "create" ? "Create venture" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-sans text-lg font-semibold text-slate-900">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      <div className="mt-4">{children}</div>
    </Card>
  );
}

/** Map preview: the pasted embed (src extracted from <iframe> code) or a lat/lng map. */
function embedPreview(v: VentureFormValues): string | null {
  const raw = v.mapEmbedUrl.trim();
  if (raw) {
    const src = (raw.match(/src=["']([^"']+)["']/i)?.[1] ?? raw).replace(/&amp;/g, "&");
    return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i.test(src) ? src : null;
  }
  const lat = Number(v.latitude);
  const lng = Number(v.longitude);
  if (v.latitude && v.longitude && Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
  }
  return null;
}

function move<T>(arr: T[], from: number, to: number): T[] {
  const a = [...arr];
  const [x] = a.splice(from, 1);
  a.splice(to, 0, x);
  return a;
}
