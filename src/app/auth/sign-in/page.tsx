"use client";

import { FormEvent, useState } from "react";
import { createClientSupabaseClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const supabase = createClientSupabaseClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Magic link sent. Open your email to continue.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell min-h-screen">
      <section className="mx-auto w-full max-w-xl rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
        <p className="eyebrow">MomVault Access</p>
        <h1 className="display mt-2 text-4xl">Sign in to your family vault</h1>
        <p className="mt-4 text-stone-600">
          Use your email and we&apos;ll send a secure magic link.
        </p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-stone-700">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 outline-none ring-0 transition focus:border-rose-400"
              placeholder="you@example.com"
            />
          </label>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? "Sending..." : "Send Magic Link"}
          </button>
        </form>

        {message ? <p className="mt-4 text-sm text-stone-700">{message}</p> : null}
      </section>
    </main>
  );
}
