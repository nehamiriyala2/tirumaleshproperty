import type { Metadata } from "next";
import { Toaster } from "sonner";
import { requireAdmin } from "@/lib/auth/server";
import { getShellData, getStatusColors } from "@/lib/admin-queries";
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
  const [shell, colors] = await Promise.all([getShellData(), getStatusColors()]);
  return (
    // `admin-ui` scopes the admin palette (also for dialogs and toasts rendered outside the shell).
    <div className="admin-ui">
      <ConfirmProvider>
        {/* Plot status colour tokens from Site Settings */}
        <style>{statusColorCss(colors)}</style>
        <AdminShell
          admin={{ name: admin.name || "Administrator", email: admin.email }}
          logo={shell.logo}
          companyName={shell.companyName}
          newEnquiries={shell.newEnquiries}
          latestNew={shell.latestNew}
          ventures={shell.ventures}
        >
          {children}
        </AdminShell>
        <Toaster richColors position="top-right" closeButton offset={{ top: 76, right: 16 }} mobileOffset={{ top: 72 }} />
      </ConfirmProvider>
    </div>
  );
}
