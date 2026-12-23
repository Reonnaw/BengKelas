"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

const inputClass =
  "mt-1 block min-h-12 w-full rounded-base border border-muted bg-white px-3 font-normal hover:border-ink";

export function LoginForm() {
  const [state, action, isPending] = useActionState(login, { username: "", error: null });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <label className="block font-semibold">
        Username
        <input
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.username}
          required
          className={inputClass}
        />
      </label>
      <div>
        <label className="block font-semibold">
          Kata sandi
          <input
            name="password"
            type={isPasswordVisible ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-describedby={state.error ? "login-error" : undefined}
            className={inputClass}
          />
        </label>
        <label className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-5"
            checked={isPasswordVisible}
            onChange={(event) => setIsPasswordVisible(event.target.checked)}
          />
          Tampilkan kata sandi
        </label>
      </div>
      {state.error && (
        <p id="login-error" role="alert" className="text-wrong">
          {state.error}
        </p>
      )}
      <button className="btn btn-primary w-full" disabled={isPending}>
        {isPending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
