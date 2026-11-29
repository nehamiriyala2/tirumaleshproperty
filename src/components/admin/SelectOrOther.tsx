"use client";

import { useId, useState } from "react";
import { inputCls } from "./ui";

const OTHER = "__other__";

/**
 * A real dropdown for common values, with an "Other…" choice that reveals a text box
 * for anything not in the list. The value is always a plain string ("" = not set).
 */
export default function SelectOrOther({
  id,
  value,
  onChange,
  options,
  placeholder = "Select…",
  otherLabel = "Other…",
  otherPlaceholder = "Type a value",
  allowEmpty = true,
  invalid,
  describedBy,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (string | { value: string; label: string })[];
  placeholder?: string;
  otherLabel?: string;
  otherPlaceholder?: string;
  allowEmpty?: boolean;
  invalid?: boolean;
  describedBy?: string;
  maxLength?: number;
}) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const known = opts.some((o) => o.value === value);
  // "Other" mode when the saved value isn't one of the options, or the user picked Other.
  const [otherMode, setOtherMode] = useState(!!value && !known);
  const selectValue = otherMode ? OTHER : known ? value : "";
  const otherId = `${id}-other`;
  const uid = useId();

  return (
    <div className="space-y-2">
      <select
        id={id}
        className={inputCls}
        value={selectValue}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-controls={otherMode ? otherId : undefined}
        onChange={(e) => {
          const v = e.target.value;
          if (v === OTHER) {
            setOtherMode(true);
            if (known) onChange("");
            requestAnimationFrame(() => document.getElementById(otherId)?.focus());
          } else {
            setOtherMode(false);
            onChange(v);
          }
        }}
      >
        <option value="" disabled={!allowEmpty}>
          {placeholder}
        </option>
        {opts.map((o) => (
          <option key={`${uid}-${o.value}`} value={o.value}>
            {o.label}
          </option>
        ))}
        <option value={OTHER}>{otherLabel}</option>
      </select>
      {otherMode && (
        <input
          id={otherId}
          className={inputCls}
          value={value}
          maxLength={maxLength}
          placeholder={otherPlaceholder}
          aria-label={`${otherLabel.replace(/…$/, "")} value`}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
