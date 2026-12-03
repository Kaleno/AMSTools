"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PasswordInput } from "@/components/password-input";
import { inputClass, primaryButtonClass } from "@/components/ui";
import { safeInternalPath } from "@/lib/safe-redirect";

const REMEMBER_EMAIL_KEY = "ams_remember_email";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const reason = searchParams.get("reason");

  useEffect(() => {
    // Prefill email only. Never restore password from storage.
    setPassword("");
    try {
      const saved = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        setRemember(true);
      }
    } catch {
      /* private mode / blocked storage */
    }
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = (await response.json()) as { error?: string; mustChangePassword?: boolean };
      if (!response.ok) {
        setError(data.error ?? "Gagal masuk.");
        return;
      }
      try {
        if (remember) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim().toLowerCase());
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        /* ignore storage errors */
      }
      if (data.mustChangePassword) {
        router.replace("/change-password");
        router.refresh();
        return;
      }
      router.replace(safeInternalPath(searchParams.get("from")));
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
          Password
        </label>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-steel focus:ring-steel/30"
          />
          Ingat saya
        </label>
        <p className="pl-6 text-xs text-slate-500">Mengingat email di perangkat ini saja. Password tetap diketik manual.</p>
      </div>
      {reason === "password" && !error ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Sesi berakhir karena password diubah. Masuk kembali dengan password baru.
        </p>
      ) : null}
      {reason === "day" && !error ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Sesi berakhir karena hari sudah berganti. Silakan masuk kembali.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className={`${primaryButtonClass} w-full py-2.5`}
      >
        {pending ? "Masuk..." : "Masuk"}
      </button>
    </form>
  );
}
