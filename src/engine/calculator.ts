export interface NormalizedModel {
  id: string;
  name: string;
  provider: string;
  contextLength: number;
  promptPer1M: number;       // USD per 1M input tokens
  completionPer1M: number;   // USD per 1M output tokens
  blendedPer1M: number;      // 3:1 input:output blended USD/1M
  cacheReadPer1M: number | null;
  isFree: boolean;
  supportsTools: boolean;
  supportsReasoning: boolean;
  modality: string;
  created: number;
}

export interface WorkloadConfig {
  mau: number;                  // Monthly Active Users
  sessionsPerUser: number;      // Sessions / user / month
  turnsPerSession: number;      // Multi-turn exchanges per session (1..50)
  systemPromptTokens: number;   // Constant system prompt sent every turn
  inputTokensPerTurn: number;   // New user/tool tokens added each turn
  outputTokensPerTurn: number;  // Assistant tokens produced each turn
  cacheHitRate: number;         // 0..0.95 (cached prefix discount ~75% unless model has explicit cacheReadPer1M)
  batchDiscount: boolean;       // 50% off for async batch workloads
  saasPricePerUser: number;     // USD/mo subscription price to compute Gross Margin %
}

export interface BurnResult {
  modelId: string;
  modelName: string;
  provider: string;
  isFree: boolean;
  contextLength: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  naiveSingleTurnMultiplier: number;
  monthlyCostUsd: number;
  costPerUserUsd: number;
  grossMarginPct: number;
  cacheSavingsUsd: number;
}

export interface TwoTierRoutingResult {
  cheapModel: BurnResult;
  frontierModel: BurnResult;
  cheapTrafficPct: number;
  blendedMonthlyUsd: number;
  blendedCostPerUserUsd: number;
  blendedMarginPct: number;
  savingsVsFrontierUsd: number;
  savingsVsFrontierPct: number;
}

/**
 * Exact Multi-Turn Context Accumulation Math:
 * On turn t (0-indexed: 0..T-1):
 *   prefixHistory(t) = systemPrompt + t * (inputPerTurn + outputPerTurn)
 *   freshInput(t)    = inputPerTurn
 *   output(t)        = outputPerTurn
 *
 * Notice how history grows quadratically with T: sum_{t=0}^{T-1} t = T*(T-1)/2.
 * Cached tokens apply ONLY to prefixHistory (system + prior conversation turns) weighted by cacheHitRate!
 */
export function computeTokenVolumes(cfg: WorkloadConfig): {
  totalSessions: number;
  prefixTokensPerSession: number;
  freshInputTokensPerSession: number;
  outputTokensPerSession: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  cachedPrefixTokens: number;
  uncachedInputTokens: number;
  contextMultiplier: number;
} {
  const T = Math.max(1, Math.min(100, Math.round(cfg.turnsPerSession)));
  const sessions = Math.max(1, cfg.mau) * Math.max(1, cfg.sessionsPerUser);
  const sys = Math.max(0, cfg.systemPromptTokens);
  const inp = Math.max(1, cfg.inputTokensPerTurn);
  const out = Math.max(1, cfg.outputTokensPerTurn);
  const hit = Math.max(0, Math.min(0.95, cfg.cacheHitRate));

  const growthTurns = (T * (T - 1)) / 2;
  const prefixTokensPerSession = T * sys + growthTurns * (inp + out);
  const freshInputTokensPerSession = T * inp;
  const outputTokensPerSession = T * out;

  const totalInputPerSession = prefixTokensPerSession + freshInputTokensPerSession;
  const naiveInputPerSession = T * (sys + inp);
  const contextMultiplier = naiveInputPerSession > 0 ? Number((totalInputPerSession / naiveInputPerSession).toFixed(2)) : 1;

  const totalPrefix = sessions * prefixTokensPerSession;
  const totalFreshInput = sessions * freshInputTokensPerSession;
  const cachedPrefixTokens = Math.round(totalPrefix * hit);
  const uncachedInputTokens = Math.round(totalPrefix * (1 - hit) + totalFreshInput);
  const totalInputTokens = cachedPrefixTokens + uncachedInputTokens;
  const totalOutputTokens = Math.round(sessions * outputTokensPerSession);

  return {
    totalSessions: sessions,
    prefixTokensPerSession,
    freshInputTokensPerSession,
    outputTokensPerSession,
    totalInputTokens,
    totalOutputTokens,
    cachedPrefixTokens,
    uncachedInputTokens,
    contextMultiplier
  };
}

