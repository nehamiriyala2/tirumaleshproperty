import type { Metadata } from "next";
import { Toaster } from "sonner";
import { requireAdmin } from "@/lib/auth/server";
import { countNewEnquiries } from "@/lib/admin-queries";
import AdminShell from "@/components/admin/AdminShell";
import { ConfirmProvider } from "@/components/admin/Confirm";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newEnquiries = await countNewEnquiries();
  return (
    <ConfirmProvider>
      <AdminShell email={admin.email} newEnquiries={newEnquiries}>
        {children}
      </AdminShell>
      <Toaster richColors position="top-right" closeButton />
    </ConfirmProvider>
  );
}
