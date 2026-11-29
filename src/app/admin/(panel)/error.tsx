"use client";

import { TriangleAlert } from "lucide-react";
import { btn } from "@/components/admin/ui";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-admin-border bg-admin-surface p-8 text-center shadow-admin-card">
      <TriangleAlert className="mx-auto size-8 text-danger" aria-hidden />
      <h1 className="mt-3 font-sans text-lg font-semibold text-admin-ink">Something went wrong</h1>
      <p className="mt-1 text-sm text-admin-ink-2">
        This page could not be loaded. Check that MySQL is running (XAMPP Control Panel) and try again.
      </p>
      {error.digest && <p className="mt-2 text-xs text-admin-muted">Reference: {error.digest}</p>}
      <button type="button" onClick={reset} className={`${btn.primary} mt-5`}>
        Try again
      </button>
    </div>
  );
}
