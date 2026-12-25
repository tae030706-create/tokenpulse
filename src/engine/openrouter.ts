import type { NormalizedModel } from "./calculator.ts";

export interface ModelPriceChange {
  id: string;
  name: string;
  type: "new_model" | "price_drop" | "price_increase";
  oldBlendedPer1M?: number;
  newBlendedPer1M: number;
  deltaPct?: number;
  detectedAt: string;
}

export interface CatalogSnapshot {
  fetchedAt: string;
  totalModels: number;
  freeModelsCount: number;
  budgetModelsCount: number;
  millionContextCount: number;
  medianBlendedPer1M: number;
  models: NormalizedModel[];
  changelog: ModelPriceChange[];
}

interface RawOrModel {
  id?: string;
  name?: string;
  created?: number;
  context_length?: number;
  architecture?: { modality?: string };
  supported_parameters?: string[];
  pricing?: {
    prompt?: string;
    completion?: string;
    input_cache_read?: string;
  };
}

function parsePer1M(perTokenStr: string | undefined): number {
  const n = Number(perTokenStr);
  if (!Number.isFinite(n) || n < 0) return -1;
  return Number((n * 1_000_000).toFixed(4));
}

export function normalizeOpenRouterPayload(rawList: RawOrModel[]): NormalizedModel[] {
  const out: NormalizedModel[] = [];
  for (const m of rawList) {
    if (!m.id || !m.name) continue;
    const promptPer1M = parsePer1M(m.pricing?.prompt);
    const completionPer1M = parsePer1M(m.pricing?.completion);
    if (promptPer1M < 0 || completionPer1M < 0) continue; // skip negative/dynamic router sentinels

    const provider = m.id.includes("/") ? m.id.split("/")[0] : "other";
    const isFree = promptPer1M === 0 && completionPer1M === 0;
    const blendedPer1M = Number(((promptPer1M * 3 + completionPer1M) / 4).toFixed(4));
    const cacheRaw = m.pricing?.input_cache_read !== undefined ? parsePer1M(m.pricing.input_cache_read) : -1;
    const params = Array.isArray(m.supported_parameters) ? m.supported_parameters : [];
    const supportsTools = params.includes("tools") || params.includes("tool_choice");
    const supportsReasoning = params.includes("reasoning") || params.includes("include_reasoning") || /reason|r1|o3|o4|thinking|pro|opus|sonnet/i.test(m.id);

    out.push({
      id: m.id,
      name: m.name.slice(0, 72),
      provider,
      contextLength: Number(m.context_length || 0),
      promptPer1M,
      completionPer1M,
      blendedPer1M,
      cacheReadPer1M: cacheRaw >= 0 ? cacheRaw : null,
      isFree,
      supportsTools,
      supportsReasoning,
      modality: m.architecture?.modality || "text->text",
      created: Number(m.created || 0)
    });
  }
  // Sort newest / notable flagship & low-cost cleanly: paid sorted by blended, free grouped cleanly
  out.sort((a, b) => b.created - a.created || a.blendedPer1M - b.blendedPer1M);
  return out;
}

export function diffCatalogSnapshots(
  prev: CatalogSnapshot | null,
  nextModels: NormalizedModel[],
  fetchedAt = new Date().toISOString()
): CatalogSnapshot {
  const paidBlended = nextModels.filter((m) => !m.isFree).map((m) => m.blendedPer1M).sort((a, b) => a - b);
  const medianBlendedPer1M = paidBlended.length
    ? Number(paidBlended[Math.floor(paidBlended.length / 2)].toFixed(3))
    : 0;

  let changelog: ModelPriceChange[] = prev?.changelog ? [...prev.changelog] : [];

  if (prev && prev.models.length > 0) {
    const prevMap = new Map(prev.models.map((m) => [m.id, m]));
    const freshEvents: ModelPriceChange[] = [];

    for (const m of nextModels) {
      const old = prevMap.get(m.id);
      if (!old) {
        freshEvents.push({
          id: m.id,
          name: m.name,
          type: "new_model",
          newBlendedPer1M: m.blendedPer1M,
          detectedAt: fetchedAt
        });
      } else if (Math.abs(m.blendedPer1M - old.blendedPer1M) > 0.005) {
        const deltaPct = old.blendedPer1M > 0
          ? Number((((m.blendedPer1M - old.blendedPer1M) / old.blendedPer1M) * 100).toFixed(1))
          : 0;
        freshEvents.push({
          id: m.id,
          name: m.name,
          type: m.blendedPer1M < old.blendedPer1M ? "price_drop" : "price_increase",
          oldBlendedPer1M: old.blendedPer1M,
          newBlendedPer1M: m.blendedPer1M,
          deltaPct,
          detectedAt: fetchedAt
        });
      }
    }
    changelog = [...freshEvents, ...changelog].slice(0, 80);
  } else {
    // Initial seed changelog: highlight newest 15 launched models by created timestamp
    changelog = nextModels
      .slice()
      .sort((a, b) => b.created - a.created)
      .slice(0, 15)
      .map((m) => ({
        id: m.id,
        name: m.name,
        type: "new_model" as const,
        newBlendedPer1M: m.blendedPer1M,
        detectedAt: m.created > 0 ? new Date(m.created * 1000).toISOString() : fetchedAt
      }));
  }

  return {
    fetchedAt,
    totalModels: nextModels.length,
    freeModelsCount: nextModels.filter((m) => m.isFree).length,
    budgetModelsCount: nextModels.filter((m) => !m.isFree && m.blendedPer1M <= 0.5).length,
    millionContextCount: nextModels.filter((m) => m.contextLength >= 1_000_000).length,
    medianBlendedPer1M,
    models: nextModels,
    changelog
  };
}

export async function fetchLiveOpenRouterModels(): Promise<NormalizedModel[]> {
  const res = await fetch("https://openrouter.ai/api/v1/models", {
    headers: { "User-Agent": "TokenPulse-Radar/1.0", Accept: "application/json" }
  });
  if (!res.ok) throw new Error(`OpenRouter API returned HTTP ${res.status}`);
  const payload = (await res.json()) as { data?: RawOrModel[] };
  return normalizeOpenRouterPayload(payload.data || []);
}
