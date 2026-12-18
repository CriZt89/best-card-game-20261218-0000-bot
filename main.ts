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
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  const dossier = await buildDossier(outDir, caps as never);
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
