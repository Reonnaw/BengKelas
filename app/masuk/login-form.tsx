"use client";

import { useActionState } from "react";
import { login } from "./actions";

const inputClass = "mt-1 block min-h-12 w-full rounded-base border border-muted bg-white px-3";

export function LoginForm() {
  const [state, action, isPending] = useActionState(login, { username: "", error: null });

  return (
    <form action={action} className="max-w-sm space-y-4">
      <label className="block font-semibold">
        Username
        <input
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={state.username}
          required
          className={inputClass}
        />
      </label>
      <label className="block font-semibold">
        Kata sandi
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-wrong">
          {state.error}
        </p>
      )}
      <button className="btn btn-primary w-full" disabled={isPending}>
        {isPending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
