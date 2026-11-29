"use client";

import { useRef, useState, type FormEvent } from "react";
import { LoaderCircle, Mail } from "lucide-react";
import FormError from "@/components/auth/FormError";
import PasswordInput from "@/components/auth/PasswordInput";
import { authInputCls } from "@/components/auth/styles";
import { loginSchema } from "@/lib/validation";

type Errors = Partial<Record<"email" | "password", string>>;

export default function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [company, setCompany] = useState(""); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return; // no double submits
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password, remember, next, company });
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0];
        if ((k === "email" || k === "password") && !errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      document.getElementById(errs.email ? "login-email" : "login-password")?.focus();
      return;
    }
    setErrors({});
    busy.current = true;
    setPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; redirect?: string; error?: string };
      if (res.ok && data.ok) {
        // Full navigation so the new session cookie is used everywhere.
        window.location.assign(data.redirect || "/admin");
        return;
      }
      setFormError(
        res.status === 429
          ? "Too many attempts. Try again in a few minutes."
          : res.status === 401
            ? "Invalid email or password."
            : (data.error ?? "Something went wrong. Please try again."),
      );
      setPassword("");
      document.getElementById("login-password")?.focus();
    } catch {
      setFormError("Network error. Check your connection and try again.");
    }
    busy.current = false;
    setPending(false);
  }

  const label = "mb-1.5 block text-sm font-semibold text-navy-950";
  const fieldErr = (id: string, msg?: string) =>
    msg ? (
      <p id={id} className="mt-1.5 text-sm font-medium text-rose-700">
        {msg}
      </p>
    ) : null;

  return (
    <>
      <h2 className="font-display text-[1.75rem] font-semibold text-navy-950">Welcome back</h2>
      <p className="mt-1 text-[15px] text-muted">Sign in to manage your website.</p>

      <form method="post" action="/api/auth/login" onSubmit={onSubmit} noValidate className="mt-7" aria-describedby="login-error">
        <FormError id="login-error" message={formError} />

        <div>
          <label htmlFor="login-email" className={label}>
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="login-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
              }}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className={authInputCls}
            />
          </div>
          {fieldErr("login-email-error", errors.email)}
        </div>

        <div className="mt-5">
          <label htmlFor="login-password" className={label}>
            Password
          </label>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
            }}
            invalid={!!errors.password}
            errorId="login-password-error"
          />
          {fieldErr("login-password-error", errors.password)}
        </div>

        {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="login-company">Company</label>
          <input id="login-company" name="company" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-2.5 text-sm text-navy-950">
          <input
            type="checkbox"
            name="remember"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-4 rounded border-line accent-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          />
          Keep me signed in for 30 days
        </label>

        <button
          type="submit"
          disabled={pending}
          aria-busy={pending || undefined}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-[15px] font-bold text-navy-950 shadow-[0_10px_24px_-10px_rgb(245_174_14_/_0.8)] transition hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </>
  );
}
