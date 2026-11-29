import { requireAdmin } from "@/lib/auth/server";
import { listLocations } from "@/lib/admin-queries";
import { PageHeader } from "@/components/admin/ui";
import LocationsManager from "@/components/admin/LocationsManager";

export const metadata = { title: "Locations" };

export default async function LocationsAdminPage() {
  await requireAdmin();
  const locations = await listLocations();
  return (
    <>
      <PageHeader
        title="Locations"
        description="Areas shown on the Locations page. A venture appears under a location when its “Location (area)” field matches the location name."
      />
      <LocationsManager locations={locations} />
    </>
  );
}
