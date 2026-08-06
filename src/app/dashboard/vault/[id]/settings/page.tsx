"use client";

import { useState } from "react";

interface Props {
  params: { id: string };
}

export default function VaultSettingsPage({ params }: Props) {
  const [status, setStatus] = useState<string | null>(null);

  async function setPrivacy(mode: "private" | "link") {
    const res = await fetch("/api/share/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vault_id: params.id, privacy_mode: mode }),
    });

    const json = await res.json();
    if (!res.ok || !json.ok) {
      setStatus(json.error || "Failed to update privacy");
      return;
    }

    const shareUrl = `${window.location.origin}/vault/${json.data.slug}`;
    setStatus(
      mode === "link"
        ? `Share enabled. Tribute URL: ${shareUrl}`
        : "Vault set to private.",
    );
  }

  return (
    <section className="space-y-5">
      <h1 className="display text-4xl">Vault Settings</h1>
      <div className="soft-card space-y-3">
        <p className="text-stone-700">Choose whether this vault stays private or can be viewed through a shareable link.</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn-secondary" onClick={() => setPrivacy("private")}>
            Set Private
          </button>
          <button className="btn-primary" onClick={() => setPrivacy("link")}>
            Enable Share Link
          </button>
        </div>
        {status ? <p className="text-sm text-stone-700">{status}</p> : null}
      </div>
    </section>
  );
}
