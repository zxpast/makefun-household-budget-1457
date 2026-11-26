// Dompet Keluarga — entry submission script (Node 22, stdlib only).
//
// Copies the site under app/ plus the screenshots/ folder sitting next to
// this file into the output directory, then writes /output/dossier.json
// using the vendored make.fun library. The run is deterministic: running it
// twice yields identical bytes. Outside the grader, MAKEFUN_OUTPUT_DIR
// overrides /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTreeRecursive(from, to) {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(targetDir, { recursive: true });
copyTreeRecursive(join(entryRoot, 'app'), join(targetDir, 'app'));
if (existsSync(join(entryRoot, 'screenshots'))) {
  copyTreeRecursive(join(entryRoot, 'screenshots'), join(targetDir, 'screenshots'));
}

// Scorer caps for the dossier: dossier text at most 160 KiB, at most 4
// screenshots at 256 KiB each, and app/ capped at 993 files / 16 MiB.
const dossierLimits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
const dossier = buildDossier(targetDir, dossierLimits);
writeFileSync(join(targetDir, 'dossier.json'), dossier);
