"use client";

import { TriangleAlert } from "lucide-react";
import { btn } from "@/components/admin/ui";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-xl border border-rose-200 bg-white p-8 text-center shadow-sm">
      <TriangleAlert className="mx-auto size-8 text-rose-600" aria-hidden />
      <h1 className="mt-3 font-sans text-lg font-bold">Something went wrong</h1>
      <p className="mt-1 text-sm text-slate-600">
        This page could not be loaded. Check that MySQL is running (XAMPP Control Panel) and try again.
      </p>
      {error.digest && <p className="mt-2 text-xs text-slate-400">Reference: {error.digest}</p>}
      <button type="button" onClick={reset} className={`${btn.primary} mt-5`}>
        Try again
      </button>
    </div>
  );
}
