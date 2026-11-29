"use client";

import { useActionState } from "react";
import { LoaderCircle, LogIn, TriangleAlert } from "lucide-react";
import { login, type LoginState } from "@/actions/auth";
import { Field, btn, inputCls } from "@/components/admin/ui";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} noValidate className="rounded-2xl bg-white p-6 shadow-xl">
      <input type="hidden" name="next" value={next} />
      {state?.error && (
        <p role="alert" className="mb-4 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {state.error}
        </p>
      )}
      <div className="space-y-4">
        <Field label="Email" htmlFor="email" error={fe.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={state?.email ?? ""}
            aria-invalid={fe.email ? true : undefined}
            aria-describedby={fe.email ? "email-error" : undefined}
            className={inputCls}
            autoFocus
          />
        </Field>
        <Field label="Password" htmlFor="password" error={fe.password}>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={fe.password ? true : undefined}
            aria-describedby={fe.password ? "password-error" : undefined}
            className={inputCls}
          />
        </Field>
      </div>
      <button type="submit" disabled={pending} className={`${btn.primary} mt-6 w-full py-2.5`}>
        {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <LogIn className="size-4" aria-hidden />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="mt-4 text-center text-xs text-slate-500">
        Forgot the password? Set ADMIN_PASSWORD in .env and run <code>npm run seed:admin</code>.
      </p>
    </form>
  );
}
