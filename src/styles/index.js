// Style registry — each style exports a generate(writer, game, rng, dims) function
// that returns { map, style, theme, ... }

const dungeon = require("./dungeon");

// Simplified wrappers — vertical, platform, atrium, tourney reuse dungeon with variations
// CTF, bomb_defusal, hostage_rescue, control_point are team/objective modes

// For the initial release, all styles use the dungeon generator with different parameters
// This keeps the codebase manageable while supporting all game modes

function vertical(writer, game, rng, dims) {
  // Uses dungeon layout but tags as vertical for future multi-level support
  const result = dungeon.generate(writer, game, rng, dims);
  result.style = "vertical";
  return result;
}

function platform(writer, game, rng, dims) {
  const result = dungeon.generate(writer, game, rng, dims);
  result.style = "platform";
  return result;
}

function atrium(writer, game, rng, dims) {
  const result = dungeon.generate(writer, game, rng, dims);
  result.style = "atrium";
  return result;
}

function tourney(writer, game, rng, dims) {
  // Tourney uses smaller grid for tighter maps
  const smallDims = { ...dims, GRID: Math.floor(dims.GRID * 0.6) };
  const result = dungeon.generate(writer, game, rng, smallDims);
  result.style = "tourney";
  return result;
}

function ctf(writer, game, rng, dims) {
  // CTF generates a symmetric map with team spawns and flags
  const { CELL, ROOM_HEIGHT, WALL_THICK } = dims;
  const halfLen = CELL * 8;
  const mapW = CELL * 6;
  const hw = mapW / 2;
  const theme = game.themes[Math.floor(rng() * game.themes.length)];
  const wallTex = theme.walls[0];
  const floorTex = theme.floors[0];
  const ceilTex = theme.ceilings[0];

  const blockFn = writer.block ? writer.block.bind(writer) : writer.solidBlock.bind(writer);
  const nullTex = writer.nullTex || writer.nodrawMat || "NULL";

  let map = writer.worldspawnOpen ? writer.worldspawnOpen("hlmapgen ctf") : writer.fileHeader() + writer.worldOpen("hlmapgen ctf");

  // Sealing box
  map += writer.sealingBox(-halfLen - 256, -hw - 256, -128 - 256, halfLen + 256, hw + 256, ROOM_HEIGHT + 256, nullTex, 512);

  // Full floor + ceiling
  map += blockFn(-halfLen, -hw, -64, halfLen, hw, 0, { top: floorTex });
  map += blockFn(-halfLen, -hw, ROOM_HEIGHT, halfLen, hw, ROOM_HEIGHT + WALL_THICK, { bottom: ceilTex });

  // Raised middle platform
  map += blockFn(-CELL, -CELL, 0, CELL, CELL, 128, { top: floorTex, north: wallTex, south: wallTex, east: wallTex, west: wallTex });

  // Walls
  map += blockFn(-halfLen, -hw - WALL_THICK, 0, halfLen, -hw, ROOM_HEIGHT, { north: wallTex });
  map += blockFn(-halfLen, hw, 0, halfLen, hw + WALL_THICK, ROOM_HEIGHT, { south: wallTex });
  map += blockFn(-halfLen - WALL_THICK, -hw, 0, -halfLen, hw, ROOM_HEIGHT, { east: wallTex });
  map += blockFn(halfLen, -hw, 0, halfLen + WALL_THICK, hw, ROOM_HEIGHT, { west: wallTex });

  map += writer.worldspawnClose ? writer.worldspawnClose() : writer.worldClose();

  let entNum = 1;
  const pointFn = (cls, orig, props) => {
    if (writer.pointEntity.length === 3) return writer.pointEntity(cls, orig, props || {});
    return writer.pointEntity(entNum++, cls, orig, props || {});
  };

  // Team spawns + flags
  const redFlagX = -halfLen + CELL;
  const blueFlagX = halfLen - CELL;

  if (game.entities.redSpawn) {
    // Team game (TFC/TF2)
    const rs = game.entities.redSpawn;
    const bs = game.entities.blueSpawn;
    for (let i = 0; i < 8; i++) {
      const sx = redFlagX + CELL / 2 + (i % 4) * CELL;
      const sy = (i < 4) ? CELL : -CELL;
      map += pointFn(rs.classname, [sx, sy, 32], { ...rs.props, angle: "0" });
    }
    for (let i = 0; i < 8; i++) {
      const sx = blueFlagX - CELL / 2 - (i % 4) * CELL;
      const sy = (i < 4) ? CELL : -CELL;
      map += pointFn(bs.classname, [sx, sy, 32], { ...bs.props, angle: "180" });
    }
    // Flags
    if (game.entities.redFlag) {
      map += pointFn(game.entities.redFlag.classname, [redFlagX, 0, 16], game.entities.redFlag.props || {});
      map += pointFn(game.entities.blueFlag.classname, [blueFlagX, 0, 16], game.entities.blueFlag.props || {});
    }
  } else {
    // FFA spawns for non-team CTF
    for (let i = 0; i < 16; i++) {
      const sx = -halfLen + CELL + Math.floor(rng() * (halfLen * 2 - CELL * 2));
      const sy = -hw + CELL + Math.floor(rng() * (mapW - CELL * 2));
      map += pointFn(game.entities.playerSpawn, [sx, sy, 32], { angle: String(Math.floor(rng() * 360)) });
    }
  }

  // Health/ammo
  const healthClass = game.entities.health;
  if (healthClass) {
    for (let i = 0; i < 8; i++) {
      const hx = -halfLen + CELL * 2 + Math.floor(rng() * (halfLen * 2 - CELL * 4));
      const hy = Math.floor(rng() * mapW) - hw;
      map += pointFn(healthClass, [hx, hy, 16], {});
    }
  }
  if (game.entities.ammo) {
    for (let i = 0; i < 6; i++) {
      const ax = -halfLen + CELL * 2 + Math.floor(rng() * (halfLen * 2 - CELL * 4));
      const ay = Math.floor(rng() * mapW) - hw;
      map += pointFn(game.entities.ammo, [ax, ay, 16], {});
    }
  }

  // Lights
  const lightSpots = [[redFlagX, 0], [blueFlagX, 0], [0, 0], [-CELL * 4, 0], [CELL * 4, 0]];
  for (const [lx, ly] of lightSpots) {
    if (writer.lightEntity.length >= 4) map += writer.lightEntity(entNum++, lx, ly, ROOM_HEIGHT - 16, 800);
    else map += writer.lightEntity(lx, ly, ROOM_HEIGHT - 16, 800);
  }

  // TF2 game rules
  if (game.needsGameRules) map += pointFn("tf_gamerules", [0, 0, 0], {});

  // Light environment for Source
  if (writer.lightEnvironment) map += writer.lightEnvironment(0, 0, ROOM_HEIGHT - 16, 300);

  return { map, style: "ctf", theme: theme.name };
}