export function calculateModelBurn(model: NormalizedModel, cfg: WorkloadConfig): BurnResult {
  const vol = computeTokenVolumes(cfg);
  const batchMult = cfg.batchDiscount ? 0.5 : 1.0;

  // If explicit cacheReadPer1M exists use it, else standard industry ~25% of input rate (75% discount)
  const effectiveCacheRate =
    model.cacheReadPer1M !== null && model.cacheReadPer1M >= 0
      ? model.cacheReadPer1M
      : model.promptPer1M * 0.25;

  const uncachedCost = (vol.uncachedInputTokens / 1_000_000) * model.promptPer1M;
  const cachedCost = (vol.cachedPrefixTokens / 1_000_000) * effectiveCacheRate;
  const outputCost = (vol.totalOutputTokens / 1_000_000) * model.completionPer1M;

  const noCacheInputCost = (vol.totalInputTokens / 1_000_000) * model.promptPer1M;
  const rawMonthly = (uncachedCost + cachedCost + outputCost) * batchMult;
  const rawNoCacheMonthly = (noCacheInputCost + outputCost) * batchMult;

  const monthlyCostUsd = Number(rawMonthly.toFixed(2));
  const cacheSavingsUsd = Number(Math.max(0, rawNoCacheMonthly - rawMonthly).toFixed(2));
  const costPerUserUsd = Number((monthlyCostUsd / Math.max(1, cfg.mau)).toFixed(4));
  const grossMarginPct =
    cfg.saasPricePerUser > 0
      ? Number((((cfg.saasPricePerUser - costPerUserUsd) / cfg.saasPricePerUser) * 100).toFixed(1))
      : 0;

  return {
    modelId: model.id,
    modelName: model.name,
    provider: model.provider,
    isFree: model.isFree,
    contextLength: model.contextLength,
    totalInputTokens: vol.totalInputTokens,
    totalOutputTokens: vol.totalOutputTokens,
    naiveSingleTurnMultiplier: vol.contextMultiplier,
    monthlyCostUsd,
    costPerUserUsd,
    grossMarginPct,
    cacheSavingsUsd
  };
}

export function calculateTwoTierRouting(
  cheapModel: NormalizedModel,
  frontierModel: NormalizedModel,
  cfg: WorkloadConfig,
  cheapTrafficPct = 80
): TwoTierRoutingResult {
  const pct = Math.max(0, Math.min(100, cheapTrafficPct));
  const cheap = calculateModelBurn(cheapModel, cfg);
  const frontier = calculateModelBurn(frontierModel, cfg);

  const blendedMonthlyUsd = Number(
    (cheap.monthlyCostUsd * (pct / 100) + frontier.monthlyCostUsd * ((100 - pct) / 100)).toFixed(2)
  );
  const blendedCostPerUserUsd = Number((blendedMonthlyUsd / Math.max(1, cfg.mau)).toFixed(4));
  const blendedMarginPct =
    cfg.saasPricePerUser > 0
      ? Number((((cfg.saasPricePerUser - blendedCostPerUserUsd) / cfg.saasPricePerUser) * 100).toFixed(1))
      : 0;
  const savingsVsFrontierUsd = Number(Math.max(0, frontier.monthlyCostUsd - blendedMonthlyUsd).toFixed(2));
  const savingsVsFrontierPct =
    frontier.monthlyCostUsd > 0
      ? Number(((savingsVsFrontierUsd / frontier.monthlyCostUsd) * 100).toFixed(1))
      : 0;

  return {
    cheapModel: cheap,
    frontierModel: frontier,
    cheapTrafficPct: pct,
    blendedMonthlyUsd,
    blendedCostPerUserUsd,
    blendedMarginPct,
    savingsVsFrontierUsd,
    savingsVsFrontierPct
  };
}
