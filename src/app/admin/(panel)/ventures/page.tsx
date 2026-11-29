import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/server";
import { listVentures } from "@/lib/admin-queries";
import { PageHeader, btn } from "@/components/admin/ui";
import VenturesList from "@/components/admin/VenturesList";

export const metadata = { title: "Ventures" };

export default async function VenturesPage() {
  await requireAdmin();
  const ventures = await listVentures();
  const published = ventures.filter((v) => v.status === "PUBLISHED").length;
  return (
    <>
      <PageHeader
        title="Ventures"
        description={`${published} published · ${ventures.length - published} draft. Drag to change the order shown on the website.`}
        actions={
          <Link href="/admin/ventures/new" className={btn.gold}>
            <Plus className="size-4" aria-hidden /> Add venture
          </Link>
        }
      />
      <VenturesList initial={ventures} />
    </>
  );
}
