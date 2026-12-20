import { cpSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const pkgJson = require.resolve("maplibre-gl/package.json");
const { version } = require(pkgJson);
const srcDir = join(dirname(pkgJson), "dist");
const destDir = join(here, "../public/vendor/maplibre-gl", version);

const files = [
  "maplibre-gl-worker.mjs",
  "maplibre-gl-shared.mjs",
  "maplibre-gl-worker-dev.mjs",
  "maplibre-gl-shared-dev.mjs",
];

mkdirSync(destDir, { recursive: true });

for (const file of files) {
  const src = join(srcDir, file);
  if (!existsSync(src)) {
    throw new Error(`Missing MapLibre asset: dist/${file}`);
  }
  cpSync(src, join(destDir, file));
}

console.log(`Copied MapLibre worker assets for ${version}`);
