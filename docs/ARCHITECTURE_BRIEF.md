# TokenPulse — Architecture & Visual Design Brief (`tokenpulse/docs/ARCHITECTURE_BRIEF.md`)

## 1. Positioning
- **Product Name**: **TokenPulse** (`tokenpulse.wyb-iiqe.workers.dev`)
- **One-liner**: *Model your real multi-turn AI agent burn rate, SaaS unit economics, and live LLM price drops across 300+ live OpenRouter models.*
- **Core Problem Solved**: Naive token calculators ignore **multi-turn context accumulation** (each turn re-sends prior prompt + completion history, making a 12-turn coding or support agent cost 6x–12x more than single-turn math!) and **prompt-cache hit rates** + **2-tier model routing**. TokenPulse gives builders instant, honest unit economics before they ship.

## 2. Core Features
1. **Interactive Multi-Turn Agent Burn & SaaS Margin Simulator (100% client-side, instant):**
   - Presets: `Coding Agent (12 turns)`, `RAG Support Bot (6 turns)`, `Doc Extractor (1 turn)`, `Voice/Chat Companion (20 turns)`.
   - Controls: `MAU (Monthly Active Users)`, `Sessions/User/Mo`, `Turns/Session`, `System Prompt Tokens`, `Input/Turn`, `Output/Turn`, `Prompt Cache Hit %` (0–90%), `Batch 50% Discount` toggle, `SaaS Plan Price ($/mo)`.
   - Real-time outputs: **Total Monthly Bill**, **Cost / Active User**, **SaaS Gross Margin %**, **Cheapest High-Capability Model**, **Savings vs. Frontier Flagship**, and a **Side-by-Side Live Cost & Margin Table** across flagship & open-weight models!
   - 1-click **Copy Shareable Architecture Link** (URL params) + **Export Markdown Spec** + **2-Tier Routing Optimizer** (e.g. 80% cheap model + 20% frontier escalation).
2. **Live 300+ Model Pricing & Free-Tier Explorer (`openrouter.ai/api/v1/models`):**
   - Searchable, filterable (`All`, `Free (:free)`, `Budget <$0.50/1M`, `Frontier`, `1M+ Context`, `Tool Calling`), sortable by Blended $/1M, Input $/1M, Output $/1M, or Context Length.
3. **Autonomous Price-Drop & New Launch Changelog (`/changelog` & `/api/v1/changelog`):**
   - Refreshed every 12h by BOTH **Cloudflare Worker Cron** AND **GitHub Actions** fetching `https://openrouter.ai/api/v1/models`, diffing prices & newly launched models automatically!
4. **Monetization Hooks (`src/config/monetization.ts`):**
   - High-CPC contextual developer/cloud partner links (OpenRouter, Cloudflare Workers AI, RunPod, Helicone, DigitalOcean).
   - `$15` One-Time Pro Pass (CSV full dataset export + Price-Drop Email/Webhook Alerts + Unit Economics Markdown Deck).
   - `$199/mo` Featured Inference Provider Sponsor slot -> live KV lead capture (`POST /api/v1/leads`).
5. **Bilingual EN / 中文 Toggle** + Self-Dogfooding `/robots.txt`, `/llms.txt`, `/sitemap.xml`, `/api/v1/models`, `/api/v1/openapi.json`.

## 3. Visual Direction (Contrast to CitePulse — Resend / Linear Dark Obsidian Financial Terminal)
- **Canvas**: True Obsidian `#090A0C`, Secondary Surface `#111317`, Active Surface `#161920`, Structural Hairlines `1px solid #22262E` (zero drop shadows, zero purple neon glows, zero card-in-card nesting!).
- **Ink**: Crisp Off-White `#F2F4F7`, Secondary `#9CA3AF`, Muted Accessible `#7E8694` (≥4.5:1 on `#090A0C`!).
- **Semantic Finance Indicators**:
  - Healthy Margin / Free / Savings: Signal Emerald `#34D399`
  - Watch / Moderate Burn: Warm Amber `#F59E0B`
  - Negative Margin / High Burn: Signal Coral `#F87171`
  - Primary Action CTA: Crisp High-Contrast Light Button `#F2F4F7` with `#090A0C` text (Linear/Resend signature contrast — zero purple gradient!).
- **Typography**: Crisp Geometric Grotesk (`Inter`) for UI/headings (`-0.03em` tracking) + strict `JetBrains Mono` (`tabular-nums`) for every dollar figure (`$0.42/user`), margin (`84.2%`), token count (`128k`), and micro-label.
