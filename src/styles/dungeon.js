const { generateDungeonGrid, connectMST, carveCorridors } = require("../core/layout");
const { CELL_SOLID, CELL_ROOM, CELL_CORRIDOR } = require("../core/constants");

function generate(writer, game, rng, dims) {
  const { GRID, CELL, ROOM_HEIGHT, WALL_THICK, BOX_PAD } = dims;
  const theme = game.themes[Math.floor(rng() * game.themes.length)];

  const { grid, rooms, centers } = generateDungeonGrid(rng, GRID);
  const edges = connectMST(rooms, centers, rng);
  carveCorridors(grid, edges, centers, rng, GRID);

  const ox = -(GRID * CELL) / 2, oy = -(GRID * CELL) / 2;

  // Per-room textures
  const roomTex = rooms.map(() => ({
    wall: theme.walls[Math.floor(rng() * theme.walls.length)],
    floor: theme.floors[Math.floor(rng() * theme.floors.length)],
    ceiling: theme.ceilings[Math.floor(rng() * theme.ceilings.length)],
  }));

  const cellRoom = Array.from({ length: GRID }, () => new Array(GRID).fill(-1));
  for (let ri = 0; ri < rooms.length; ri++) {
    const r = rooms[ri];
    for (let gy = r.y; gy < r.y + r.h; gy++) for (let gx = r.x; gx < r.x + r.w; gx++) cellRoom[gy][gx] = ri;
  }

  function texForCell(gy, gx) {
    const ri = cellRoom[gy][gx];
    if (ri >= 0) return roomTex[ri];
    let bestDist = Infinity, bestRi = 0;
    for (let i = 0; i < centers.length; i++) {
      const d = Math.abs(gx - centers[i].x) + Math.abs(gy - centers[i].y);
      if (d < bestDist) { bestDist = d; bestRi = i; }
    }
    return roomTex[bestRi];
  }

  let map = writer.worldspawnOpen ? writer.worldspawnOpen(`hlmapgen dungeon`) : writer.fileHeader() + writer.worldOpen(`hlmapgen dungeon`);

  // Sealing box
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let gy = 0; gy < GRID; gy++) for (let gx = 0; gx < GRID; gx++) {
    if (grid[gy][gx] !== CELL_SOLID) {
      minX = Math.min(minX, ox + gx * CELL - WALL_THICK); minY = Math.min(minY, oy + gy * CELL - WALL_THICK);
      maxX = Math.max(maxX, ox + (gx + 1) * CELL + WALL_THICK); maxY = Math.max(maxY, oy + (gy + 1) * CELL + WALL_THICK);
    }
  }
  const nullTex = writer.nullTex || writer.nodrawMat || "NULL";
  map += writer.sealingBox(minX - BOX_PAD, minY - BOX_PAD, -WALL_THICK - BOX_PAD, maxX + BOX_PAD, maxY + BOX_PAD, ROOM_HEIGHT + WALL_THICK + BOX_PAD, nullTex, 512);

  // Room/corridor brushes
  const blockFn = writer.block ? writer.block.bind(writer) : writer.solidBlock.bind(writer);
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      if (grid[gy][gx] === CELL_SOLID) continue;
      const tex = texForCell(gy, gx);
      const x1 = ox + gx * CELL, y1 = oy + gy * CELL, x2 = x1 + CELL, y2 = y1 + CELL;
      map += blockFn(x1, y1, -WALL_THICK, x2, y2, 0, { top: tex.floor });
      map += blockFn(x1, y1, ROOM_HEIGHT, x2, y2, ROOM_HEIGHT + WALL_THICK, { bottom: tex.ceiling });
      if (gy === 0 || grid[gy-1][gx] === CELL_SOLID) map += blockFn(x1, y1 - WALL_THICK, 0, x2, y1, ROOM_HEIGHT, { north: tex.wall });
      if (gy === GRID-1 || grid[gy+1][gx] === CELL_SOLID) map += blockFn(x1, y2, 0, x2, y2 + WALL_THICK, ROOM_HEIGHT, { south: tex.wall });
      if (gx === 0 || grid[gy][gx-1] === CELL_SOLID) map += blockFn(x1 - WALL_THICK, y1, 0, x1, y2, ROOM_HEIGHT, { east: tex.wall });
      if (gx === GRID-1 || grid[gy][gx+1] === CELL_SOLID) map += blockFn(x2, y1, 0, x2 + WALL_THICK, y2, ROOM_HEIGHT, { west: tex.wall });
    }
  }

  map += writer.worldspawnClose ? writer.worldspawnClose() : writer.worldClose();

  // Entities
  let entNum = 1;
  const spawnClass = game.entities.playerSpawn;
  const pointFn = writer.pointEntity.bind(writer);

  // Spawns
  for (let i = 0; i < Math.min(12, rooms.length * 2); i++) {
    const room = rooms[i % rooms.length];
    const sx = ox + (room.x + 1 + Math.floor(rng() * Math.max(1, room.w - 2))) * CELL + CELL / 2;
    const sy = oy + (room.y + 1 + Math.floor(rng() * Math.max(1, room.h - 2))) * CELL + CELL / 2;
    if (writer.pointEntity.length === 3) {
      map += pointFn(spawnClass, [sx, sy, 32], { angle: String(Math.floor(rng() * 360)) });
    } else {
      map += pointFn(entNum++, spawnClass, [sx, sy, 32], { angle: String(Math.floor(rng() * 360)) });
    }
  }

  // Weapons
  const weapons = game.entities.weapons || [];
  for (let i = 0; i < Math.min(weapons.length, rooms.length); i++) {
    const room = rooms[i];
    const wx = ox + (room.x + Math.floor(room.w / 2)) * CELL + CELL / 2;
    const wy = oy + (room.y + Math.floor(room.h / 2)) * CELL + CELL / 2;
    const w = weapons[i];
    if (writer.pointEntity.length === 3) {
      map += pointFn(w.classname, [wx, wy, 16], w.props || {});
      if (w.ammo) map += pointFn(w.ammo, [wx + 48, wy, 16], {});
    } else {
      map += pointFn(entNum++, w.classname, [wx, wy, 16], w.props || {});
      if (w.ammo) map += pointFn(entNum++, w.ammo, [wx + 48, wy, 16], {});
    }
  }

  // Health
  if (game.entities.health) {
    for (let i = 0; i < 6; i++) {
      const room = rooms[i % rooms.length];
      const hx = ox + (room.x + 1) * CELL + Math.floor(rng() * (room.w - 1)) * CELL / 2;
      const hy = oy + (room.y + 1) * CELL + Math.floor(rng() * (room.h - 1)) * CELL / 2;
      if (writer.pointEntity.length === 3) {
        map += pointFn(game.entities.health, [hx, hy, 16], {});
      } else {
        map += pointFn(entNum++, game.entities.health, [hx, hy, 16], {});
      }
    }
  }

  // Armor
  if (game.entities.armor) {
    const midRoom = rooms[Math.floor(rooms.length / 2)];
    const ax = ox + (midRoom.x + Math.floor(midRoom.w / 2)) * CELL + CELL / 2;
    const ay = oy + (midRoom.y + Math.floor(midRoom.h / 2)) * CELL + CELL / 2;
    if (writer.pointEntity.length === 3) {
      map += pointFn(game.entities.armor, [ax, ay, 16], {});
    } else {
      map += pointFn(entNum++, game.entities.armor, [ax, ay, 16], {});
    }
  }

  // Lights
  const lightFn = writer.lightEntity.bind(writer);
  for (const room of rooms) {
    const lx = ox + (room.x + Math.floor(room.w / 2)) * CELL + CELL / 2;
    const ly = oy + (room.y + Math.floor(room.h / 2)) * CELL + CELL / 2;
    const intensity = 400 + room.w * room.h * 12;
    if (lightFn.length >= 4) {
      map += lightFn(entNum++, lx, ly, ROOM_HEIGHT - 16, intensity);
    } else {
      map += lightFn(lx, ly, ROOM_HEIGHT - 16, intensity);
    }
  }

  // Kill trigger
  const trigBlock = writer.triggerBlock ? writer.triggerBlock.bind(writer) : null;
  if (trigBlock) {
    const brushText = trigBlock(minX - BOX_PAD, minY - BOX_PAD, -WALL_THICK - BOX_PAD - 64, maxX + BOX_PAD, maxY + BOX_PAD, -WALL_THICK - BOX_PAD);
    if (writer.brushEntity.length === 4) {
      map += writer.brushEntity(entNum++, "trigger_hurt", brushText, { dmg: "1000" });
    } else {
      map += writer.brushEntity("trigger_hurt", brushText, { dmg: "1000" });
    }
  }

  return { map, grid, rooms, style: "dungeon", theme: theme.name };
}

module.exports = { generate };
