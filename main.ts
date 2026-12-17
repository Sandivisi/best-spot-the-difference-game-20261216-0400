// Orbital Oddities — entrypoint for the make.fun grader.
//
// The grader runs this file with Node 22+ and passes one argument: the
// directory the finished dossier should be written into. Everything the
// entry ships lives next to this file (the game/ folder and the
// screenshots/ folder), so the job here is a faithful, deterministic copy
// of those two trees plus a small JSON manifest describing them.
//
// Two properties matter for grading and are deliberate:
//   * The output directory is never deleted or emptied. On the grader it
//     can be a mount point, so we only create directories and overwrite
//     files in place.
//   * Output is byte-identical between runs: file order is sorted, the
//     manifest carries no timestamps, and copied bytes are copied raw.

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.argv[2] ?? "out");

type ShippedFile = { path: string; bytes: number };

// Walk a source folder recursively, returning repo-relative paths in a
// stable sorted order so the manifest never depends on filesystem order.
function listFiles(root: string, folder: string): string[] {
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else found.push(relative(root, full));
    }
  };
  walk(join(root, folder));
  return found.sort();
}

// Copy one shipped tree into the output, creating folders as needed and
// recording each file for the manifest.
function copyTree(folder: string, manifest: ShippedFile[]): void {
  for (const rel of listFiles(here, folder)) {
    const dest = join(outDir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(here, rel), dest);
    manifest.push({ path: rel.split("\\").join("/"), bytes: statSync(dest).size });
  }
}

// The dossier the judges read: what the game is, how to play it, and the
// exact inventory of files this run produced. Written with fixed key
// order and two-space indent so reruns are byte-identical.
function buildDossier(files: ShippedFile[]): string {
  const dossier = {
    title: "Orbital Oddities — Spot the Difference on the Space Station",
    summary:
      "A procedural Canvas 2D spot-the-difference game set aboard a space station. " +
      "Three hand-drawn-by-code scenes (Observation Deck, Rocket Hangar, Hydroponic Garden) " +
      "each hide nine deliberate changes between two side-by-side pictures. Click either " +
      "picture to mark a find; wrong clicks cost five seconds, hints are limited, and " +
      "combos, a countdown, star ratings and synthesized WebAudio sounds keep the hunt tense.",
    how_to_play: [
      "Open game/index.html in any desktop browser — no build step, no network.",
      "Compare the ORIGINAL (left) and CHANGED (right) pictures and click where they differ.",
      "Found differences get a green ring and check badge in both pictures.",
      "Wrong clicks cost 5 seconds and break your combo. H = hint (3 per level, -40 pts),",
      "P = pause, R = restart level, M = mute. Clear all three levels for the trophy screen.",
    ],
    features: [
      "3 levels, 9 differences each, fully procedural Canvas 2D art (no image assets)",
      "Click either panel; nearest-hotspot resolution for overlapping differences",
      "Timer per level, score with combo multiplier, 1-3 star rating, time bonus",
      "Limited pulsing-ring hints, pause/restart/mute, synthesized sound effects",
      "Large HUD (found/left/time/score) readable in downscaled screenshots",
    ],
    entry: "game/index.html",
    screenshots: files.filter((f) => f.path.startsWith("screenshots/")).map((f) => f.path),
    files,
  };
  return JSON.stringify(dossier, null, 2) + "\n";
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  const manifest: ShippedFile[] = [];
  copyTree("game", manifest);
  copyTree("screenshots", manifest);
  manifest.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  writeFileSync(join(outDir, "dossier.json"), buildDossier(manifest));
  console.log(
    "Orbital Oddities: wrote " + manifest.length + " files + dossier.json to " + outDir,
  );
}

main();
