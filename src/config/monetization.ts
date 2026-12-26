// Centralized Monetization & Developer Partner Configuration for TokenPulse
// Morning 5-Minute Plug-in: Drop in your Stripe / Polar.sh / Gumroad checkout links and partner affiliate URLs.

export interface DevPartner {
  id: string;
  name: string;
  category: string;
  pitch: string;
  url: string;
}

export const MONETIZATION_CONFIG = {
  brandName: "TokenPulse",
  siteUrl: "https://tokenpulse.wyb-iiqe.workers.dev",
  repoUrl: "https://github.com/tae030706-create/tokenpulse",
  sisterSiteUrl: "https://citepulse.wyb-iiqe.workers.dev",
  supportEmail: "wyubo8170@gmail.com",

  // 1) Impulse Developer Pass ($15 one-time)
  proPassPrice: "$15",
  proPassCheckoutUrl: "https://buy.polar.sh/polar_cl_08bk2GH2sYl5FKCMgt0aRK8C3r49bB8lWk5tB0QTNSp",

  // 2) Monthly B2B Sponsor Slot ($199/mo)
  sponsorPrice: "$199/mo",
  sponsorCheckoutUrl: "",

  // High-CPC Developer & GPU Cloud Partners (swap with your referral URLs once approved)
  partners: [
    {
      id: "openrouter",
      name: "OpenRouter Unified API",
      category: "Model Routing",
      pitch: "Route across 300+ models with zero markup, instant fallbacks, and free tiers.",
      url: "https://openrouter.ai/"
    },
    {
      id: "cloudflare-ai",
      name: "Cloudflare Workers AI & AI Gateway",
      category: "Edge Caching",
      pitch: "Cache duplicate prompts at the edge and cut repeat agent token spend by 40–70%.",
      url: "https://developers.cloudflare.com/ai-gateway/"
    },
    {
      id: "helicone",
      name: "Helicone LLM Observability",
      category: "Cost Tracing",
      pitch: "Track per-user token spend, cache hit ratios, and runaway agent loops in 1 line.",
      url: "https://www.helicone.ai/"
    },
    {
      id: "runpod",
      name: "RunPod Serverless GPUs",
      category: "Self-Hosted Inference",
      pitch: "Break even vs. frontier APIs once monthly volume passes ~150M tokens.",
      url: "https://www.runpod.io/"
    }
  ] as DevPartner[]
};
