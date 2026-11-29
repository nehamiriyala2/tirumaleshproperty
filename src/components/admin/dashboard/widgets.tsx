"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { updateEnquiry } from "@/actions/content";
import { setVentureStatus } from "@/actions/ventures";
import { btn, cx } from "../ui";

const noop = () => () => {};

/** "Good morning, {name}" from the viewer's local time; the server renders a neutral greeting. */
export function Greeting({ name }: { name: string }) {
  const part = useSyncExternalStore(
    noop,
    () => {
      const h = new Date().getHours();
      return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    },
    () => "Welcome back",
  );
  return (
    <>
      {part}, {name}
    </>
  );
}

/** Today's date in the viewer's locale/time zone (empty on the server). */
export function Today() {
  const text = useSyncExternalStore(
    noop,
    () => new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    () => "",
  );
  return <time suppressHydrationWarning>{text}</time>;
}

/** Counts up from 0 on first render (skipped with prefers-reduced-motion). Server HTML has the final value. */
export function CountUp({ value, duration = 700 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    let raf = 0;
    let start: number | null = null;
    const tick = (t: number) => {
      start ??= t;
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      setShown(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return (
    <span aria-label={String(value)}>
      <span aria-hidden>{shown.toLocaleString("en-IN")}</span>
    </span>
  );
}

/** Publish / unpublish a venture from the dashboard. */
export function PublishToggle({ id, name, status }: { id: number; name: string; status: "DRAFT" | "PUBLISHED" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const published = status === "PUBLISHED";
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`${published ? "Unpublish" : "Publish"} ${name}`}
      title={published ? "Unpublish" : "Publish"}
      className={cx(btn.icon, published ? "" : "text-success-ink hover:bg-success-soft")}
      onClick={() =>
        start(async () => {
          const r = await setVentureStatus(id, published ? "DRAFT" : "PUBLISHED");
          if (r.ok) {
            toast.success(r.message ?? (published ? "Unpublished" : "Published"));
            router.refresh();
          } else toast.error(r.error);
        })
      }
    >
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : published ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
    </button>
  );
}

/** Marks a NEW enquiry as contacted, keeping its notes. */
export function MarkContacted({ id, name, notes }: { id: number; name: string; notes: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Mark ${name} as contacted`}
      title="Mark contacted"
      className={cx(btn.icon, "text-info-ink hover:bg-info-soft")}
      onClick={() =>
        start(async () => {
          const r = await updateEnquiry(id, { status: "CONTACTED", notes: notes ?? "" });
          if (r.ok) {
            toast.success("Marked as contacted");
            router.refresh();
          } else toast.error(r.error);
        })
      }
    >
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
    </button>
  );
}
