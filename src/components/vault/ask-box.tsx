"use client";

import { FormEvent, useState } from "react";

interface Props {
  vaultId: string;
}

export function AskBox({ vaultId }: Props) {
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const question = String(form.get("question") || "");

    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vault_id: vaultId, question }),
    });

    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Could not generate answer");
      setLoading(false);
      return;
    }

    setAnswer(json.data.answer);
    setLoading(false);
  }

  return (
    <section className="soft-card">
      <h3 className="display text-3xl">Ask MomVault</h3>
      <p className="mt-2 text-stone-600">
        Ask reflection questions grounded only in this vault&apos;s memories and graph context.
      </p>

      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3 md:flex-row">
        <input
          className="field-input"
          name="question"
          placeholder="Which memories show her strength most clearly?"
          required
        />
        <button className="btn-primary min-w-40" disabled={loading} type="submit">
          {loading ? "Reflecting..." : "Ask"}
        </button>
      </form>

      {error ? <p className="mt-4 text-red-700">{error}</p> : null}
      {answer ? <p className="mt-4 whitespace-pre-line text-stone-700">{answer}</p> : null}
    </section>
  );
}
