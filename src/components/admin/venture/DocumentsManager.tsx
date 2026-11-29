"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ExternalLink, FileText, Trash2 } from "lucide-react";
import { deleteDocument, reorderDocuments, updateDocument } from "@/actions/media";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABEL, formatBytes, type DocumentTypeKey } from "@/lib/format";
import { PDF_ACCEPT } from "@/lib/upload-client";
import type { AdminDocument } from "@/lib/admin-queries";
import { useConfirm } from "../Confirm";
import { Dropzone } from "../Dropzone";
import { DragHandle, SortableItem, SortableList } from "../Sortable";
import { Card, EmptyState, Field, btn, inputCls } from "../ui";

export default function DocumentsManager({ ventureId, documents }: { ventureId: number; documents: AdminDocument[] }) {
  const router = useRouter();
  const [items, setItems] = useState(documents);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<DocumentTypeKey>("BROCHURE");
  const [, start] = useTransition();
  useEffect(() => setItems(documents), [documents]);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h2 className="font-sans text-lg font-semibold">Upload a PDF</h2>
        <p className="text-sm text-slate-500">Approval letters, brochures and layouts. Visitors can open and download them from the venture page.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Title" htmlFor="doc-title" hint="Leave empty to use the file name.">
            <input id="doc-title" className={inputCls} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. TUDA approval letter" />
          </Field>
          <Field label="Type" htmlFor="doc-type">
            <select id="doc-type" className={inputCls} value={type} onChange={(e) => setType(e.target.value as DocumentTypeKey)}>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {DOCUMENT_TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-4">
          <Dropzone
            accept={PDF_ACCEPT}
            multiple={false}
            compact
            target={() => ({ kind: "document", ventureId, docType: type, title: title.trim() || undefined })}
            onUploaded={(_, f) => {
              toast.success(`${f.name} uploaded`);
              setTitle("");
              router.refresh();
            }}
            label="Drop a PDF here or click to choose"
            hint="PDF only · max 15 MB"
          />
        </div>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="No documents yet">Upload the approval letter or brochure as a PDF.</EmptyState>
      ) : (
        <ul className="space-y-2">
          <SortableList
            items={items}
            onReorder={(next) => {
              setItems(next);
              start(async () => {
                const r = await reorderDocuments(ventureId, next.map((d) => d.id));
                if (r.ok) toast.success(r.message ?? "Order saved");
                else toast.error(r.error);
                router.refresh();
              });
            }}
          >
            {(d) => <DocRow key={d.id} doc={d} onChanged={() => router.refresh()} onRemoved={(id) => setItems((xs) => xs.filter((x) => x.id !== id))} />}
          </SortableList>
        </ul>
      )}
    </div>
  );
}

function DocRow({ doc, onChanged, onRemoved }: { doc: AdminDocument; onChanged: () => void; onRemoved: (id: number) => void }) {
  const confirm = useConfirm();
  const [title, setTitle] = useState(doc.title);
  const [pending, start] = useTransition();
  useEffect(() => setTitle(doc.title), [doc.title]);

  const save = (type: DocumentTypeKey = doc.type) =>
    start(async () => {
      const r = await updateDocument(doc.id, { title, type });
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        onChanged();
      } else toast.error(r.error);
    });

  return (
    <SortableItem id={doc.id} as="li" label={`Reorder ${doc.title}`} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-admin-card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <DragHandle />
          <FileText className="size-6 shrink-0 text-rose-600" aria-hidden />
        </div>
        <input
          aria-label="Document title"
          className={`${inputCls} flex-1`}
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => title.trim() && title !== doc.title && save()}
        />
        <select aria-label="Document type" className={`${inputCls} sm:w-44`} value={doc.type} disabled={pending} onChange={(e) => save(e.target.value as DocumentTypeKey)}>
          {DOCUMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {DOCUMENT_TYPE_LABEL[t]}
            </option>
          ))}
        </select>
        <span className="w-16 shrink-0 text-xs text-slate-500">{formatBytes(doc.bytes)}</span>
        <div className="flex gap-1">
          <a href={doc.url} target="_blank" rel="noopener noreferrer" className={btn.icon} aria-label={`Open ${doc.title}`} title="Open">
            <ExternalLink className="size-4" />
          </a>
          <button
            type="button"
            className={`${btn.icon} text-rose-600 hover:bg-rose-50`}
            aria-label={`Delete ${doc.title}`}
            disabled={pending}
            onClick={async () => {
              if (!(await confirm({ title: `Delete “${doc.title}”?`, message: "The PDF is deleted from storage. This cannot be undone." }))) return;
              start(async () => {
                const r = await deleteDocument(doc.id);
                if (r.ok) {
                  toast.success(r.message ?? "Deleted");
                  onRemoved(doc.id);
                  onChanged();
                } else toast.error(r.error);
              });
            }}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </SortableItem>
  );
}
