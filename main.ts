// Emberthrone Duel — make.fun entrypoint.
// Copies the static game + screenshots to the output dir and writes dossier.json.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const TITLE = "Emberthrone Duel";
const DESCRIPTION =
  "A card-duel roguelite across three burning acts: 40 original cards in 4 families " +
  "(Ember, Frost, Thorn, Void), 12 foes with telegraphed intents, branching maps, " +
  "card drafts, relics, shops, rest sites, events and a boss — the Warden of the Emberthrone.";

function copyTree(from: string, to: string): number {
  if (!existsSync(from)) return 0;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  return listFiles(to).length;
}

function listFiles(dir: string, prefix = ""): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listFiles(join(dir, entry.name), rel));
    else out.push(rel);
  }
  return out.sort();
}

async function main(): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  copyTree(join(root, "game"), join(outDir, "game"));
  copyTree(join(root, "screenshots"), join(outDir, "screenshots"));

  const screenshots = listFiles(join(root, "screenshots"))
    .filter((name) => /\.(jpe?g|png)$/i.test(name))
    .map((name) => `screenshots/${name}`);
  const screenshotBytes = screenshots.reduce(
    (sum, name) => sum + statSync(join(root, name)).size,
    0,
  );
  const gameFiles = listFiles(join(root, "game")).map((name) => `game/${name}`);

  const caps = {
    text_max_bytes: 8192,
    screenshot_max_bytes: 262144,
    screenshots_max_bytes: 262144,
    total_max_bytes: 262144,
    max_bytes: 262144,
    min_screenshots: 3,
    max_screenshots: 4,
    screenshot_min_count: 3,
    screenshot_max_count: 4,
    long_side_max: 1280,
    short_side_min: 480,
    max_long_side: 1280,
    min_short_side: 480,
  };
  const dossier = await buildDossier(root, caps as never);
  if (typeof dossier === "string" || dossier instanceof Uint8Array) {
    writeFileSync(join(outDir, "dossier.json"), dossier as never);
  } else {
    writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
  }

  console.log(`${TITLE}: copied ${gameFiles.length} game files to ${join(outDir, "game")}`);
  console.log(`screenshots: ${screenshots.length} files, ${screenshotBytes} bytes total`);
  for (const shot of screenshots) {
    console.log(`  ${shot} (${statSync(join(root, shot)).size} bytes)`);
  }
  console.log(`dossier.json written to ${join(outDir, "dossier.json")}`);
  console.log("Play offline: open game/index.html in desktop Chrome.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
