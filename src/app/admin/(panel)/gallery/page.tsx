import { requireAdmin } from "@/lib/auth/server";
import { listGallery, ventureOptions } from "@/lib/admin-queries";
import { PageHeader } from "@/components/admin/ui";
import GalleryManager from "@/components/admin/GalleryManager";

export const metadata = { title: "Gallery" };

export default async function GalleryAdminPage() {
  await requireAdmin();
  const [items, ventures] = await Promise.all([listGallery(), ventureOptions()]);
  return (
    <>
      <PageHeader
        title="Gallery"
        description="Extra photos, layouts and documents for the public Gallery page. Images uploaded to published ventures appear there automatically — you don't need to add them again."
      />
      <GalleryManager items={items} ventures={ventures} />
    </>
  );
}
