// MapLibre GL 6 loads its web worker from a URL next to its own module.
// Bundlers don't emit that file, so we serve the installed version from
// public/ and point maplibre at it with setWorkerUrl (see location-map.tsx).
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkgDir = dirname(require.resolve("maplibre-gl/package.json"));
const target = join(root, "public", "vendor", "maplibre-gl-worker.mjs");

mkdirSync(dirname(target), { recursive: true });
copyFileSync(join(pkgDir, "dist", "maplibre-gl-worker.mjs"), target);
console.log("Copied maplibre-gl worker to public/vendor/");
