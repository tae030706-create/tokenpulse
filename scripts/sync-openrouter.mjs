import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchLiveOpenRouterModels, diffCatalogSnapshots } from "../src/engine/openrouter.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const outPath = resolve(root, "src/data/models-snapshot.json");

async function main() {
  const prev = existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : null;
  const models = await fetchLiveOpenRouterModels();
  const snapshot = diffCatalogSnapshots(prev, models);

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");

  const day = new Date().toISOString().slice(0, 10);
  const histDir = resolve(root, "data/daily-history");
  mkdirSync(histDir, { recursive: true });
  writeFileSync(
    resolve(histDir, `${day}.json`),
    JSON.stringify({
      fetchedAt: snapshot.fetchedAt,
      totalModels: snapshot.totalModels,
      freeModelsCount: snapshot.freeModelsCount,
      budgetModelsCount: snapshot.budgetModelsCount,
      millionContextCount: snapshot.millionContextCount,
      medianBlendedPer1M: snapshot.medianBlendedPer1M,
      changelog: snapshot.changelog.slice(0, 25)
    }, null, 2) + "\n",
    "utf8"
  );

  console.log(
    `Synced ${snapshot.totalModels} live OpenRouter models | free=${snapshot.freeModelsCount} | budget(<=$0.50/1M)=${snapshot.budgetModelsCount} | 1M+ ctx=${snapshot.millionContextCount} | median=$${snapshot.medianBlendedPer1M}/1M`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
