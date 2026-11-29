"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Copy, ExternalLink, Eye, EyeOff, Trash2 } from "lucide-react";
import { deleteVenture, duplicateVenture, setVentureStatus } from "@/actions/ventures";
import { useConfirm } from "../Confirm";
import { confirmLeave } from "../dirty";
import { btn } from "../ui";

export default function VentureHeaderActions({
  id,
  slug,
  name,
  status,
}: {
  id: number;
  slug: string;
  name: string;
  status: "DRAFT" | "PUBLISHED";
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, start] = useTransition();
  const published = status === "PUBLISHED";

  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={published ? btn.secondary : btn.gold}
        onClick={() => {
          // Publishing reloads the form; unsaved edits would be lost.
          if (!confirmLeave()) return;
          start(async () => {
            const r = await setVentureStatus(id, published ? "DRAFT" : "PUBLISHED");
            if (r.ok) {
              toast.success(r.message ?? "Saved");
              router.refresh();
            } else toast.error(r.error);
          });
        }}
      >
        {published ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        {published ? "Unpublish" : "Publish"}
      </button>
      {published ? (
        <a href={`/ventures/${slug}`} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
          <ExternalLink className="size-4" aria-hidden /> View on site
        </a>
      ) : (
        <a
          href={`/ventures/${slug}?preview=1`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn.secondary}
          title="See this draft as it will look on the website (only you can see it)"
        >
          <ExternalLink className="size-4" aria-hidden /> Preview on site
        </a>
      )}
      <button
        type="button"
        disabled={pending}
        className={btn.secondary}
        onClick={() => {
          if (!confirmLeave()) return;
          start(async () => {
            const r = await duplicateVenture(id);
            if (r.ok && r.data) {
              toast.success(r.message ?? "Copied");
              router.push(`/admin/ventures/${r.data.id}`);
            } else if (!r.ok) toast.error(r.error);
          });
        }}
      >
        <Copy className="size-4" aria-hidden /> Duplicate
      </button>
      <button
        type="button"
        disabled={pending}
        className={btn.dangerGhost}
        onClick={async () => {
          const ok = await confirm({
            title: `Delete ${name}?`,
            message: "This permanently deletes the venture with all its images, plots and documents. This cannot be undone.",
          });
          if (!ok) return;
          start(async () => {
            const r = await deleteVenture(id);
            if (r.ok) {
              toast.success(r.message ?? "Deleted");
              router.push("/admin/ventures");
            } else toast.error(r.error);
          });
        }}
      >
        <Trash2 className="size-4" aria-hidden /> Delete
      </button>
    </>
  );
}
