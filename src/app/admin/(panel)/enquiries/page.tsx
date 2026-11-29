import { requireAdmin } from "@/lib/auth/server";
import { listEnquiries } from "@/lib/admin-queries";
import { PageHeader } from "@/components/admin/ui";
import EnquiriesTable from "@/components/admin/EnquiriesTable";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string; open?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = ["NEW", "CONTACTED", "CLOSED"].includes(sp.status ?? "") ? sp.status! : "";
  const data = await listEnquiries({ status, q: sp.q, page: Number(sp.page) || 1 });
  return (
    <>
      <PageHeader title="Enquiries" description="Submissions from the website enquiry forms." />
      <EnquiriesTable data={data} status={status} q={sp.q ?? ""} openId={Number(sp.open) || null} />
    </>
  );
}
