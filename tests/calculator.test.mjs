import test from "node:test";
import assert from "node:assert/strict";
import { computeTokenVolumes, calculateModelBurn, calculateTwoTierRouting } from "../src/engine/calculator.ts";
import { diffCatalogSnapshots } from "../src/engine/openrouter.ts";

test("computeTokenVolumes models multi-turn quadratic context growth accurately", () => {
  const vol = computeTokenVolumes({
    mau: 100,
    sessionsPerUser: 10,
    turnsPerSession: 10,
    systemPromptTokens: 1000,
    inputTokensPerTurn: 200,
    outputTokensPerTurn: 300,
    cacheHitRate: 0.5,
    batchDiscount: false,
    saasPricePerUser: 20
  });
  // growthTurns = 10*9/2 = 45; prefix/session = 10*1000 + 45*(200+300) = 10000 + 22500 = 32500
  assert.equal(vol.prefixTokensPerSession, 32500);
  assert.equal(vol.freshInputTokensPerSession, 2000);
  assert.equal(vol.outputTokensPerSession, 3000);
  assert.ok(vol.contextMultiplier > 2.5, "10-turn agent must multiply context tokens >2.5x over naive math");
});

test("calculateTwoTierRouting blends 80/20 cheap+frontier with accurate margin savings", () => {
  const cheap = {
    id: "google/gemini-flash", name: "Gemini Flash", provider: "google", contextLength: 1000000,
    promptPer1M: 0.15, completionPer1M: 0.6, blendedPer1M: 0.2625, cacheReadPer1M: 0.0375,
    isFree: false, supportsTools: true, supportsReasoning: false, modality: "text->text", created: 1700000000
  };
  const frontier = {
    id: "anthropic/claude-opus", name: "Claude Opus", provider: "anthropic", contextLength: 200000,
    promptPer1M: 15, completionPer1M: 75, blendedPer1M: 30, cacheReadPer1M: 1.5,
    isFree: false, supportsTools: true, supportsReasoning: true, modality: "text->text", created: 1700000000
  };
  const cfg = {
    mau: 500, sessionsPerUser: 12, turnsPerSession: 8, systemPromptTokens: 1500,
    inputTokensPerTurn: 250, outputTokensPerTurn: 450, cacheHitRate: 0.6, batchDiscount: false, saasPricePerUser: 29
  };
  const res = calculateTwoTierRouting(cheap, frontier, cfg, 80);
  assert.ok(res.blendedMonthlyUsd < res.frontierModel.monthlyCostUsd * 0.3);
  assert.ok(res.savingsVsFrontierPct > 70);
});

test("diffCatalogSnapshots detects price drops and newly launched models", () => {
  const m1 = {
    id: "acme/model-a", name: "Model A", provider: "acme", contextLength: 128000,
    promptPer1M: 2, completionPer1M: 6, blendedPer1M: 3, cacheReadPer1M: null,
    isFree: false, supportsTools: true, supportsReasoning: false, modality: "text->text", created: 1700000000
  };
  const snap1 = diffCatalogSnapshots(null, [m1], "2026-12-25T00:00:00Z");
  const m1Cheaper = { ...m1, promptPer1M: 1, completionPer1M: 3, blendedPer1M: 1.5 };
  const m2New = { ...m1, id: "acme/model-b", name: "Model B", isFree: true, promptPer1M: 0, completionPer1M: 0, blendedPer1M: 0 };
  const snap2 = diffCatalogSnapshots(snap1, [m1Cheaper, m2New], "2026-12-26T00:00:00Z");
  assert.equal(snap2.changelog[0].type, "price_drop");
  assert.equal(snap2.changelog[0].deltaPct, -50);
  assert.equal(snap2.changelog[1].type, "new_model");
});
