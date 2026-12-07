// Hands in the game: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts.
//
// Run outside the grader with MAKEFUN_OUTPUT_DIR set to a directory of
// your own, for example:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader the output directory is /output.
//
// The output directory itself is never chmodded here: the grader mounts
// it, and its mode belongs to the environment. Only the files this
// program creates get an explicit mode (0644), and directories it
// creates get 0755 at creation time.
import { buildDossier } from './vendor/makefun-game.ts';
import { chmodSync, copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// The grader mounts the output directory itself, so this program never
// chmods it. To make every directory and file this program creates land
// 0755 / 0644 from the moment of creation regardless of the caller's
// umask, the process umask is narrowed here; it affects only this run.
process.umask(0o022);

const repoRoot = resolve(import.meta.dirname);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function copyTree(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true, mode: 0o755 });
  const entries = readdirSync(srcDir).sort();
  for (const name of entries) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const st = statSync(src);
    if (st.isDirectory()) {
      copyTree(src, dest);
    } else if (st.isFile()) {
      copyFileSync(src, dest);
      chmodSync(dest, 0o644);
    }
  }
}

copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier, { mode: 0o644 });
chmodSync(join(outDir, 'dossier.json'), 0o644);
