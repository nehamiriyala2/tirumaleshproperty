import { requireAdmin } from "@/lib/auth/server";
import { getSettingsForAdmin } from "@/lib/admin-queries";
import { PageHeader, UpdatedLine } from "@/components/admin/ui";
import SettingsForm from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const s = await getSettingsForAdmin();
  return (
    <>
      <PageHeader title="Site settings" description={<UpdatedLine at={s.updatedAt} by={s.updatedBy} />} />
      <SettingsForm initial={s.values} heroImageUrl={s.heroImageUrl} logoUrl={s.logoUrl} />
    </>
  );
}
