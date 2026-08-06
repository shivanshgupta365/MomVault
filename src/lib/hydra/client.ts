import type { HydraEntity, HydraGraphSummary, HydraRelation, Memory, MemoryExtraction, Vault } from "@/lib/types";

const baseUrl = process.env.HYDRADB_BASE_URL;
const apiKey = process.env.HYDRADB_API_KEY;
const tenantId = process.env.HYDRADB_TENANT_ID;

export function isHydraConfigured() {
  return Boolean(baseUrl && apiKey && tenantId);
}

async function hydraFetch(path: string, payload: unknown) {
  if (!isHydraConfigured()) {
    throw new Error("HydraDB is not configured");
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "x-tenant-id": tenantId!,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HydraDB error ${res.status}: ${txt}`);
  }

  return res.json().catch(() => ({}));
}

export function buildHydraPayload(vault: Vault, memory: Memory, extraction: MemoryExtraction, contributorName: string) {
  const entities: HydraEntity[] = [
    {
      type: "Vault",
      external_id: vault.id,
      label: `${vault.mother_name} Vault`,
      metadata: { slug: vault.slug },
    },
    {
      type: "Mother",
      external_id: `mother:${vault.id}`,
      label: vault.mother_name,
      metadata: { nickname: vault.mother_nickname, relationship_to_mother: vault.relationship_to_mother },
    },
    {
      type: "Memory",
      external_id: memory.id,
      label: memory.title,
      metadata: {
        summary: extraction.summary,
        memory_type: memory.memory_type,
        emotional_tone: extraction.emotional_tone,
      },
    },
    {
      type: "Contributor",
      external_id: `contributor:${vault.id}:${contributorName.toLowerCase().replace(/\s+/g, "-")}`,
      label: contributorName,
    },
  ];

  if (memory.place_name || extraction.place) {
    entities.push({
      type: "Place",
      external_id: `place:${vault.id}:${(memory.place_name || extraction.place).toLowerCase().replace(/\s+/g, "-")}`,
      label: memory.place_name || extraction.place,
    });
  }

  extraction.themes.forEach((theme) => {
    entities.push({ type: "Theme", external_id: `theme:${vault.id}:${theme}`, label: theme });
  });

  extraction.qualities.forEach((quality) => {
    entities.push({ type: "Quality", external_id: `quality:${vault.id}:${quality}`, label: quality });
  });

  extraction.time_clues.forEach((time) => {
    entities.push({ type: "TimePeriod", external_id: `time:${vault.id}:${time.toLowerCase().replace(/\s+/g, "-")}`, label: time });
  });

  const contributorEntityId = `contributor:${vault.id}:${contributorName.toLowerCase().replace(/\s+/g, "-")}`;
  const relations: HydraRelation[] = [
    {
      from_type: "Vault",
      from_external_id: vault.id,
      relation: "HAS_SUBJECT",
      to_type: "Mother",
      to_external_id: `mother:${vault.id}`,
    },
    {
      from_type: "Vault",
      from_external_id: vault.id,
      relation: "HAS_MEMORY",
      to_type: "Memory",
      to_external_id: memory.id,
    },
    {
      from_type: "Contributor",
      from_external_id: contributorEntityId,
      relation: "SHARED",
      to_type: "Memory",
      to_external_id: memory.id,
    },
    {
      from_type: "Memory",
      from_external_id: memory.id,
      relation: "ABOUT",
      to_type: "Mother",
      to_external_id: `mother:${vault.id}`,
    },
  ];

  if (memory.place_name || extraction.place) {
    relations.push({
      from_type: "Memory",
      from_external_id: memory.id,
      relation: "OCCURRED_AT",
      to_type: "Place",
      to_external_id: `place:${vault.id}:${(memory.place_name || extraction.place).toLowerCase().replace(/\s+/g, "-")}`,
    });
  }

  extraction.themes.forEach((theme) => {
    relations.push({
      from_type: "Memory",
      from_external_id: memory.id,
      relation: "REFLECTS",
      to_type: "Theme",
      to_external_id: `theme:${vault.id}:${theme}`,
    });
  });

  extraction.qualities.forEach((quality) => {
    relations.push({
      from_type: "Memory",
      from_external_id: memory.id,
      relation: "HIGHLIGHTS",
      to_type: "Quality",
      to_external_id: `quality:${vault.id}:${quality}`,
    });
  });

  extraction.time_clues.forEach((time) => {
    relations.push({
      from_type: "Memory",
      from_external_id: memory.id,
      relation: "BELONGS_TO",
      to_type: "TimePeriod",
      to_external_id: `time:${vault.id}:${time.toLowerCase().replace(/\s+/g, "-")}`,
    });
  });

  return {
    entities: dedupeEntities(entities),
    relations: dedupeRelations(relations),
  };
}

function dedupeEntities(entities: HydraEntity[]) {
  const map = new Map<string, HydraEntity>();
  entities.forEach((entity) => {
    map.set(`${entity.type}:${entity.external_id}`, entity);
  });
  return [...map.values()];
}

function dedupeRelations(relations: HydraRelation[]) {
  const map = new Map<string, HydraRelation>();
  relations.forEach((relation) => {
    map.set(
      `${relation.from_type}:${relation.from_external_id}:${relation.relation}:${relation.to_type}:${relation.to_external_id}`,
      relation,
    );
  });
  return [...map.values()];
}

export async function upsertHydraMemory(
  vault: Vault,
  memory: Memory,
  extraction: MemoryExtraction,
  contributorName: string,
): Promise<{ graph_mode: "full" | "limited"; warning?: string }> {
  if (!isHydraConfigured()) {
    return { graph_mode: "limited", warning: "HydraDB credentials missing" };
  }

  const payload = buildHydraPayload(vault, memory, extraction, contributorName);

  try {
    for (const entity of payload.entities) {
      await hydraFetch("/graph/entities/upsert", entity);
    }

    for (const relation of payload.relations) {
      await hydraFetch("/graph/relations/upsert", relation);
    }

    return { graph_mode: "full" };
  } catch (error) {
    try {
      await hydraFetch("/memories/add_memory", {
        memory: {
          id: memory.id,
          vault_id: vault.id,
          text: memory.memory_text,
          summary: extraction.summary,
          themes: extraction.themes,
          qualities: extraction.qualities,
        },
      });
      return { graph_mode: "limited", warning: "Graph endpoints unavailable, fallback to memory ingest" };
    } catch {
      return { graph_mode: "limited", warning: (error as Error).message };
    }
  }
}

export async function getHydraSummary(vaultId: string, question?: string): Promise<HydraGraphSummary> {
  if (!isHydraConfigured()) {
    return {
      graph_mode: "limited",
      themes: [],
      qualities: [],
      important_places: [],
      related_memories: [],
    };
  }

  try {
    const response = await hydraFetch("/recall/full_recall", {
      query: question || `Summarize major themes and qualities for vault ${vaultId}`,
      context: { vault_id: vaultId },
      top_k: 20,
    });

    return {
      graph_mode: "full",
      themes: (response.themes as string[]) || [],
      qualities: (response.qualities as string[]) || [],
      important_places: (response.important_places as string[]) || [],
      related_memories: (response.related_memories as string[]) || [],
    };
  } catch {
    return {
      graph_mode: "limited",
      themes: [],
      qualities: [],
      important_places: [],
      related_memories: [],
    };
  }
}
