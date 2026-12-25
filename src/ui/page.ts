import { MONETIZATION_CONFIG } from "../config/monetization.ts";
import type { CatalogSnapshot } from "../engine/openrouter.ts";

function esc(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeJson(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

// Locked Linear/Resend Dark Obsidian Financial Telemetry tokens from tokenpulse/docs/design/tokens.css
const TOKENS_CSS = `
:root {
  color-scheme: dark;
  --tp-canvas: #090a0c;
  --tp-panel: #111317;
  --tp-active: #161920;
  --tp-rail: #22262e;
  --tp-control: #5a6272;
  --tp-ink: #f2f4f7;
  --tp-ink-2: #9ca3af;
  --tp-muted: #8c95a6;
  --tp-emerald: #34d399;
  --tp-amber: #f59e0b;
  --tp-coral: #f87171;
  --tp-sans: Inter, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  --tp-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, "PingFang SC", monospace;
  --tp-r: 6px;
  --tp-pad: 24px;
  --tp-line: 1px solid var(--tp-rail);
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: var(--tp-canvas); color: var(--tp-ink); font: 14px/1.5 var(--tp-sans); -webkit-font-smoothing: antialiased; }
h1, h2, h3, p { margin: 0; }
h1, h2, h3 { letter-spacing: -0.03em; line-height: 1.2; }
h2 { font-size: 18px; font-weight: 600; }
a { color: inherit; text-underline-offset: 3px; }
button, input, select { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid var(--tp-ink); outline-offset: 2px; }
.tp-num { font-family: var(--tp-mono); font-variant-numeric: tabular-nums; }
.tp-label { font: 500 11px/1.4 var(--tp-mono); letter-spacing: .06em; text-transform: uppercase; color: var(--tp-muted); }
:lang(zh) :is(h1, h2, h3, .tp-label) { letter-spacing: 0; text-transform: none; }
.is-good { color: var(--tp-emerald); }
.is-watch { color: var(--tp-amber); }
.is-burn { color: var(--tp-coral); }
.tp-frame { max-width: 1280px; margin: 0 auto; border-inline: var(--tp-line); min-height: 100vh; }
.tp-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px var(--tp-pad); border-bottom: var(--tp-line); }
.tp-brand { font-weight: 600; letter-spacing: -0.02em; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
.tp-brand i { width: 8px; height: 8px; border-radius: 50%; background: var(--tp-emerald); display: inline-block; }
.tp-nav { display: flex; align-items: center; gap: 20px; font-size: 13px; color: var(--tp-ink-2); }
.tp-nav a { text-decoration: none; }
.tp-nav a:hover { color: var(--tp-ink); }
.tp-hero { padding: 36px var(--tp-pad) 28px; border-bottom: var(--tp-line); }
.tp-hero h1 { font-size: clamp(28px, 4.2vw, 44px); font-weight: 600; margin: 10px 0 12px; max-width: 24ch; }
.tp-hero p { color: var(--tp-ink-2); max-width: 72ch; font-size: 15px; }
.tp-section { padding: var(--tp-pad); border-bottom: var(--tp-line); }
.tp-sim { display: grid; grid-template-columns: 330px minmax(0, 1fr); border-bottom: var(--tp-line); }
.tp-controls { background: var(--tp-panel); border-right: var(--tp-line); padding: var(--tp-pad); }
.tp-results { min-width: 0; display: flex; flex-direction: column; }
.tp-btn { min-height: 36px; padding: 0 14px; border: 1px solid var(--tp-control); border-radius: var(--tp-r); background: transparent; font-weight: 500; font-size: 13px; cursor: pointer; transition: background-color .12s; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; }
.tp-btn:hover { background: var(--tp-active); }
.tp-btn--primary { background: var(--tp-ink); border-color: var(--tp-ink); color: var(--tp-canvas); }
.tp-btn--primary:hover { background: #d9dde3; }
.tp-input, .tp-select { min-height: 36px; padding: 0 10px; border: 1px solid var(--tp-control); border-radius: var(--tp-r); background: var(--tp-canvas); color: var(--tp-ink); font-size: 13px; }
.tp-kpis { display: grid; grid-template-columns: 1.45fr repeat(3, minmax(0, 1fr)); gap: 1px; background: var(--tp-rail); border-bottom: var(--tp-line); }
.tp-kpi { background: var(--tp-canvas); padding: 18px var(--tp-pad); min-width: 0; }
.tp-kpi__value { display: block; margin-top: 6px; font: 500 26px/1.15 var(--tp-mono); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; overflow-wrap: anywhere; }
.tp-kpi--lead .tp-kpi__value { font-size: 36px; }
.tp-kpi__note { margin-top: 5px; font-size: 12px; color: var(--tp-ink-2); }
.tp-field { padding: 11px 0; border-bottom: var(--tp-line); }
.tp-field:last-of-type { border-bottom: 0; }
.tp-field__head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.tp-field output { font: 500 13px var(--tp-mono); font-variant-numeric: tabular-nums; color: var(--tp-ink); }
.tp-range { --fill: 50%; appearance: none; -webkit-appearance: none; width: 100%; height: 28px; margin: 2px 0 0; background: transparent; cursor: pointer; }
.tp-range::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(90deg, var(--tp-ink) var(--fill), var(--tp-control) var(--fill)); }
.tp-range::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -6px; border: 2px solid var(--tp-ink); border-radius: 3px; background: var(--tp-canvas); }
.tp-range::-moz-range-track { height: 2px; background: var(--tp-control); }
.tp-range::-moz-range-progress { height: 2px; background: var(--tp-ink); }
.tp-range::-moz-range-thumb { width: 12px; height: 12px; border: 2px solid var(--tp-ink); border-radius: 3px; background: var(--tp-canvas); }
.tp-seg { display: flex; max-width: 100%; border: 1px solid var(--tp-control); border-radius: var(--tp-r); overflow-x: auto; }
.tp-seg button { flex: 1 0 auto; min-height: 34px; padding: 0 10px; border: 0; border-right: var(--tp-line); background: transparent; color: var(--tp-ink-2); font-size: 12px; white-space: nowrap; cursor: pointer; }
.tp-controls .tp-seg button { flex: 1 1 0; padding: 0 6px; font-size: 11.5px; }
.tp-seg button:last-child { border-right: 0; }
.tp-seg button:hover { color: var(--tp-ink); }
.tp-seg button[aria-pressed="true"] { background: var(--tp-active); color: var(--tp-ink); box-shadow: inset 0 -2px var(--tp-ink); }
.tp-check { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: var(--tp-line); cursor: pointer; font-size: 13px; }
.tp-table-wrap { overflow: auto; max-height: 540px; }
.tp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.tp-table th, .tp-table td { padding: 10px 14px; border-bottom: var(--tp-line); text-align: right; white-space: nowrap; }
.tp-table th { position: sticky; top: 0; background: var(--tp-panel); font: 500 11px var(--tp-mono); color: var(--tp-muted); text-transform: uppercase; letter-spacing: .05em; cursor: pointer; }
.tp-table th:first-child, .tp-table td:first-child { text-align: left; }
.tp-table td { font-family: var(--tp-mono); font-variant-numeric: tabular-nums; }
.tp-table td:first-child { font-family: var(--tp-sans); font-weight: 500; max-width: 280px; overflow: hidden; text-overflow: ellipsis; }
.tp-table tbody tr:hover { background: var(--tp-active); }
.tp-tag { margin-left: 6px; padding: 1px 5px; border: 1px solid currentColor; border-radius: 3px; font: 500 10px var(--tp-mono); color: var(--tp-emerald); }
.tp-tag--muted { color: var(--tp-muted); }
.tp-split { --cheap: 80%; display: flex; gap: 2px; height: 8px; margin: 12px 0; }
.tp-split__cheap { flex: 0 0 var(--cheap); background: var(--tp-emerald); }
.tp-split__frontier { flex: 1; background: var(--tp-ink); }
.tp-legend { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font: 12px var(--tp-mono); font-variant-numeric: tabular-nums; color: var(--tp-ink-2); }
.tp-routing-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 14px; align-items: end; }
.tp-partners { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; background: var(--tp-rail); border-bottom: var(--tp-line); }
.tp-partner { background: var(--tp-canvas); padding: 18px var(--tp-pad); text-decoration: none; display: flex; flex-direction: column; gap: 6px; }
.tp-partner:hover { background: var(--tp-active); }
.tp-partner p { font-size: 12.5px; color: var(--tp-ink-2); }
.tp-two-col { display: grid; grid-template-columns: 7fr 5fr; border-bottom: var(--tp-line); }
.tp-two-col > * { min-width: 0; }
.tp-two-col > * + * { border-left: var(--tp-line); }
.tp-changelog { list-style: none; margin: 0; padding: 0; }
.tp-changelog li { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px var(--tp-pad); border-bottom: var(--tp-line); font-size: 13px; }
.tp-changelog li:last-child { border-bottom: 0; }
.tp-lead { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 14px; }
.tp-lead .tp-input { flex: 1 1 220px; }
.tp-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 14px var(--tp-pad); border-bottom: var(--tp-line); background: var(--tp-panel); }
.tp-toolbar > div { min-width: 0; max-width: 100%; }
.tp-toolbar .tp-input { min-width: 0; max-width: 100%; }
.tp-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding: 20px var(--tp-pad) 36px; }
@media (max-width: 960px) {
  .tp-sim, .tp-two-col { grid-template-columns: minmax(0, 1fr); }
  .tp-controls { border-right: 0; border-bottom: var(--tp-line); }
  .tp-two-col > * + * { border-left: 0; border-top: var(--tp-line); }
  .tp-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .tp-kpi--lead { grid-column: 1 / -1; }
  .tp-partners { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tp-routing-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 640px) {
  :root { --tp-pad: 16px; }
  .tp-frame { border-inline: 0; }
  .tp-nav a:not(:last-child) { display: none; }
  .tp-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tp-kpi { padding: 14px var(--tp-pad); }
  .tp-kpi:last-child { grid-column: 1 / -1; }
  .tp-kpi__value { font-size: 22px; }
  .tp-kpi--lead .tp-kpi__value { font-size: 30px; }
  .tp-partners { grid-template-columns: minmax(0, 1fr); }
  .tp-table-wrap { max-height: none; }
  .tp-table, .tp-table tbody, .tp-table tr, .tp-table td { display: block; width: 100%; }
  .tp-table thead { display: none; }
  .tp-table tr { padding: 12px var(--tp-pad); border-bottom: var(--tp-line); }
  .tp-table td { display: flex; justify-content: space-between; align-items: baseline; gap: 14px; padding: 3px 0; border: 0; white-space: normal; max-width: none; }
  .tp-table td:first-child { display: block; margin-bottom: 6px; overflow-wrap: anywhere; }
  .tp-table td::before { content: attr(data-label); color: var(--tp-muted); }
  .tp-table td:first-child::before { content: none; }
}
@media (pointer: coarse) {
  .tp-btn, .tp-seg button { min-height: 44px; }
  .tp-range { height: 40px; }
}
`;

export function renderTokenPulseHtml(catalog: CatalogSnapshot): string {
  const siteUrl = MONETIZATION_CONFIG.siteUrl;
  const pageTitle = `TokenPulse — Multi-Turn AI Agent Burn Simulator & Live ${catalog.totalModels}-Model Pricing Radar`;
  const pageDesc = `Model exact multi-turn AI agent context bloat, prompt-caching savings, 2-tier model routing, and SaaS gross margins across ${catalog.totalModels} live OpenRouter models (${catalog.freeModelsCount} free, ${catalog.budgetModelsCount} under $0.50/1M).`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        "name": "TokenPulse",
        "url": siteUrl,
        "sameAs": [MONETIZATION_CONFIG.repoUrl, MONETIZATION_CONFIG.sisterSiteUrl]
      },
      {
        "@type": "SoftwareApplication",
        "name": "TokenPulse LLM Burn-Rate & Unit-Economics Simulator",
        "url": siteUrl,
        "applicationCategory": "DeveloperApplication",
        "operatingSystem": "Web",
        "offers": [
          { "@type": "Offer", "name": "Live Simulator & 480+ Model Matrix", "price": "0", "priceCurrency": "USD" },
          { "@type": "Offer", "name": "Pro CSV & Price-Drop Alert Pass", "price": "15", "priceCurrency": "USD" }
        ],
        "description": pageDesc
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Why does a 12-turn AI agent cost 4x to 10x more than naive token estimates?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "On every turn of a stateless LLM API call, prior prompt and completion tokens are re-sent as input context. Over T turns, prefix tokens grow quadratically as T*(T-1)/2 times tokens per turn unless mitigated with prompt caching or history compaction."
            }
          },
          {
            "@type": "Question",
            "name": "How does 2-tier model routing improve AI SaaS gross margins?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Routing 75% to 85% of routine extraction, classification, or tool-calling turns to sub-$0.30/1M models while escalating complex reasoning to frontier models typically cuts monthly API burn by 65% to 82%."
            }
          }
        ]
      }
    ]
  };

  // Compact client payload of all models (keeps HTML fast & clean)
  const compactModels = catalog.models.map((m) => ({
    id: m.id,
    n: m.name,
    p: m.provider,
    ctx: m.contextLength,
    in: m.promptPer1M,
    out: m.completionPer1M,
    bl: m.blendedPer1M,
    cr: m.cacheReadPer1M,
    f: m.isFree ? 1 : 0,
    tl: m.supportsTools ? 1 : 0,
    rs: m.supportsReasoning ? 1 : 0
  }));

  const changelogItems = catalog.changelog
    .slice(0, 12)
    .map((c) => {
      const badgeCls = c.type === "price_drop" ? "is-good" : c.type === "price_increase" ? "is-burn" : "is-watch";
      const label =
        c.type === "price_drop"
          ? `DROP ${c.deltaPct}%`
          : c.type === "price_increase"
          ? `+${c.deltaPct}%`
          : c.newBlendedPer1M === 0
          ? "NEW FREE"
          : "NEW LAUNCH";
      const priceText = c.newBlendedPer1M === 0 ? "$0.00/1M" : `$${c.newBlendedPer1M.toFixed(3)}/1M`;
      return `<li><div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><strong>${esc(c.name)}</strong> <span class="tp-num" style="color:var(--tp-muted);font-size:12px">${esc(c.id)}</span></div><div class="tp-num" style="white-space:nowrap"><span class="${badgeCls}" style="margin-right:10px">${label}</span>${priceText}</div></li>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<link rel="canonical" href="${esc(siteUrl)}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:url" content="${esc(siteUrl)}/">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">${safeJson(jsonLd)}</script>
<style>${TOKENS_CSS}</style>
</head>
<body>
<div class="tp-frame">
  <header class="tp-bar">
    <a class="tp-brand" href="/"><i aria-hidden="true"></i>TokenPulse</a>
    <nav class="tp-nav" aria-label="Primary">
      <a href="#simulator" data-i18n="nav_sim">Simulator</a>
      <a href="#routing" data-i18n="nav_route">2-Tier Router</a>
      <a href="#catalog" data-i18n="nav_catalog">480+ Models</a>
      <a href="#changelog" data-i18n="nav_radar">Price Radar</a>
      <a href="${esc(MONETIZATION_CONFIG.sisterSiteUrl)}" target="_blank" rel="noopener">CitePulse ↗</a>
      <button class="tp-btn" id="langBtn" type="button" style="min-height:30px;padding:0 10px;font-size:11px">中文</button>
    </nav>
  </header>

  <main>
    <section class="tp-hero">
      <p class="tp-label" data-i18n="hero_eyebrow">LIVE OPENROUTER TELEMETRY · ${catalog.totalModels} MODELS · ${catalog.freeModelsCount} FREE · ${catalog.budgetModelsCount} BUDGET (&lt;$0.50/1M) · AUTO-SYNCED 12H</p>
      <h1 data-i18n="hero_h1">Model real multi-turn AI agent burn before you ship.</h1>
      <p data-i18n="hero_lede">Single-turn token calculators hide quadratic context bloat. Simulate exact multi-turn history accumulation, prompt-cache hit rates, 2-tier routing savings, and SaaS gross margins across ${catalog.totalModels} live models.</p>
    </section>

    <section class="tp-kpis" aria-label="Primary burn telemetry">
      <div class="tp-kpi tp-kpi--lead">
        <span class="tp-label" data-i18n="kpi_bill">Selected Frontier Monthly Burn</span>
        <b class="tp-kpi__value" id="kpiMonthly">$0.00</b>
        <div class="tp-kpi__note tp-num" id="kpiFrontierName">Loading live catalog...</div>
      </div>
      <div class="tp-kpi">
        <span class="tp-label" data-i18n="kpi_cpu">Cost / Active User</span>
        <b class="tp-kpi__value" id="kpiCpu">$0.00</b>
        <div class="tp-kpi__note tp-num" id="kpiMargin">Margin --%</div>
      </div>
      <div class="tp-kpi">
        <span class="tp-label" data-i18n="kpi_mult">Context Bloat Multiplier</span>
        <b class="tp-kpi__value is-watch" id="kpiMult">1.0x</b>
        <div class="tp-kpi__note tp-num" id="kpiVol">--M tokens/mo</div>
      </div>
      <div class="tp-kpi">
        <span class="tp-label" data-i18n="kpi_save">80/20 Router Savings</span>
        <b class="tp-kpi__value is-good" id="kpiRouterSave">--%</b>
        <div class="tp-kpi__note tp-num" id="kpiRouterBill">Blended $--/mo</div>
      </div>
    </section>

    <section class="tp-sim" id="simulator">
      <aside class="tp-controls" aria-label="Workload parameters">
        <p class="tp-label" style="margin-bottom:8px" data-i18n="preset_label">Workload Preset</p>
        <div class="tp-seg" id="presets" style="margin-bottom:14px">
          <button type="button" data-preset="coding" aria-pressed="true">Coding Agent</button>
          <button type="button" data-preset="rag" aria-pressed="false">RAG Bot</button>
          <button type="button" data-preset="extract" aria-pressed="false">Extractor</button>
          <button type="button" data-preset="chat" aria-pressed="false">Chat</button>
        </div>

        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rMau">Monthly Active Users</label><output id="oMau">500</output></div>
          <input class="tp-range" id="rMau" type="range" min="50" max="10000" step="50" value="500">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rSess">Sessions / User / Mo</label><output id="oSess">15</output></div>
          <input class="tp-range" id="rSess" type="range" min="1" max="100" step="1" value="15">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rTurns">Turns / Session (Multi-Turn)</label><output id="oTurns">12</output></div>
          <input class="tp-range" id="rTurns" type="range" min="1" max="30" step="1" value="12">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rSys">System Prompt Tokens</label><output id="oSys">2,500</output></div>
          <input class="tp-range" id="rSys" type="range" min="0" max="16000" step="250" value="2500">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rIn">Fresh Input / Turn</label><output id="oIn">400</output></div>
          <input class="tp-range" id="rIn" type="range" min="50" max="4000" step="50" value="400">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rOut">Output / Turn</label><output id="oOut">700</output></div>
          <input class="tp-range" id="rOut" type="range" min="50" max="4000" step="50" value="700">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rCache">Prompt Cache Hit Rate</label><output id="oCache">65%</output></div>
          <input class="tp-range" id="rCache" type="range" min="0" max="90" step="5" value="65">
        </div>
        <div class="tp-field">
          <div class="tp-field__head"><label class="tp-label" for="rPrice">Your SaaS Price ($/user/mo)</label><output id="oPrice">$29</output></div>
          <input class="tp-range" id="rPrice" type="range" min="5" max="199" step="1" value="29">
        </div>
        <label class="tp-check">
          <span class="tp-label">Async Batch API (50% Off)</span>
          <input id="cBatch" type="checkbox">
        </label>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
          <button class="tp-btn tp-btn--primary" id="shareBtn" type="button" style="flex:1" data-i18n="btn_share">Copy Share URL</button>
          <button class="tp-btn" id="mdExportBtn" type="button" data-i18n="btn_md">Export Spec .md</button>
        </div>
      </aside>

      <div class="tp-results">
        <div class="tp-section" id="routing">
          <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
            <h2 data-i18n="route_h2">2-Tier Hybrid Model Router Optimizer</h2>
            <span class="tp-label" id="routeSummary">80% WORKHORSE / 20% FRONTIER</span>
          </div>
          <div class="tp-split" id="splitBar" style="--cheap: 80%">
            <div class="tp-split__cheap"></div>
            <div class="tp-split__frontier"></div>
          </div>
          <div class="tp-legend">
            <span id="legCheap">Workhorse: --</span>
            <span id="legFrontier">Frontier: --</span>
            <span class="is-good" id="legBlended">Blended: --</span>
          </div>
          <div class="tp-routing-grid">
            <div>
              <label class="tp-label" for="selCheap" style="display:block;margin-bottom:4px">Tier 1 Workhorse (Cheap)</label>
              <select class="tp-select" id="selCheap" style="width:100%"></select>
            </div>
            <div>
              <label class="tp-label" for="selFrontier" style="display:block;margin-bottom:4px">Tier 2 Escalation (Frontier)</label>
              <select class="tp-select" id="selFrontier" style="width:100%"></select>
            </div>
            <div>
              <div class="tp-field__head"><label class="tp-label" for="rCheapPct">Tier 1 Traffic Share</label><output id="oCheapPct" class="tp-num">80%</output></div>
              <input class="tp-range" id="rCheapPct" type="range" min="0" max="100" step="5" value="80">
            </div>
          </div>
        </div>

        <div class="tp-toolbar" id="catalog">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex:1">
            <input class="tp-input" id="searchBox" type="search" placeholder="Search 481 models (claude, gemini, deepseek, free...)" style="flex:1 1 220px">
            <div class="tp-seg" id="filterSeg">
              <button type="button" data-filter="benchmark" aria-pressed="true">Top Cohort</button>
              <button type="button" data-filter="all" aria-pressed="false">All (${catalog.totalModels})</button>
              <button type="button" data-filter="free" aria-pressed="false">Free (${catalog.freeModelsCount})</button>
              <button type="button" data-filter="budget" aria-pressed="false">&lt;$0.50</button>
              <button type="button" data-filter="ctx1m" aria-pressed="false">1M+ Ctx</button>
              <button type="button" data-filter="tools" aria-pressed="false">Tools</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <select class="tp-select" id="sortSel" aria-label="Sort models">
              <option value="monthly_asc">Sort: Monthly Burn ↑</option>
              <option value="monthly_desc">Sort: Monthly Burn ↓</option>
              <option value="margin_desc">Sort: Gross Margin ↓</option>
              <option value="ctx_desc">Sort: Context Window ↓</option>
            </select>
            <button class="tp-btn" id="csvBtn" type="button">CSV</button>
          </div>
        </div>

        <div class="tp-table-wrap">
          <table class="tp-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Context</th>
                <th>In / Out ($/1M)</th>
                <th>Monthly Burn</th>
                <th>Cost / User</th>
                <th>Gross Margin</th>
              </tr>
            </thead>
            <tbody id="modelRows"></tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="tp-partners" aria-label="Recommended AI infrastructure partners">
      ${MONETIZATION_CONFIG.partners
        .map(
          (p) => `<a class="tp-partner" href="${esc(p.url)}" target="_blank" rel="noopener sponsored">
          <span class="tp-label">${esc(p.category)}</span>
          <h3 style="font-size:14px;font-weight:600">${esc(p.name)} →</h3>
          <p>${esc(p.pitch)}</p>
        </a>`
        )
        .join("")}
    </section>

    <section class="tp-two-col" id="changelog">
      <div>
        <div class="tp-bar">
          <h2 data-i18n="radar_h2">Live Price-Drop &amp; Model Launch Radar</h2>
          <span class="tp-label">SYNCED ${esc(catalog.fetchedAt.slice(0, 16).replace("T", " "))} UTC</span>
        </div>
        <ul class="tp-changelog">${changelogItems}</ul>
      </div>
      <div class="tp-section" style="border-bottom:0">
        <span class="tp-label">PRO ALERTS &amp; SPONSORSHIP</span>
        <h2 style="margin-top:8px" data-i18n="pro_h2">Never get surprised by an LLM price shift.</h2>
        <p style="color:var(--tp-ink-2);font-size:13px;margin-top:8px" data-i18n="pro_desc">Unlock full 480+ model historical CSV exports, automated webhook/email alerts when top models drop >15%, or claim the Featured Inference Provider slot (${esc(MONETIZATION_CONFIG.sponsorPrice)}).</p>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
          <button class="tp-btn tp-btn--primary" type="button" data-lead-intent="pro_pass" data-checkout="${esc(MONETIZATION_CONFIG.proPassCheckoutUrl)}">Pro Alert Pass — ${esc(MONETIZATION_CONFIG.proPassPrice)}</button>
          <button class="tp-btn" type="button" data-lead-intent="sponsor" data-checkout="${esc(MONETIZATION_CONFIG.sponsorCheckoutUrl)}">Sponsor Slot — ${esc(MONETIZATION_CONFIG.sponsorPrice)}</button>
        </div>
        <form class="tp-lead" id="tpLeadForm">
          <input class="tp-input" id="tpEmail" type="email" placeholder="builder@yourcompany.com" required>
          <button class="tp-btn tp-btn--primary" id="tpLeadBtn" type="submit">Notify / Subscribe</button>
        </form>
        <p class="tp-num" id="tpLeadMsg" style="font-size:12px;color:var(--tp-muted);margin-top:8px" role="status"></p>
      </div>
    </section>
  </main>

  <footer class="tp-footer tp-label">
    <span>TokenPulse · Cloudflare Edge + OpenRouter Live Feed</span>
    <span><a href="/api/v1/models">JSON API</a> · <a href="/api/v1/changelog">Changelog API</a> · <a href="/llms.txt">/llms.txt</a> · <a href="/api/v1/openapi.json">OpenAPI</a> · <a href="${esc(MONETIZATION_CONFIG.repoUrl)}" target="_blank" rel="noopener">GitHub</a></span>
  </footer>
</div>

<script>
const MODELS = ${safeJson(compactModels)};
const PRESETS = {
  coding:  { mau: 500,  sess: 15, turns: 12, sys: 2500, inp: 400, out: 700, cache: 65, price: 29, batch: false },
  rag:     { mau: 1500, sess: 12, turns: 6,  sys: 3000, inp: 600, out: 350, cache: 70, price: 19, batch: false },
  extract: { mau: 1000, sess: 30, turns: 1,  sys: 800,  inp: 2200, out: 300, cache: 40, price: 29, batch: true  },
  chat:    { mau: 2500, sess: 20, turns: 18, sys: 1200, inp: 150, out: 250, cache: 55, price: 15, batch: false }
};
const BENCHMARK_PATTERNS = [
  "anthropic/claude-opus-5.6", "anthropic/claude-sonnet-5.6", "openai/gpt-6.3-astra",
  "google/gemini-helium", "deepseek/deepseek-v4.1-flash-1214", "moonshotai/kimi-k3.2-flash",
  "mistralai/mistral-5-flash", "mistralai/mistral-5-nano", "tencent/hy4.1-flash",
  "prime-intellect/intellect-4:free", "prime-intellect/intellect-4", "meta/muse-glimmer-1.5",
  "subquadratic/subq-savant-1.5", "nvidia/nemotron-3.5-super-vl:free", "scaledown/toolcall:free"
];

const I18N = {
  en: {
    toggle: "中文", nav_sim: "Simulator", nav_route: "2-Tier Router", nav_catalog: "480+ Models", nav_radar: "Price Radar",
    hero_h1: "Model real multi-turn AI agent burn before you ship.",
    hero_lede: "Single-turn token calculators hide quadratic context bloat. Simulate exact multi-turn history accumulation, prompt-cache hit rates, 2-tier routing savings, and SaaS gross margins across " + MODELS.length + " live models.",
    kpi_bill: "Selected Frontier Monthly Burn", kpi_cpu: "Cost / Active User", kpi_mult: "Context Bloat Multiplier", kpi_save: "80/20 Router Savings",
    preset_label: "Workload Preset", btn_share: "Copy Share URL", btn_md: "Export Spec .md",
    route_h2: "2-Tier Hybrid Model Router Optimizer", radar_h2: "Live Price-Drop & Model Launch Radar",
    pro_h2: "Never get surprised by an LLM price shift.",
    pro_desc: "Unlock full 480+ model historical CSV exports, automated webhook/email alerts when top models drop >15%, or claim the Featured Inference Provider slot."
  },
  zh: {
    toggle: "EN", nav_sim: "成本模拟器", nav_route: "双层路由", nav_catalog: "480+ 模型库", nav_radar: "降价雷达",
    hero_h1: "上线前算清多轮 AI Agent 真实账单与毛利。",
    hero_lede: "单轮 Token 计算器严重低估多轮对话上下文叠加开销。实时基于 OpenRouter 全量 " + MODELS.length + " 个线上模型，精确测算多轮膨胀倍数、提示词缓存、双层高低配路由与 SaaS 毛利率。",
    kpi_bill: "所选旗舰模型月度账单", kpi_cpu: "单活跃用户月成本", kpi_mult: "多轮上下文膨胀倍数", kpi_save: "双层路由省钱比例",
    preset_label: "典型 AI 场景预设", btn_share: "复制方案链接", btn_md: "导出架构书 .md",
    route_h2: "高低配双层模型路由优化器", radar_h2: "OpenRouter 实时新模型与降价雷达",
    pro_h2: "第一时间掌握大模型降价与路由红利。",
    pro_desc: "获取 480+ 模型完整历史价格 CSV 导出、主力模型降价 >15% 实时告警，或预约推理算力赞助展示位。"
  }
};

const $ = s => document.querySelector(s);
const escH = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
let lang = localStorage.getItem("tp_lang") || "en";
let filterMode = "benchmark";
let leadIntent = "pro_pass";

function setSliderFill(el) {
  const min = Number(el.min), max = Number(el.max), val = Number(el.value);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  el.style.setProperty("--fill", pct.toFixed(1) + "%");
}

function getCfg() {
  return {
    mau: Number($("#rMau").value),
    sess: Number($("#rSess").value),
    turns: Number($("#rTurns").value),
    sys: Number($("#rSys").value),
    inp: Number($("#rIn").value),
    out: Number($("#rOut").value),
    cache: Number($("#rCache").value) / 100,
    price: Number($("#rPrice").value),
    batch: $("#cBatch").checked,
    cheapPct: Number($("#rCheapPct").value)
  };
}

function calcVolumes(c) {
  const T = c.turns;
  const sessions = c.mau * c.sess;
  const prefixPerS = T * c.sys + (T * (T - 1) / 2) * (c.inp + c.out);
  const freshPerS = T * c.inp;
  const outPerS = T * c.out;
  const naiveIn = T * (c.sys + c.inp);
  const mult = naiveIn > 0 ? (prefixPerS + freshPerS) / naiveIn : 1;
  const cachedIn = sessions * prefixPerS * c.cache;
  const uncachedIn = sessions * (prefixPerS * (1 - c.cache) + freshPerS);
  const totalOut = sessions * outPerS;
  return { cachedIn, uncachedIn, totalIn: cachedIn + uncachedIn, totalOut, mult };
}

function calcModel(m, c, vol) {
  const b = c.batch ? 0.5 : 1.0;
  const cRate = m.cr !== null && m.cr >= 0 ? m.cr : m.in * 0.25;
  const monthly = ((vol.uncachedIn / 1e6) * m.in + (vol.cachedIn / 1e6) * cRate + (vol.totalOut / 1e6) * m.out) * b;
  const cpu = monthly / Math.max(1, c.mau);
  const margin = c.price > 0 ? ((c.price - cpu) / c.price) * 100 : 0;
  return { monthly, cpu, margin };
}

function fmtUsd(n) {
  if (n === 0) return "$0.00";
  if (n < 0.01) return "$" + n.toFixed(4);
  if (n < 100) return "$" + n.toFixed(2);
  return "$" + Math.round(n).toLocaleString();
}
function fmtCtx(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return Math.round(n / 1000) + "k";
  return String(n);
}
function marginClass(m) { return m >= 70 ? "is-good" : m >= 40 ? "is-watch" : "is-burn"; }

function populateSelects() {
  const cheapOpts = MODELS.filter(m => !m.f && m.bl <= 0.5).slice(0, 35);
  const frontOpts = MODELS.filter(m => !m.f && m.bl >= 1.0).slice(0, 35);
  const fallbackCheap = cheapOpts.length ? cheapOpts : MODELS.slice(0, 20);
  const fallbackFront = frontOpts.length ? frontOpts : MODELS.slice(0, 20);

  $("#selCheap").innerHTML = fallbackCheap.map(m => '<option value="' + escH(m.id) + '">' + escH(m.n) + ' ($' + m.in + '/$' + m.out + ')</option>').join("");
  $("#selFrontier").innerHTML = fallbackFront.map(m => '<option value="' + escH(m.id) + '">' + escH(m.n) + ' ($' + m.in + '/$' + m.out + ')</option>').join("");

  const defCheap = fallbackCheap.find(m => /deepseek.*flash|mistral.*flash|hy4\.1|kimi.*flash/i.test(m.id)) || fallbackCheap[0];
  const defFront = fallbackFront.find(m => /claude-sonnet-5\.6$|claude-opus-5\.6$|gpt-6\.3-astra$|gemini-helium$/i.test(m.id)) || fallbackFront[0];
  if (defCheap) $("#selCheap").value = defCheap.id;
  if (defFront) $("#selFrontier").value = defFront.id;
}

function renderAll() {
  const c = getCfg();
  $("#oMau").textContent = c.mau.toLocaleString();
  $("#oSess").textContent = c.sess;
  $("#oTurns").textContent = c.turns;
  $("#oSys").textContent = c.sys.toLocaleString();
  $("#oIn").textContent = c.inp.toLocaleString();
  $("#oOut").textContent = c.out.toLocaleString();
  $("#oCache").textContent = Math.round(c.cache * 100) + "%";
  $("#oPrice").textContent = "$" + c.price;
  $("#oCheapPct").textContent = c.cheapPct + "%";
  document.querySelectorAll(".tp-range").forEach(setSliderFill);

  const vol = calcVolumes(c);
  const cheapM = MODELS.find(m => m.id === $("#selCheap").value) || MODELS[0];
  const frontM = MODELS.find(m => m.id === $("#selFrontier").value) || MODELS[0];
  const cheapRes = calcModel(cheapM, c, vol);
  const frontRes = calcModel(frontM, c, vol);

  const blendedMonthly = cheapRes.monthly * (c.cheapPct / 100) + frontRes.monthly * ((100 - c.cheapPct) / 100);
  const savePct = frontRes.monthly > 0 ? Math.max(0, ((frontRes.monthly - blendedMonthly) / frontRes.monthly) * 100) : 0;

  $("#kpiMonthly").textContent = fmtUsd(frontRes.monthly);
  $("#kpiFrontierName").textContent = frontM.id;
  $("#kpiCpu").textContent = fmtUsd(frontRes.cpu);
  $("#kpiMargin").className = "tp-kpi__note tp-num " + marginClass(frontRes.margin);
  $("#kpiMargin").textContent = "Margin " + frontRes.margin.toFixed(1) + "% @ $" + c.price + "/mo";
  $("#kpiMult").textContent = vol.mult.toFixed(2) + "x";
  $("#kpiVol").textContent = ((vol.totalIn + vol.totalOut) / 1e6).toFixed(1) + "M total tok/mo";
  $("#kpiRouterSave").textContent = "-" + savePct.toFixed(1) + "%";
  $("#kpiRouterBill").textContent = "Blended " + fmtUsd(blendedMonthly) + "/mo";

  $("#splitBar").style.setProperty("--cheap", c.cheapPct + "%");
  $("#routeSummary").textContent = c.cheapPct + "% WORKHORSE / " + (100 - c.cheapPct) + "% FRONTIER";
  $("#legCheap").textContent = cheapM.id + " (" + fmtUsd(cheapRes.monthly) + ")";
  $("#legFrontier").textContent = frontM.id + " (" + fmtUsd(frontRes.monthly) + ")";
  $("#legBlended").textContent = "Blended: " + fmtUsd(blendedMonthly) + "/mo (" + fmtUsd(blendedMonthly / Math.max(1, c.mau)) + "/user)";

  const q = $("#searchBox").value.trim().toLowerCase();
  let list = MODELS;
  if (q) {
    list = MODELS.filter(m => m.id.toLowerCase().includes(q) || m.n.toLowerCase().includes(q));
  } else if (filterMode === "benchmark") {
    const bm = MODELS.filter(m => BENCHMARK_PATTERNS.includes(m.id));
    list = bm.length >= 8 ? bm : MODELS.slice(0, 30);
  } else if (filterMode === "free") {
    list = MODELS.filter(m => m.f === 1);
  } else if (filterMode === "budget") {
    list = MODELS.filter(m => !m.f && m.bl <= 0.5);
  } else if (filterMode === "ctx1m") {
    list = MODELS.filter(m => m.ctx >= 1000000);
  } else if (filterMode === "tools") {
    list = MODELS.filter(m => m.tl === 1);
  }

  const enriched = list.map(m => ({ m, r: calcModel(m, c, vol) }));
  const sortVal = $("#sortSel").value;
  enriched.sort((a, b) => {
    if (sortVal === "monthly_desc") return b.r.monthly - a.r.monthly;
    if (sortVal === "margin_desc") return b.r.margin - a.r.margin;
    if (sortVal === "ctx_desc") return b.m.ctx - a.m.ctx;
    return a.r.monthly - b.r.monthly;
  });

  $("#modelRows").innerHTML = enriched.slice(0, 120).map(({ m, r }) => {
    const tag = m.f ? '<span class="tp-tag">FREE</span>' : (m.tl ? '<span class="tp-tag tp-tag--muted">TOOLS</span>' : "");
    return '<tr>' +
      '<td data-label="Model" title="' + escH(m.id) + '">' + escH(m.n) + tag + '<div class="tp-num" style="font-size:11px;color:var(--tp-muted)">' + escH(m.id) + '</div></td>' +
      '<td data-label="Context">' + fmtCtx(m.ctx) + '</td>' +
      '<td data-label="In / Out ($/1M)">$' + m.in + ' / $' + m.out + '</td>' +
      '<td data-label="Monthly Burn">' + fmtUsd(r.monthly) + '</td>' +
      '<td data-label="Cost / User">' + fmtUsd(r.cpu) + '</td>' +
      '<td data-label="Gross Margin" class="' + marginClass(r.margin) + '">' + r.margin.toFixed(1) + '%</td>' +
    '</tr>';
  }).join("") || '<tr><td colspan="6" style="text-align:center;color:var(--tp-muted)">No models match your filter.</td></tr>';
}

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  $("#rMau").value = p.mau; $("#rSess").value = p.sess; $("#rTurns").value = p.turns;
  $("#rSys").value = p.sys; $("#rIn").value = p.inp; $("#rOut").value = p.out;
  $("#rCache").value = p.cache; $("#rPrice").value = p.price; $("#cBatch").checked = p.batch;
  document.querySelectorAll("#presets button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.preset === name)));
  renderAll();
}

$("#presets").onclick = e => {
  const b = e.target.closest("button[data-preset]");
  if (b) applyPreset(b.dataset.preset);
};
$("#filterSeg").onclick = e => {
  const b = e.target.closest("button[data-filter]");
  if (!b) return;
  filterMode = b.dataset.filter;
  document.querySelectorAll("#filterSeg button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  renderAll();
};
["#rMau","#rSess","#rTurns","#rSys","#rIn","#rOut","#rCache","#rPrice","#rCheapPct","#cBatch","#selCheap","#selFrontier","#searchBox","#sortSel"].forEach(s => {
  $(s).addEventListener("input", renderAll);
  $(s).addEventListener("change", renderAll);
});

$("#shareBtn").onclick = async () => {
  const c = getCfg();
  const qs = new URLSearchParams({ mau: c.mau, sess: c.sess, turns: c.turns, sys: c.sys, inp: c.inp, out: c.out, cache: Math.round(c.cache*100), price: c.price, cheap: $("#selCheap").value, front: $("#selFrontier").value, pct: c.cheapPct });
  const shareUrl = location.origin + "/?" + qs.toString();
  try { await navigator.clipboard.writeText(shareUrl); $("#shareBtn").textContent = "URL Copied"; }
  catch { $("#shareBtn").textContent = "Ready in bar"; }
  history.replaceState({}, "", "/?" + qs.toString());
  setTimeout(() => $("#shareBtn").textContent = I18N[lang].btn_share, 1800);
};

$("#mdExportBtn").onclick = () => {
  const c = getCfg();
  const vol = calcVolumes(c);
  const cheapM = MODELS.find(m => m.id === $("#selCheap").value) || MODELS[0];
  const frontM = MODELS.find(m => m.id === $("#selFrontier").value) || MODELS[0];
  const cr = calcModel(cheapM, c, vol), fr = calcModel(frontM, c, vol);
  const blended = cr.monthly * (c.cheapPct / 100) + fr.monthly * ((100 - c.cheapPct) / 100);
  const md = "# TokenPulse AI Unit-Economics Spec\\n\\n" +
    "- **MAU**: " + c.mau + " | **Sessions/User**: " + c.sess + " | **Turns/Session**: " + c.turns + "\\n" +
    "- **Context Bloat Multiplier**: " + vol.mult.toFixed(2) + "x (" + ((vol.totalIn + vol.totalOut)/1e6).toFixed(1) + "M tokens/mo)\\n" +
    "- **Frontier Only (" + frontM.id + ")**: " + fmtUsd(fr.monthly) + "/mo (" + fmtUsd(fr.cpu) + "/user · " + fr.margin.toFixed(1) + "% margin @ $" + c.price + "/mo)\\n" +
    "- **2-Tier Hybrid (" + c.cheapPct + "% " + cheapM.id + " + " + (100 - c.cheapPct) + "% " + frontM.id + ")**: " + fmtUsd(blended) + "/mo (" + fmtUsd(blended/c.mau) + "/user)\\n\\n" +
    "Generated live at " + location.origin + "\\n";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
  a.download = "tokenpulse-unit-economics.md";
  a.click();
};

$("#csvBtn").onclick = () => {
  const c = getCfg();
  const vol = calcVolumes(c);
  const lines = ["model_id,name,context,input_per_1m,output_per_1m,monthly_usd,cost_per_user,gross_margin_pct"];
  for (const m of MODELS) {
    const r = calcModel(m, c, vol);
    lines.push([m.id, '"' + m.n.replace(/"/g, '""') + '"', m.ctx, m.in, m.out, r.monthly.toFixed(2), r.cpu.toFixed(4), r.margin.toFixed(1)].join(","));
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\\n")], { type: "text/csv;charset=utf-8" }));
  a.download = "tokenpulse-live-models.csv";
  a.click();
};

document.querySelectorAll("[data-lead-intent]").forEach(b => {
  b.onclick = () => {
    const url = b.getAttribute("data-checkout");
    if (url) { window.open(url, "_blank", "noopener"); return; }
    leadIntent = b.getAttribute("data-lead-intent") || "pro_pass";
    $("#tpEmail").focus();
  };
});

$("#tpLeadForm").onsubmit = async e => {
  e.preventDefault();
  const email = $("#tpEmail").value.trim();
  if (!email) return;
  $("#tpLeadBtn").disabled = true;
  try {
    const res = await fetch("/api/v1/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, intent: leadIntent }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed");
    $("#tpLeadMsg").textContent = "Subscribed (" + leadIntent + ") — saved for " + email;
    $("#tpEmail").value = "";
  } catch (err) {
    $("#tpLeadMsg").textContent = "Error: " + (err.message || "try again");
  } finally {
    $("#tpLeadBtn").disabled = false;
  }
};

function applyLang() {
  const d = I18N[lang] || I18N.en;
  document.documentElement.lang = lang;
  $("#langBtn").textContent = d.toggle;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (d[k]) el.textContent = d[k];
  });
}
$("#langBtn").onclick = () => { lang = lang === "en" ? "zh" : "en"; localStorage.setItem("tp_lang", lang); applyLang(); };

// Hydrate from URL query params if shared
populateSelects();
const qp = new URLSearchParams(location.search);
if (qp.has("mau")) {
  if (qp.get("mau")) $("#rMau").value = qp.get("mau");
  if (qp.get("sess")) $("#rSess").value = qp.get("sess");
  if (qp.get("turns")) $("#rTurns").value = qp.get("turns");
  if (qp.get("sys")) $("#rSys").value = qp.get("sys");
  if (qp.get("inp")) $("#rIn").value = qp.get("inp");
  if (qp.get("out")) $("#rOut").value = qp.get("out");
  if (qp.get("cache")) $("#rCache").value = qp.get("cache");
  if (qp.get("price")) $("#rPrice").value = qp.get("price");
  if (qp.get("pct")) $("#rCheapPct").value = qp.get("pct");
  if (qp.get("cheap")) $("#selCheap").value = qp.get("cheap");
  if (qp.get("front")) $("#selFrontier").value = qp.get("front");
}
applyLang();
renderAll();
</script>
</body>
</html>`;
}
