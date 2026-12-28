"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, "");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="mx-auto max-w-sm px-4 py-20">
      <form
        action={action}
        aria-labelledby="admin-login-heading"
        className="rounded-3xl bg-white p-6 shadow-sm"
      >
        <h1
          id="admin-login-heading"
          className="mb-5 font-serif text-4xl font-extrabold text-forest"
        >
          Admin
        </h1>

        <div className="mb-2">
          <label
            htmlFor="password"
            className="block font-semibold text-forest"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            className="mt-1 min-h-11 w-full rounded-full border-2 border-forest px-4 text-forest focus:outline-2 focus:outline-offset-2 focus:outline-leaf"
          />
        </div>

        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            className="min-h-11 px-2 text-sm text-forest/80 underline hover:text-leaf"
          >
            {showPassword ? "Sembunyikan" : "Tampilkan"} password
          </button>
        </div>

        {error && (
          <p
            role="alert"
            aria-live="assertive"
            className="mb-4 rounded-2xl bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-lime font-extrabold text-forest hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-shadow"
        >
          {pending ? "Memproses…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}