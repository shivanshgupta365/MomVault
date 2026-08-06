import type { Memory } from "@/lib/types";

interface Props {
  memories: Memory[];
}

export function MemoryGrid({ memories }: Props) {
  if (memories.length === 0) {
    return (
      <div className="soft-card text-stone-600">No memories yet. Add memories from the dashboard to build this tribute.</div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {memories.map((memory) => (
        <article key={memory.id} className="soft-card h-full">
          <p className="text-xs uppercase tracking-[0.16em] text-rose-700">{memory.memory_type || "memory"}</p>
          <h4 className="mt-2 text-xl font-semibold text-stone-900">{memory.title}</h4>
          <p className="mt-3 whitespace-pre-line text-stone-700">{memory.memory_text}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-600">
            {memory.place_name ? <span className="tag">{memory.place_name}</span> : null}
            {memory.approx_year ? <span className="tag">{memory.approx_year}</span> : null}
            {memory.extracted_qualities?.slice(0, 3).map((quality) => (
              <span className="tag" key={quality}>
                {quality}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
