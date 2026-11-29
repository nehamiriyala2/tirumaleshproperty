import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/server";
import { getAmenities, getLocationSuggestions, getVentureForAdmin, type AdminVenture } from "@/lib/admin-queries";
import { EmptyState, PageHeader, StatusBadge, UpdatedLine, btn, cx } from "@/components/admin/ui";
import { GuardedLink } from "@/components/admin/dirty";
import VentureForm from "@/components/admin/venture/VentureForm";
import VentureHeaderActions from "@/components/admin/venture/VentureHeaderActions";
import ImagesManager from "@/components/admin/venture/ImagesManager";
import PlotsManager from "@/components/admin/venture/PlotsManager";
import DocumentsManager from "@/components/admin/venture/DocumentsManager";
import PhasesManager from "@/components/admin/venture/PhasesManager";
import HotspotEditor from "@/components/admin/venture/HotspotEditor";
import { BrochureManager, NearbyEditor, StatsEditor, WhyCardsEditor } from "@/components/admin/venture/MicrositeEditors";

/** Editor tabs, in order. Add a tab here and render it below. */
const TABS = [
  { key: "info", label: "Basic Info", count: null },
  { key: "gallery", label: "Hero & Gallery", count: (v: AdminVenture) => v.images.length },
  { key: "why", label: "Why Invest", count: (v: AdminVenture) => v.whyCards.length },
  { key: "stats", label: "Project Stats", count: (v: AdminVenture) => v.stats.length },
  { key: "brochure", label: "Brochure", count: (v: AdminVenture) => (v.brochure ? 1 : 0) },
  { key: "location", label: "Location", count: (v: AdminVenture) => v.nearby.length },
  { key: "amenities", label: "Amenities", count: (v: AdminVenture) => v.values.amenityIds.length },
  { key: "phases", label: "Phases & Layout", count: (v: AdminVenture) => v.phases.length },
  { key: "plots", label: "Plots", count: (v: AdminVenture) => v.plots.length },
  { key: "documents", label: "Documents", count: (v: AdminVenture) => v.documents.length },
  { key: "seo", label: "SEO", count: null },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** Old tab keys keep working (bookmarks, earlier links). */
const ALIASES: Record<string, TabKey> = { details: "info", images: "gallery" };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Edit venture #${id}` };
}

export default async function EditVenturePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; phase?: string; add?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const vid = Number(id);
  if (!Number.isInteger(vid) || vid <= 0) notFound();
  const v = await getVentureForAdmin(vid);
  if (!v) notFound();
  const tab = ALIASES[sp.tab ?? ""] ?? sp.tab;
  const current: TabKey = TABS.some((t) => t.key === tab) ? (tab as TabKey) : "info";
  const editPhase = current === "phases" && sp.phase ? v.phases.find((p) => p.id === Number(sp.phase)) : undefined;

  const needsForm = ["info", "location", "amenities", "seo"].includes(current);
  const [amenities, locations] = needsForm ? await Promise.all([getAmenities(), getLocationSuggestions()]) : [[], []];
  const formProps = { mode: "edit" as const, ventureId: v.id, initial: v.values, amenities, locations };
  const phaseOptions = v.phases.map((p) => ({ id: p.id, name: p.name }));

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-slate-500">
        <GuardedLink href="/admin/ventures" className="hover:underline">
          Ventures
        </GuardedLink>{" "}
        / {v.name}
      </nav>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-2">
            {v.name} <StatusBadge status={v.status} />
          </span>
        }
        description={<UpdatedLine at={v.updatedAt} by={v.updatedBy} />}
        actions={<VentureHeaderActions id={v.id} slug={v.slug} name={v.name} status={v.status} />}
      />

      {v.status === "DRAFT" && (
        <div role="status" className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong className="font-semibold">This venture is a draft — it is hidden on the website.</strong>
          <span>Your saved changes are kept. Use “Preview on site” to check them, then click “Publish” to make it live.</span>
        </div>
      )}

      <div role="tablist" aria-label="Venture sections" className="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-admin-border">
        {TABS.map((t) => {
          const n = t.count ? t.count(v) : null;
          return (
            <GuardedLink
              key={t.key}
              role="tab"
              aria-selected={current === t.key}
              href={`/admin/ventures/${v.id}?tab=${t.key}`}
              scroll={false}
              className={cx(
                "-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition",
                current === t.key ? "border-brand-gold text-brand-navy" : "border-transparent text-admin-ink-2 hover:border-admin-border-strong hover:text-admin-ink",
              )}
            >
              {t.label}
              {n !== null && <span className={cx("rounded-full px-1.5 text-xs font-semibold tabular-nums", current === t.key ? "bg-gold-soft text-warning-ink" : "bg-admin-hover text-admin-ink-2")}>{n}</span>}
            </GuardedLink>
          );
        })}
      </div>

      <div role="tabpanel">
        {current === "info" && <VentureForm key={v.updatedAt} {...formProps} sections={["basics", "descriptions", "price", "approval", "highlights"]} />}
        {current === "gallery" && <ImagesManager ventureId={v.id} ventureName={v.name} images={v.images} />}
        {current === "why" && <WhyCardsEditor key={v.updatedAt} ventureId={v.id} initial={v.whyCards} />}
        {current === "stats" && <StatsEditor key={v.updatedAt} ventureId={v.id} initial={v.stats} />}
        {current === "brochure" && <BrochureManager ventureId={v.id} brochure={v.brochure} />}
        {current === "location" && (
          <div className="space-y-6">
            <VentureForm key={`form-${v.updatedAt}`} {...formProps} sections={["location"]} />
            <NearbyEditor key={`nearby-${v.updatedAt}`} ventureId={v.id} initial={v.nearby} />
          </div>
        )}
        {current === "amenities" && <VentureForm key={v.updatedAt} {...formProps} sections={["amenities"]} />}
        {current === "phases" &&
          (editPhase ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <GuardedLink href={`/admin/ventures/${v.id}?tab=phases`} className={btn.secondary}>
                  <ArrowLeft className="size-4" aria-hidden /> All phases
                </GuardedLink>
                <h2 className="font-sans text-lg font-bold text-slate-900">Hotspots — {editPhase.name}</h2>
              </div>
              {editPhase.image ? (
                <HotspotEditor
                  key={`${editPhase.id}-${v.updatedAt}`}
                  phase={{ ...editPhase, image: editPhase.image }}
                  plots={v.plots.map((p) => ({ plotNumber: p.plotNumber, status: p.status }))}
                />
              ) : (
                <EmptyState title="Upload a layout image first">Go back to all phases and upload this phase&apos;s layout image.</EmptyState>
              )}
            </div>
          ) : (
            <PhasesManager ventureId={v.id} phases={v.phases} />
          ))}
        {current === "plots" && <PlotsManager ventureId={v.id} plots={v.plots} phases={phaseOptions} autoAdd={sp.add === "1"} />}
        {current === "documents" && <DocumentsManager ventureId={v.id} documents={v.documents} />}
        {current === "seo" && <VentureForm key={v.updatedAt} {...formProps} sections={["seo"]} />}
      </div>
    </>
  );
}
