import { requireAdmin } from "@/lib/auth/server";
import { emptyVentureValues, getAmenities, getLocationSuggestions } from "@/lib/admin-queries";
import { PageHeader } from "@/components/admin/ui";
import { GuardedLink } from "@/components/admin/dirty";
import VentureForm from "@/components/admin/venture/VentureForm";

export const metadata = { title: "Add venture" };

export default async function NewVenturePage() {
  await requireAdmin();
  const [amenities, locations] = await Promise.all([getAmenities(), getLocationSuggestions()]);
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-slate-500">
        <GuardedLink href="/admin/ventures" className="hover:underline">
          Ventures
        </GuardedLink>{" "}
        / New
      </nav>
      <PageHeader title="Add venture" description="Save the details first — then you can upload images, plots and documents." />
      <VentureForm mode="create" initial={emptyVentureValues()} amenities={amenities} locations={locations} />
    </>
  );
}
