/**
 * Generates every Fairy Village SVG into public/assets/fairy-village/.
 * Run with:  node scripts/fairy-village-art/build.mjs
 * Zones and characters are read from the village domain config, so the art
 * always matches the map.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BUILDINGS } from "./buildings.mjs";
import { CHARACTERS, wings } from "./characters.mjs";
import { background, butterfly, fallingLeaf, firefly, swayFlower } from "./environment.mjs";
import { C } from "./lib.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const out = join(root, "public/assets/fairy-village");
const domain = join(root, "src/modules/village/domain");

const locationsTs = readFileSync(join(domain, "locations.ts"), "utf8");
const locations = [...locationsTs.matchAll(/id: "([a-z-]+)",[\s\S]*?position: \{ x: (\d+), y: (\d+) \}/g)].map((m) => ({
  id: m[1],
  position: { x: Number(m[2]), y: Number(m[3]) },
}));
const charactersTs = readFileSync(join(domain, "characters.ts"), "utf8");
const characters = [...charactersTs.matchAll(/id: "([a-z]+)",[\s\S]*?kind: "([A-Z]+)",[\s\S]*?wings: "([a-z]+)"/g)].map((m) => ({
  id: m[1],
  kind: m[2],
  wings: m[3],
}));
if (locations.length !== 10 || characters.length !== 8) throw new Error("Could not read the village config");

const write = (rel, content) => {
  const p = join(out, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
  console.log(`${rel}  ${(Buffer.byteLength(content) / 1024).toFixed(1)} KB`);
};

const bg = background(locations);
write("backgrounds/village.svg", bg.svg);
for (const l of locations) write(`buildings/${l.id}.svg`, BUILDINGS[l.id]());
for (const c of characters) {
  write(`characters/${c.id}.svg`, CHARACTERS[c.id]());
  write(`characters/${c.id}-wings.svg`, wings(C[c.wings], c.kind));
}
write("environment/butterfly-rosa.svg", butterfly(C.rosa, C.amarillo));
write("environment/butterfly-amarillo.svg", butterfly(C.amarillo, C.naranja));
write("environment/butterfly-lila.svg", butterfly(C.lavender, C.rosa));
write("environment/firefly.svg", firefly());
for (const k of ["rosa", "fucsia", "amarillo"]) write(`environment/flower-${k}.svg`, swayFlower(k));
write("environment/leaf-green.svg", fallingLeaf(C.leaf));
write("environment/leaf-pink.svg", fallingLeaf(C.rosa));
