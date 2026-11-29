"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { UploadCloud } from "lucide-react";
import { uploadFile, MAX_UPLOAD_MB } from "@/lib/upload-client";
import type { UploadTarget } from "@/lib/validation";
import { ProgressBar, cx } from "./ui";

export type UploadJob = { key: string; name: string; progress: number; error?: string; done?: boolean };

/**
 * Drag-and-drop (or click) upload zone with per-file progress bars.
 * Files upload one after another; `onUploaded` runs after each successful file.
 */
export function Dropzone({
  accept,
  multiple = true,
  target,
  onUploaded,
  label = "Drop files here or click to choose",
  hint,
  disabled,
  compact,
}: {
  accept: string;
  multiple?: boolean;
  /** Called per file so callers can set e.g. a title from the file name. */
  target: (file: File) => UploadTarget;
  onUploaded: (data: unknown, file: File) => void;
  label?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  compact?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const busy = jobs.some((j) => !j.done && !j.error);

  const update = (key: string, patch: Partial<UploadJob>) => setJobs((js) => js.map((j) => (j.key === key ? { ...j, ...patch } : j)));

  async function handle(files: FileList | File[]) {
    const list = Array.from(files);
    if (!list.length) return;
    const accepted = accept.split(",").map((s) => s.trim());
    const queued = list.map((f, i) => ({ file: f, key: `${Date.now()}-${i}-${f.name}` }));
    setJobs((js) => [...js.filter((j) => !j.done), ...queued.map((q) => ({ key: q.key, name: q.file.name, progress: 0 }))]);
    for (const { file, key } of queued) {
      if (file.type && !accepted.includes(file.type)) {
        update(key, { error: "File type not allowed" });
        continue;
      }
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        update(key, { error: `Larger than ${MAX_UPLOAD_MB} MB` });
        continue;
      }
      const r = await uploadFile(file, target(file), (p) => update(key, { progress: p }));
      if (r.ok) {
        update(key, { progress: 100, done: true });
        onUploaded(r.data, file);
      } else update(key, { error: r.error });
    }
    // Clear finished rows after a moment; keep errors visible.
    setTimeout(() => setJobs((js) => js.filter((j) => !j.done)), 2500);
  }

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled) handle(e.dataTransfer.files);
        }}
        className={cx(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition focus-within:ring-2 focus-within:ring-gold-400",
          compact ? "px-4 py-5" : "px-6 py-10",
          over ? "border-gold-500 bg-gold-300/15" : "border-slate-300 bg-slate-50 hover:border-navy-600 hover:bg-white",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <UploadCloud className="size-7 text-navy-700" aria-hidden />
        <span className="mt-2 text-sm font-semibold text-slate-800">{label}</span>
        <span className="mt-1 text-xs text-slate-500">{hint ?? `Max ${MAX_UPLOAD_MB} MB per file`}</span>
        <input
          ref={input}
          id={id}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled || busy}
          onChange={(e) => {
            if (e.target.files) handle(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {jobs.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {jobs.map((j) => (
            <li key={j.key} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium text-slate-800">{j.name}</span>
                <span className={cx("shrink-0 text-xs", j.error ? "text-rose-600" : "text-slate-500")}>
                  {j.error ?? (j.done ? "Done" : `${j.progress}%`)}
                </span>
              </div>
              {!j.error && (
                <div className="mt-1.5">
                  <ProgressBar value={j.progress} label={`Uploading ${j.name}`} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Single-file upload button (e.g. "Replace"). */
export function UploadButton({
  accept,
  target,
  onUploaded,
  children,
  className,
}: {
  accept: string;
  target: UploadTarget;
  onUploaded: (data: unknown) => void;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col">
      <label htmlFor={id} className={cx(className, "cursor-pointer focus-within:ring-2 focus-within:ring-gold-400", progress !== null && "pointer-events-none opacity-60")}>
        {progress !== null ? `Uploading ${progress}%` : children}
        <input
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setError(null);
            setProgress(0);
            const r = await uploadFile(f, target, setProgress);
            setProgress(null);
            if (r.ok) onUploaded(r.data);
            else setError(r.error);
          }}
        />
      </label>
      {error && <span className="mt-1 text-xs text-rose-600">{error}</span>}
    </span>
  );
}
