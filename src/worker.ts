import { MONETIZATION_CONFIG } from "./config/monetization.ts";
import { calculateModelBurn, type WorkloadConfig } from "./engine/calculator.ts";
import { diffCatalogSnapshots, fetchLiveOpenRouterModels, type CatalogSnapshot } from "./engine/openrouter.ts";
import { renderTokenPulseHtml } from "./ui/page.ts";

interface KVLike {
  get(key: string, type?: "text" | "json"): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface Env {
  TOKENPULSE_KV?: KVLike;
}

function jsonRes(data: unknown, status = 200, cacheSec = 0): Response {
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "X-Powered-By": "TokenPulse Edge"
  };
  if (cacheSec > 0) headers["Cache-Control"] = `public, max-age=${cacheSec}`;
  return new Response(JSON.stringify(data, null, 2), { status, headers });
}

async function getCatalog(env: Env): Promise<CatalogSnapshot> {
  if (env.TOKENPULSE_KV) {
    try {
      const stored = (await env.TOKENPULSE_KV.get("catalog:latest", "json")) as CatalogSnapshot | null;
      if (stored && Array.isArray(stored.models) && stored.models.length > 0) {
        return stored;
      }
    } catch {
      // fallback to live fetch
    }
  }
  const models = await fetchLiveOpenRouterModels();
  const snap = diffCatalogSnapshots(null, models);
  if (env.TOKENPULSE_KV) {
    try {
      await env.TOKENPULSE_KV.put("catalog:latest", JSON.stringify(snap));
    } catch {}
  }
  return snap;
}

function renderRobotsTxt(): string {
  return `User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: ${MONETIZATION_CONFIG.siteUrl}/sitemap.xml\n`;
}

function renderLlmsTxt(cat: CatalogSnapshot): string {
  const origin = MONETIZATION_CONFIG.siteUrl;
  const freeSample = cat.models
    .filter((m) => m.isFree)
    .slice(0, 6)
    .map((m) => `- \`${m.id}\` (${Math.round(m.contextLength / 1000)}k ctx, tools: ${m.supportsTools ? "yes" : "no"})`)
    .join("\n");

  return `# TokenPulse — Live LLM API & AI Agent Burn-Rate Observatory

> Live multi-turn AI agent cost simulator, 2-tier model routing optimizer, and 12-hour OpenRouter price-drop radar tracking ${cat.totalModels} models (${cat.freeModelsCount} free, ${cat.budgetModelsCount} budget under $0.50/1M).

## Live Public Endpoints
- [Interactive Burn Simulator](${origin}/): Multi-turn context accumulation & SaaS margin calculator
- [Live Models JSON Feed](${origin}/api/v1/models): Complete normalized catalog of ${cat.totalModels} live models
- [Price-Drop & Launch Changelog API](${origin}/api/v1/changelog): Auto-detected model launches and pricing deltas
- [Programmatic Simulation API](${origin}/api/v1/simulate?mau=500&turns=12&price=29): Compute exact multi-turn burn across top models
- [OpenAPI 3.1 Schema](${origin}/api/v1/openapi.json): Agent-ready schema

## Notable Free-Tier Models (${cat.fetchedAt.slice(0, 10)})
${freeSample}
`;
}

