"use client";

import Link from "next/link";
import { useEffect, type ComponentProps } from "react";

/** Tracks whether the current editor has unsaved changes (one editor is open at a time). */
let dirty = false;

export const confirmLeave = () =>
  !dirty || window.confirm("You have unsaved changes. Leave this page without saving?");

/** Marks the page dirty while `isDirty` is true and warns on reload/close. */
export function useUnsavedWarning(isDirty: boolean) {
  useEffect(() => {
    dirty = isDirty;
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);
  useEffect(() => () => void (dirty = false), []);
}

/** next/link that asks for confirmation before leaving a dirty editor. */
export function GuardedLink(props: ComponentProps<typeof Link>) {
  const { onClick, ...rest } = props;
  return (
    <Link
      {...rest}
      onClick={(e) => {
        if (!confirmLeave()) {
          e.preventDefault();
          return;
        }
        dirty = false;
        onClick?.(e);
      }}
    />
  );
}
