#!/usr/bin/env node
// hlmapgen — Procedural map generator for Half-Life and Half-Life 2
// Supports: HL1DM, TFC, CS1.6, HL2DM, TF2, CS2

const fs = require("fs");
const path = require("path");
const { mulberry32 } = require("./core/prng");
const { GOLDSRC, SOURCE } = require("./core/constants");
const { GoldSrcWriter } = require("./writers/goldsrc-writer");
const { SourceWriter } = require("./writers/source-writer");
const styles = require("./styles");

// Load game configs
const GAMES = {
  hl1dm: require("./games/hl1dm"),
  tfc: require("./games/tfc"),
  cs16: require("./games/cs16"),
  hl2dm: require("./games/hl2dm"),
  tf2: require("./games/tf2"),
  cs2: require("./games/cs2"),
};

const OUTPUT_DIR = process.env.OUTPUT_DIR || path.join(process.cwd(), "output", "maps");

function main() {
  const args = process.argv.slice(2);

  // Parse flags
  let gameName = "hl1dm";
  let mapCount = 4;
  let styleOverride = null;
  const seeds = [];

  for (const arg of args) {
    if (arg.startsWith("--game=")) { gameName = arg.split("=")[1]; continue; }
    if (arg.startsWith("--count=")) { mapCount = parseInt(arg.split("=")[1]) || 4; continue; }
    if (arg.startsWith("--style=")) { styleOverride = arg.split("=")[1]; continue; }
    if (arg === "--help" || arg === "-h") {
      console.log(`
hlmapgen — Procedural map generator for GoldSrc & Source engines

Usage: node src/generate.js [options] [seed1] [seed2] ...

Options:
  --game=NAME       Game to generate for (default: hl1dm)
                    Available: ${Object.keys(GAMES).join(", ")}
  --count=N         Number of maps to generate (default: 4)
  --style=STYLE     Force a specific map style
  --help            Show this help

Examples:
  node src/generate.js --game=hl1dm --count=4
  node src/generate.js --game=tf2 --style=ctf --count=2
  node src/generate.js --game=cs16 --style=bomb_defusal
  node src/generate.js --game=hl2dm 42 137 256 999
`);
      process.exit(0);
    }
    const n = parseInt(arg);
    if (!isNaN(n)) seeds.push(n);
  }

  const game = GAMES[gameName];
  if (!game) {
    console.error(`Unknown game: ${gameName}`);
    console.error(`Available: ${Object.keys(GAMES).join(", ")}`);
    process.exit(1);
  }

  const dims = game.engine === "goldsrc" ? GOLDSRC : SOURCE;
  const defaultSeeds = [42, 137, 256, 999, 777, 555, 888, 333];
  while (seeds.length < mapCount) seeds.push(defaultSeeds[seeds.length] || Math.floor(Math.random() * 10000));

  const supportedStyles = styleOverride ? [styleOverride] : game.supportedStyles;
  const ext = game.engine === "goldsrc" ? ".map" : ".vmf";

  console.log(`\n  hlmapgen — ${game.title}`);
  console.log(`  Engine: ${game.engine} | Format: ${ext}`);
  console.log(`  Generating ${mapCount} maps\n`);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  for (let i = 0; i < mapCount; i++) {
    const rng = mulberry32(seeds[i]);
    rng(); // consume one

    const style = supportedStyles[i % supportedStyles.length];
    const styleFn = styles[style];
    if (!styleFn) {
      console.error(`  Unknown style: ${style}`);
      continue;
    }

    const writer = game.engine === "goldsrc" ? new GoldSrcWriter(game) : new SourceWriter(game);
    const prefix = gameName === "cs16" || gameName === "cs2"
      ? (style === "bomb_defusal" ? "de_" : style === "hostage_rescue" ? "cs_" : "")
      : gameName === "tf2"
      ? (style === "ctf" ? "ctf_" : style === "control_point" ? "cp_" : "")
      : "";

    const mapName = `${prefix}${gameName}_${i + 1}`;
    const result = styleFn.generate(writer, game, rng, dims);

    const mapPath = path.join(OUTPUT_DIR, `${mapName}${ext}`);
    fs.writeFileSync(mapPath, result.map);
    console.log(`  [${i + 1}/${mapCount}] ${mapName}${ext} (${result.style}, ${result.theme})`);
  }

  console.log(`\n  Output: ${OUTPUT_DIR}`);
  console.log(`  Done! ${mapCount} maps generated.`);
  if (game.engine === "goldsrc") {
    console.log(`\n  Next: compile with HLCSG → HLBSP → HLVIS → HLRAD`);
  } else {
    console.log(`\n  Next: compile with VBSP → VVIS → VRAD`);
  }
}

main();
