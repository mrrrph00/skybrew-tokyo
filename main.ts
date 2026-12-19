// SkyBrew Tokyo (空とぶ珈琲): a pixel-style 3D flight game over a real
// OpenStreetMap Tokyo. Pilot a cream-and-teal propeller plane carrying a
// paper coffee cup through golden rings to collect five coffee beans:
// Omotesando, Aoyama, Meiji Jingu Gaien, Sendagaya and Shinjuku Gyoen.
// About 4,800 buildings extruded from real footprints, the real road
// network with left-hand traffic, parks and river, day/night cycle, four
// seasons, weather, neon signs, Mount Fuji, and birds that scatter.
// HUD shows altitude, speed and heading. Touch drag or WASD/arrows steer,
// Space switches camera; TIME, SEASON, WX, QUALITY and VIEW buttons.
// Static files only, no network: Three.js r128 is vendored in game/.
// Map data (c) OpenStreetMap contributors, ODbL. Three.js MIT.
// This entrypoint copies the game and screenshots to the output directory
// and writes the judge dossier with the vendored make.fun game library.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || join(root, "out");
mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
if (existsSync(join(root, "README.md")))
  cpSync(join(root, "README.md"), join(out, "README.md"));

writeFileSync(join(out, "dossier.json"), buildDossier(out, { text_max_bytes: 163840 }));
console.log("SkyBrew Tokyo dossier written to", out);