function renderSitemapXml(cat: CatalogSnapshot): string {
  const origin = MONETIZATION_CONFIG.siteUrl;
  const day = cat.fetchedAt.slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${origin}/</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>\n<url><loc>${origin}/api/v1/models</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>\n<url><loc>${origin}/api/v1/changelog</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>\n</urlset>`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    if (path === "/robots.txt") {
      return new Response(renderRobotsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    if (path === "/llms.txt") {
      const cat = await getCatalog(env);
      return new Response(renderLlmsTxt(cat), { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=1800" } });
    }
    if (path === "/sitemap.xml") {
      const cat = await getCatalog(env);
      return new Response(renderSitemapXml(cat), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=1800" } });
    }
    if (path === "/api/v1/health") {
      return jsonRes({ ok: true, service: "tokenpulse", kvBound: Boolean(env.TOKENPULSE_KV), timestamp: new Date().toISOString() });
    }
    if (path === "/api/v1/openapi.json") {
      return jsonRes(
        {
          openapi: "3.1.0",
          info: { title: "TokenPulse Live LLM Pricing & Burn API", version: "1.0.0" },
          servers: [{ url: MONETIZATION_CONFIG.siteUrl }],
          paths: {
            "/api/v1/models": { get: { summary: "Live normalized OpenRouter catalog (480+ models)" } },
            "/api/v1/changelog": { get: { summary: "Recent model launches & price drops" } },
            "/api/v1/simulate": { get: { summary: "Simulate multi-turn AI agent monthly burn & SaaS margin" } }
          }
        },
        200,
        3600
      );
    }

    if (path === "/api/v1/models") {
      const cat = await getCatalog(env);
      const q = (url.searchParams.get("q") || "").toLowerCase().trim();
      const freeOnly = url.searchParams.get("free") === "1";
      let models = cat.models;
      if (freeOnly) models = models.filter((m) => m.isFree);
      if (q) models = models.filter((m) => m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q));
      return jsonRes({ fetchedAt: cat.fetchedAt, count: models.length, models }, 200, 900);
    }

    if (path === "/api/v1/changelog") {
      const cat = await getCatalog(env);
      return jsonRes({ fetchedAt: cat.fetchedAt, totalModels: cat.totalModels, changelog: cat.changelog }, 200, 900);
    }

    if (path === "/api/v1/simulate") {
      const cat = await getCatalog(env);
      const cfg: WorkloadConfig = {
        mau: Math.max(1, Number(url.searchParams.get("mau") || 500)),
        sessionsPerUser: Math.max(1, Number(url.searchParams.get("sess") || 15)),
        turnsPerSession: Math.max(1, Math.min(50, Number(url.searchParams.get("turns") || 12))),
        systemPromptTokens: Math.max(0, Number(url.searchParams.get("sys") || 2000)),
        inputTokensPerTurn: Math.max(10, Number(url.searchParams.get("inp") || 350)),
        outputTokensPerTurn: Math.max(10, Number(url.searchParams.get("out") || 600)),
        cacheHitRate: Math.max(0, Math.min(0.95, Number(url.searchParams.get("cache") || 60) / 100)),
        batchDiscount: url.searchParams.get("batch") === "1",
        saasPricePerUser: Math.max(1, Number(url.searchParams.get("price") || 29))
      };
      const top = cat.models
        .filter((m) => !m.isFree)
        .slice(0, 30)
        .map((m) => calculateModelBurn(m, cfg))
        .sort((a, b) => a.monthlyCostUsd - b.monthlyCostUsd);
      return jsonRes({ workload: cfg, topResults: top.slice(0, 20) }, 200, 300);
    }

    if (path === "/api/v1/leads" && request.method === "POST") {
      try {
        const body = (await request.json()) as { email?: string; intent?: string };
        const email = (body.email || "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonRes({ error: "Please enter a valid email address." }, 400);
        }
        const intent = ["pro_pass", "sponsor"].includes(body.intent || "") ? body.intent! : "pro_pass";
        const rec = { email, intent, createdAt: new Date().toISOString() };
        if (env.TOKENPULSE_KV) {
          await env.TOKENPULSE_KV.put(`lead:${Date.now()}`, JSON.stringify(rec));
          const list = ((await env.TOKENPULSE_KV.get("leads:index", "json")) as Array<typeof rec> | null) || [];
          list.unshift(rec);
          await env.TOKENPULSE_KV.put("leads:index", JSON.stringify(list.slice(0, 500)));
        }
        return jsonRes({ ok: true, saved: rec }, 201);
      } catch {
        return jsonRes({ error: "Invalid request payload." }, 400);
      }
    }

    if (path === "/" || path === "/changelog") {
      const cat = await getCatalog(env);
      return new Response(renderTokenPulseHtml(cat), {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" }
      });
    }

    return new Response("Not Found", { status: 404 });
  },

  // Autonomous 12-hour Cloudflare Edge Cron: fetches OpenRouter live & updates price-drop changelog in KV
  async scheduled(_controller: unknown, env: Env): Promise<void> {
    if (!env.TOKENPULSE_KV) return;
    const prev = (await env.TOKENPULSE_KV.get("catalog:latest", "json")) as CatalogSnapshot | null;
    const models = await fetchLiveOpenRouterModels();
    const updated = diffCatalogSnapshots(prev, models);
    await env.TOKENPULSE_KV.put("catalog:latest", JSON.stringify(updated));
  }
};
