import { TriangleAlert } from "lucide-react";

/** Form-level error banner, announced to screen readers. Renders the live region even when empty. */
export default function FormError({ id, message }: { id: string; message?: string | null }) {
  return (
    <div id={id} role="alert" aria-live="assertive" aria-atomic="true">
      {message ? (
        <p className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {message}
        </p>
      ) : null}
    </div>
  );
}
