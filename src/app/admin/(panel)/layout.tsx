import type { Metadata } from "next";
import { Toaster } from "sonner";
import { requireAdmin } from "@/lib/auth/server";
import { countNewEnquiries, getStatusColors } from "@/lib/admin-queries";
import { statusColorCss } from "@/lib/status-colors";
import AdminShell from "@/components/admin/AdminShell";
import { ConfirmProvider } from "@/components/admin/Confirm";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [newEnquiries, colors] = await Promise.all([countNewEnquiries(), getStatusColors()]);
  return (
    <ConfirmProvider>
      {/* Plot status colour tokens from Site Settings */}
      <style>{statusColorCss(colors)}</style>
      <AdminShell email={admin.email} newEnquiries={newEnquiries}>
        {children}
      </AdminShell>
      <Toaster richColors position="top-right" closeButton />
    </ConfirmProvider>
  );
}
