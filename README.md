# TokenPulse — Live LLM API & AI Agent Burn-Rate Observatory

[![AI Search Readiness](https://citepulse.wyb-iiqe.workers.dev/badge/tokenpulse.wyb-iiqe.workers.dev.svg)](https://citepulse.wyb-iiqe.workers.dev/r/tokenpulse.wyb-iiqe.workers.dev)
[![Live Demo](https://img.shields.io/badge/Live_Terminal-tokenpulse.wyb--iiqe.workers.dev-0f766e?style=flat-square)](https://tokenpulse.wyb-iiqe.workers.dev)
[![Models](https://img.shields.io/badge/OpenRouter_Radar-481_Live_Models-111318?style=flat-square)](https://tokenpulse.wyb-iiqe.workers.dev)

Live financial telemetry terminal modeling **multi-turn AI agent context accumulation**, **prompt-cache savings**, **2-tier model routing**, and **SaaS gross margins** across **480+ live OpenRouter models** — running on **Cloudflare Workers + KV + Cron** with automated **GitHub Actions** 12-hour price-drop tracking.

- **Live App**: [https://tokenpulse.wyb-iiqe.workers.dev](https://tokenpulse.wyb-iiqe.workers.dev)
- **Live Models JSON API**: `GET https://tokenpulse.wyb-iiqe.workers.dev/api/v1/models`
- **Live Price-Drop Changelog API**: `GET https://tokenpulse.wyb-iiqe.workers.dev/api/v1/changelog`
- **Programmatic Burn Simulator API**: `GET https://tokenpulse.wyb-iiqe.workers.dev/api/v1/simulate?mau=500&turns=12&price=29`
- **OpenAPI 3.1 Schema**: `GET https://tokenpulse.wyb-iiqe.workers.dev/api/v1/openapi.json`

## Why Naive Token Calculators Lie
In a multi-turn AI agent, each turn re-sends prior prompt and completion history. Over $T$ turns, prefix tokens grow quadratically as $\frac{T(T-1)}{2}(\text{in} + \text{out})$, making a 12-turn coding or support agent cost **4x–10x more** than naive single-turn estimates. TokenPulse models this exact curve alongside prompt-cache hit rates, 50% async batch discounts, and 80/20 two-tier cheap+frontier routing.

## Autonomous Operations
- **Cloudflare Worker Cron (`0 */12 * * *`)**: Fetches `https://openrouter.ai/api/v1/models` directly from Cloudflare's edge, diffs against `TOKENPULSE_KV`, and publishes new launches & price drops automatically.
- **GitHub Actions Radar (`.github/workflows/daily-price-radar.yml`)**: Runs every 12 hours, verifies math tests, updates `src/data/models-snapshot.json`, and archives daily history in `data/daily-history/`.

## Monetization Plug-in (`src/config/monetization.ts`)
Configure your Stripe Payment Link / Polar.sh / Gumroad URLs for the `$15` Pro Export & Alert Pass, `$199/mo` Featured Inference Provider Sponsor slot, and developer/GPU partner links (OpenRouter, Cloudflare AI Gateway, Helicone, RunPod). Unconfigured CTAs automatically capture leads in Cloudflare KV (`POST /api/v1/leads`).