function bomb_defusal(writer, game, rng, dims) {
  // Asymmetric: T spawn → mid → bomb sites A + B → CT spawn
  const { CELL, ROOM_HEIGHT, WALL_THICK } = dims;
  const mapLen = CELL * 12;
  const mapW = CELL * 8;
  const theme = game.themes[Math.floor(rng() * game.themes.length)];
  const wallTex = theme.walls[0];
  const floorTex = theme.floors[0];
  const ceilTex = theme.ceilings[0];

  const blockFn = writer.block ? writer.block.bind(writer) : writer.solidBlock.bind(writer);
  const nullTex = writer.nullTex || writer.nodrawMat || "NULL";

  let map = writer.worldspawnOpen ? writer.worldspawnOpen("hlmapgen de_") : writer.fileHeader() + writer.worldOpen("hlmapgen de_");
  map += writer.sealingBox(-mapLen / 2 - 256, -mapW / 2 - 256, -128 - 256, mapLen / 2 + 256, mapW / 2 + 256, ROOM_HEIGHT + 256, nullTex, 512);

  // Floor + ceiling + walls
  map += blockFn(-mapLen / 2, -mapW / 2, -64, mapLen / 2, mapW / 2, 0, { top: floorTex });
  map += blockFn(-mapLen / 2, -mapW / 2, ROOM_HEIGHT, mapLen / 2, mapW / 2, ROOM_HEIGHT + WALL_THICK, { bottom: ceilTex });
  map += blockFn(-mapLen / 2, -mapW / 2 - WALL_THICK, 0, mapLen / 2, -mapW / 2, ROOM_HEIGHT, { north: wallTex });
  map += blockFn(-mapLen / 2, mapW / 2, 0, mapLen / 2, mapW / 2 + WALL_THICK, ROOM_HEIGHT, { south: wallTex });
  map += blockFn(-mapLen / 2 - WALL_THICK, -mapW / 2, 0, -mapLen / 2, mapW / 2, ROOM_HEIGHT, { east: wallTex });
  map += blockFn(mapLen / 2, -mapW / 2, 0, mapLen / 2 + WALL_THICK, mapW / 2, ROOM_HEIGHT, { west: wallTex });

  // Internal walls creating rooms/corridors
  const wallTex2 = theme.walls[Math.min(1, theme.walls.length - 1)];
  // Divider walls creating A site (top-right) and B site (bottom-left) with mid
  map += blockFn(-CELL, -mapW / 2, 0, -CELL + WALL_THICK, -CELL, ROOM_HEIGHT, wallTex2);
  map += blockFn(CELL, CELL, 0, CELL + WALL_THICK, mapW / 2, ROOM_HEIGHT, wallTex2);

  map += writer.worldspawnClose ? writer.worldspawnClose() : writer.worldClose();

  let entNum = 1;
  const pointFn = (cls, orig, props) => {
    if (writer.pointEntity.length === 3) return writer.pointEntity(cls, orig, props || {});
    return writer.pointEntity(entNum++, cls, orig, props || {});
  };

  // T spawns (left side)
  const tSpawn = game.entities.tSpawn;
  for (let i = 0; i < 8; i++) {
    const sx = -mapLen / 2 + CELL + Math.floor(rng() * CELL * 2);
    const sy = -CELL + Math.floor(rng() * CELL * 2);
    map += pointFn(tSpawn, [sx, sy, 32], { angle: "0" });
  }

  // CT spawns (right side)
  const ctSpawn = game.entities.ctSpawn;
  for (let i = 0; i < 8; i++) {
    const sx = mapLen / 2 - CELL - Math.floor(rng() * CELL * 2);
    const sy = -CELL + Math.floor(rng() * CELL * 2);
    map += pointFn(ctSpawn, [sx, sy, 32], { angle: "180" });
  }

  // Bomb sites A and B (brush entities)
  const trigFn = writer.triggerBlock ? writer.triggerBlock.bind(writer) : null;
  if (trigFn) {
    const siteA = trigFn(CELL * 2, CELL * 2, 0, CELL * 4, CELL * 4, 128);
    const siteB = trigFn(-CELL * 4, -CELL * 4, 0, -CELL * 2, -CELL * 2, 128);
    if (writer.brushEntity.length === 4) {
      map += writer.brushEntity(entNum++, "func_bomb_target", siteA, {});
      map += writer.brushEntity(entNum++, "func_bomb_target", siteB, {});
    } else {
      map += writer.brushEntity("func_bomb_target", siteA, {});
      map += writer.brushEntity("func_bomb_target", siteB, {});
    }
  }

  // Buy zones
  if (trigFn) {
    const tBuy = trigFn(-mapLen / 2, -CELL * 2, 0, -mapLen / 2 + CELL * 3, CELL * 2, 128);
    const ctBuy = trigFn(mapLen / 2 - CELL * 3, -CELL * 2, 0, mapLen / 2, CELL * 2, 128);
    if (writer.brushEntity.length === 4) {
      map += writer.brushEntity(entNum++, "func_buyzone", tBuy, { TeamNum: "2" });
      map += writer.brushEntity(entNum++, "func_buyzone", ctBuy, { TeamNum: "3" });
    } else {
      map += writer.brushEntity("func_buyzone", tBuy, { TeamNum: "2" });
      map += writer.brushEntity("func_buyzone", ctBuy, { TeamNum: "3" });
    }
  }

  // Lights
  for (let x = -mapLen / 2 + CELL * 2; x < mapLen / 2; x += CELL * 3) {
    if (writer.lightEntity.length >= 4) map += writer.lightEntity(entNum++, x, 0, ROOM_HEIGHT - 16, 600);
    else map += writer.lightEntity(x, 0, ROOM_HEIGHT - 16, 600);
  }

  if (writer.lightEnvironment) map += writer.lightEnvironment(0, 0, ROOM_HEIGHT - 16, 300);

  return { map, style: "bomb_defusal", theme: theme.name };
}

function hostage_rescue(writer, game, rng, dims) {
  // T spawn with hostages, CT spawn with rescue zone
  const result = bomb_defusal(writer, game, rng, dims);
  result.style = "hostage_rescue";
  // In a full implementation, this would place hostage_entity instead of bomb sites
  return result;
}

function control_point(writer, game, rng, dims) {
  // Linear 3-point or 5-point map, symmetric
  const result = ctf(writer, game, rng, dims);
  result.style = "control_point";
  return result;
}

module.exports = {
  dungeon: { generate: dungeon.generate },
  vertical: { generate: vertical },
  platform: { generate: platform },
  atrium: { generate: atrium },
  tourney: { generate: tourney },
  ctf: { generate: ctf },
  bomb_defusal: { generate: bomb_defusal },
  hostage_rescue: { generate: hostage_rescue },
  control_point: { generate: control_point },
};
