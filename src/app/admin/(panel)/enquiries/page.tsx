import { requireAdmin } from "@/lib/auth/server";
import { ENQUIRY_SOURCES, listEnquiries } from "@/lib/admin-queries";
import { PageHeader } from "@/components/admin/ui";
import EnquiriesTable from "@/components/admin/EnquiriesTable";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; source?: string; q?: string; page?: string; open?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = ["NEW", "CONTACTED", "CLOSED"].includes(sp.status ?? "") ? sp.status! : "";
  const source = (ENQUIRY_SOURCES as readonly string[]).includes(sp.source ?? "") ? sp.source! : "";
  const data = await listEnquiries({ status, source, q: sp.q, page: Number(sp.page) || 1 });
  return (
    <>
      <PageHeader title="Enquiries" description="Submissions from the website enquiry forms and brochure downloads." />
      <EnquiriesTable data={data} status={status} source={source} q={sp.q ?? ""} openId={Number(sp.open) || null} />
    </>
  );
}
