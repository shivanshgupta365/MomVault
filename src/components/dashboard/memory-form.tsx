"use client";

import { FormEvent, useState } from "react";
import { MEMORY_TYPES } from "@/lib/constants";

interface Props {
  vaultId: string;
  onCreated?: () => void;
}

export function MemoryForm({ vaultId, onCreated }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      vault_id: vaultId,
      title: String(form.get("title") || ""),
      memory_text: String(form.get("memory_text") || ""),
      memory_type: String(form.get("memory_type") || "") || null,
      place_name: String(form.get("place_name") || "") || null,
      approx_year: form.get("approx_year") ? Number(form.get("approx_year")) : null,
      mother_age_at_time: form.get("mother_age_at_time") ? Number(form.get("mother_age_at_time")) : null,
      emotion_tags: String(form.get("emotion_tags") || "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      people_involved: String(form.get("people_involved") || "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      contributor_name: String(form.get("contributor_name") || ""),
      photo_url: String(form.get("photo_url") || "") || null,
    };

    const res = await fetch("/api/memory/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.ok) {
      setMessage(json.error || "Failed to add memory");
      setLoading(false);
      return;
    }

    setMessage(`Memory added. Graph mode: ${json.graph_mode}`);
    event.currentTarget.reset();
    onCreated?.();
    setLoading(false);
  }

  return (
    <form className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm" onSubmit={onSubmit}>
      <h3 className="display text-2xl">Add Memory</h3>
      <label className="field-label">
        Title
        <input className="field-input" name="title" required />
      </label>
      <label className="field-label">
        Memory
        <textarea className="field-input min-h-32" name="memory_text" required />
      </label>
      <label className="field-label">
        Type
        <select className="field-input" name="memory_type">
          <option value="">Select type</option>
          {MEMORY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field-label">
          Place
          <input className="field-input" name="place_name" />
        </label>
        <label className="field-label">
          Approx Year
          <input className="field-input" name="approx_year" type="number" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field-label">
          Mother Age At Time
          <input className="field-input" name="mother_age_at_time" type="number" />
        </label>
        <label className="field-label">
          Contributor Name
          <input className="field-input" name="contributor_name" required />
        </label>
      </div>
      <label className="field-label">
        Emotion Tags (comma separated)
        <input className="field-input" name="emotion_tags" placeholder="gratitude, strength" />
      </label>
      <label className="field-label">
        People Involved (comma separated)
        <input className="field-input" name="people_involved" placeholder="dad, grandma" />
      </label>
      <label className="field-label">
        Photo URL
        <input className="field-input" name="photo_url" placeholder="https://..." />
      </label>
      <button className="btn-primary" disabled={loading} type="submit">
        {loading ? "Saving..." : "Save Memory"}
      </button>
      {message ? <p className="text-sm text-stone-700">{message}</p> : null}
    </form>
  );
}
