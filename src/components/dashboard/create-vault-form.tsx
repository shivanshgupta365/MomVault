"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function CreateVaultForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    const payload = {
      mother_name: String(form.get("mother_name") || ""),
      mother_nickname: String(form.get("mother_nickname") || "") || null,
      relationship_to_mother: String(form.get("relationship_to_mother") || "") || null,
      short_description: String(form.get("short_description") || "") || null,
      cover_image_url: String(form.get("cover_image_url") || "") || null,
      privacy_mode: String(form.get("privacy_mode") || "private"),
    };

    const res = await fetch("/api/vault/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json.error || "Could not create vault");
      setLoading(false);
      return;
    }

    router.push(`/dashboard/vault/${json.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="display text-3xl">Create a MomVault</h2>

      <label className="field-label">
        Mother&apos;s Name
        <input className="field-input" name="mother_name" required />
      </label>

      <label className="field-label">
        Nickname
        <input className="field-input" name="mother_nickname" />
      </label>

      <label className="field-label">
        Your Relationship
        <input className="field-input" name="relationship_to_mother" placeholder="Daughter / Son / Family" />
      </label>

      <label className="field-label">
        Short Description
        <textarea className="field-input min-h-24" name="short_description" />
      </label>

      <label className="field-label">
        Cover Image URL
        <input className="field-input" name="cover_image_url" placeholder="https://..." />
      </label>

      <label className="field-label">
        Privacy
        <select className="field-input" name="privacy_mode" defaultValue="private">
          <option value="private">Private</option>
          <option value="link">Shareable Link</option>
        </select>
      </label>

      <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
        {loading ? "Creating..." : "Create Vault"}
      </button>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
