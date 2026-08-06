"use client";

import { useState } from "react";

interface Props {
  vaultId: string;
}

type ResultMap = {
  letter?: string;
  short_card?: string;
  speech?: string;
  timeline?: string;
  qualities?: string;
};

export function GenerateActions({ vaultId }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [results, setResults] = useState<ResultMap>({});

  async function run(path: string, key: keyof ResultMap) {
    setLoading(key);
    setStatus(null);

    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vault_id: vaultId }),
    });
    const json = await res.json();

    if (!res.ok || !json.ok) {
      setStatus(json.error || "Generation failed");
      setLoading(null);
      return;
    }

    if (path.includes("letter")) {
      setResults((prev) => ({
        ...prev,
        letter: json.data.artifacts.letter,
        short_card: json.data.artifacts.short_card,
        speech: json.data.artifacts.speech,
      }));
    } else {
      setResults((prev) => ({ ...prev, [key]: json.data[key] }));
    }

    setStatus(`Generated with graph mode: ${json.data.graph_mode || "limited"}`);
    setLoading(null);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" onClick={() => run("/api/generate/letter", "letter")} disabled={loading !== null}>
          {loading === "letter" ? "Generating..." : "Generate Letter + Card + Speech"}
        </button>
        <button className="btn-secondary" onClick={() => run("/api/generate/timeline", "timeline")} disabled={loading !== null}>
          {loading === "timeline" ? "Generating..." : "Generate Timeline"}
        </button>
        <button className="btn-secondary" onClick={() => run("/api/generate/qualities", "qualities")} disabled={loading !== null}>
          {loading === "qualities" ? "Generating..." : "Generate Qualities"}
        </button>
      </div>
      {status ? <p className="text-sm text-stone-700">{status}</p> : null}

      {results.letter ? (
        <article className="soft-card">
          <h4 className="text-xl font-semibold">Tribute Letter Preview</h4>
          <p className="mt-3 whitespace-pre-line text-stone-700">{results.letter.slice(0, 700)}...</p>
        </article>
      ) : null}

      {results.timeline ? (
        <article className="soft-card">
          <h4 className="text-xl font-semibold">Timeline Preview</h4>
          <p className="mt-3 whitespace-pre-line text-stone-700">{results.timeline}</p>
        </article>
      ) : null}

      {results.qualities ? (
        <article className="soft-card">
          <h4 className="text-xl font-semibold">Qualities Preview</h4>
          <p className="mt-3 whitespace-pre-line text-stone-700">{results.qualities}</p>
        </article>
      ) : null}
    </section>
  );
}
