// Orbital Oddities — entrypoint for the make.fun grader.
//
// The grader runs this file with Node 22+ and passes one argument: the
// directory the finished dossier should be written into (outside the
// grader, MAKEFUN_OUTPUT_DIR stands in when no argument is given).
// Everything the entry ships lives next to this file (the game/ folder
// and the screenshots/ folder), so the job here is a faithful,
// deterministic copy of those two trees, then dossier.json written by
// the vendored make.fun library (vendor/makefun-game.ts) — the same
// library the gate rebuilds the dossier with, so the bytes match.
//
// Two properties matter for grading and are deliberate:
//   * The output directory is never deleted or emptied. On the grader it
//     can be a mount point, so we only create directories and overwrite
//     files in place.
//   * Output is byte-identical between runs: file order is sorted and
//     copied bytes are copied raw; buildDossier is deterministic.

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? "out");

// Walk a source folder recursively, returning repo-relative paths in a
// stable sorted order so copying never depends on filesystem order.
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

// Copy one shipped tree into the output, creating folders as needed.
function copyTree(folder: string): number {
  const files = listFiles(here, folder);
  for (const rel of files) {
    const dest = join(outDir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(here, rel), dest);
  }
  return files.length;
}

// The scorer's own caps, exactly as the kit starter passes them: only
// text_max_bytes shapes the dossier bytes; the others refuse an entry
// the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files in game/ or 48 MiB of game files in all, or a
// path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(outDir, { recursive: true });
  const copied = copyTree("game") + copyTree("screenshots");
  try {
    writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error("main.ts: no dossier.json written: " + err.message);
    process.exitCode = 1;
    return;
  }
  console.log(
    "Orbital Oddities: wrote " + copied + " files + dossier.json to " + outDir,
  );
}

main();
