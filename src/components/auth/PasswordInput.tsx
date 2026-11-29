"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Eye, EyeOff, Lock, TriangleAlert } from "lucide-react";
import { authInputCls } from "./styles";

/** Password field with lock icon, show/hide toggle and a Caps Lock warning. Paste and password managers work normally. */
export default function PasswordInput({
  id,
  name = "password",
  value,
  onChange,
  autoComplete = "current-password",
  invalid,
  errorId,
}: {
  id: string;
  name?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: "current-password" | "new-password";
  invalid?: boolean;
  errorId?: string;
}) {
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);
  const capsId = `${id}-caps`;
  const describedBy = [invalid && errorId, caps && capsId].filter(Boolean).join(" ") || undefined;

  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  return (
    <div>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          value={value}
          onChange={onChange}
          onKeyDown={checkCaps}
          onKeyUp={checkCaps}
          onBlur={() => setCaps(false)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={`${authInputCls} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-navy-800 transition hover:bg-navy-50 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold-500"
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
      {caps && (
        <p id={capsId} className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
          <TriangleAlert className="size-3.5" aria-hidden /> Caps Lock is on
        </p>
      )}
    </div>
  );
}
