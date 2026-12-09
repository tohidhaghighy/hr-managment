"use client";

import { useActionState } from "react";
import { CircleAlert, LoaderCircle, LockKeyhole, User } from "lucide-react";
import { loginAction } from "@/features/auth/actions";
import { EMPTY_STATE } from "@/lib/form";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, EMPTY_STATE);

  return (
    <form action={formAction} className="space-y-5">
      {state.message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-6 text-red-800"
        >
          <CircleAlert className="mt-1 size-4 shrink-0" />
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="username" className="label">
          نام کاربری
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="username"
            name="username"
            dir="ltr"
            required
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={state.values?.username ?? ""}
            className="input pl-10"
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="label">
          رمز عبور
        </label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="password"
            name="password"
            type="password"
            dir="ltr"
            required
            autoComplete="current-password"
            className="input pl-10"
          />
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn btn-brand w-full py-3">
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        {pending ? "در حال ورود…" : "ورود به پنل"}
      </button>
    </form>
  );
}
