import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/server";
import { getAmenities, getLocationSuggestions, getVentureForAdmin } from "@/lib/admin-queries";
import { PageHeader, StatusBadge, UpdatedLine, cx } from "@/components/admin/ui";
import { GuardedLink } from "@/components/admin/dirty";
import VentureForm from "@/components/admin/venture/VentureForm";
import VentureHeaderActions from "@/components/admin/venture/VentureHeaderActions";
import ImagesManager from "@/components/admin/venture/ImagesManager";
import PlotsManager from "@/components/admin/venture/PlotsManager";
import DocumentsManager from "@/components/admin/venture/DocumentsManager";

const TABS = [
  { key: "details", label: "Details" },
  { key: "images", label: "Images" },
  { key: "plots", label: "Plots" },
  { key: "documents", label: "Documents" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Edit venture #${id}` };
}

export default async function EditVenturePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  const vid = Number(id);
  if (!Number.isInteger(vid) || vid <= 0) notFound();
  const v = await getVentureForAdmin(vid);
  if (!v) notFound();
  const current: TabKey = TABS.some((t) => t.key === tab) ? (tab as TabKey) : "details";

  const counts: Record<TabKey, number | null> = { details: null, images: v.images.length, plots: v.plots.length, documents: v.documents.length };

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

      <div role="tablist" aria-label="Venture sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((t) => (
          <GuardedLink
            key={t.key}
            role="tab"
            aria-selected={current === t.key}
            href={`/admin/ventures/${v.id}?tab=${t.key}`}
            scroll={false}
            className={cx(
              "-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition",
              current === t.key ? "border-gold-500 text-navy-950" : "border-transparent text-slate-500 hover:text-slate-800",
            )}
          >
            {t.label}
            {counts[t.key] !== null && (
              <span className="rounded-full bg-slate-100 px-1.5 text-xs font-semibold tabular-nums text-slate-600">{counts[t.key]}</span>
            )}
          </GuardedLink>
        ))}
      </div>

      <div role="tabpanel">
        {current === "details" && (
          <VentureForm
            key={v.updatedAt}
            mode="edit"
            ventureId={v.id}
            initial={v.values}
            amenities={await getAmenities()}
            locations={await getLocationSuggestions()}
          />
        )}
        {current === "images" && <ImagesManager ventureId={v.id} ventureName={v.name} images={v.images} />}
        {current === "plots" && <PlotsManager ventureId={v.id} plots={v.plots} />}
        {current === "documents" && <DocumentsManager ventureId={v.id} documents={v.documents} />}
      </div>
    </>
  );
}
