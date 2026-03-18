// Core layout algorithms — engine-agnostic room/corridor/platform generation
const { CELL_SOLID, CELL_ROOM, CELL_CORRIDOR } = require("./constants");

// Generate a dungeon grid with rooms and corridors
function generateDungeonGrid(rng, GRID, numRoomsTarget) {
  const grid = Array.from({ length: GRID }, () => new Array(GRID).fill(CELL_SOLID));
  const rooms = [];
  const target = numRoomsTarget || 5 + Math.floor(rng() * 4);
  let attempts = 0;

  while (rooms.length < target && attempts < 200) {
    attempts++;
    const w = 4 + Math.floor(rng() * 5);
    const h = 4 + Math.floor(rng() * 5);
    const x = 1 + Math.floor(rng() * (GRID - w - 2));
    const y = 1 + Math.floor(rng() * (GRID - h - 2));
    let overlap = false;
    for (const r of rooms) {
      if (x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y) {
        overlap = true; break;
      }
    }
    if (overlap) continue;
    rooms.push({ x, y, w, h });
    for (let gy = y; gy < y + h; gy++)
      for (let gx = x; gx < x + w; gx++)
        grid[gy][gx] = CELL_ROOM;
  }

  const centers = rooms.map(r => ({
    x: Math.floor(r.x + r.w / 2),
    y: Math.floor(r.y + r.h / 2),
  }));

  return { grid, rooms, centers };
}

// Prim's MST on room centers + extra edges for loops
function connectMST(rooms, centers, rng) {
  const n = rooms.length;
  const inMST = new Array(n).fill(false);
  const edges = [];
  inMST[0] = true;
  let mstCount = 1;

  while (mstCount < n) {
    let bestDist = Infinity, bestFrom = -1, bestTo = -1;
    for (let i = 0; i < n; i++) {
      if (!inMST[i]) continue;
      for (let j = 0; j < n; j++) {
        if (inMST[j]) continue;
        const dist = Math.abs(centers[i].x - centers[j].x) + Math.abs(centers[i].y - centers[j].y);
        if (dist < bestDist) { bestDist = dist; bestFrom = i; bestTo = j; }
      }
    }
    if (bestTo === -1) break;
    inMST[bestTo] = true;
    edges.push([bestFrom, bestTo]);
    mstCount++;
  }

  const extra = 1 + Math.floor(rng() * 2);
  for (let e = 0; e < extra; e++) {
    const i = Math.floor(rng() * n);
    const j = Math.floor(rng() * n);
    if (i !== j) edges.push([i, j]);
  }

  return edges;
}

// Carve L-shaped corridors between connected rooms
function carveCorridors(grid, edges, centers, rng, GRID) {
  for (const [from, to] of edges) {
    const a = centers[from], b = centers[to];
    if (rng() < 0.5) {
      for (let gx = Math.min(a.x, b.x); gx <= Math.max(a.x, b.x); gx++) {
        if (grid[a.y][gx] === CELL_SOLID) grid[a.y][gx] = CELL_CORRIDOR;
        if (a.y + 1 < GRID && grid[a.y + 1][gx] === CELL_SOLID) grid[a.y + 1][gx] = CELL_CORRIDOR;
      }
      for (let gy = Math.min(a.y, b.y); gy <= Math.max(a.y, b.y); gy++) {
        if (grid[gy][b.x] === CELL_SOLID) grid[gy][b.x] = CELL_CORRIDOR;
        if (b.x + 1 < GRID && grid[gy][b.x + 1] === CELL_SOLID) grid[gy][b.x + 1] = CELL_CORRIDOR;
      }
    } else {
      for (let gy = Math.min(a.y, b.y); gy <= Math.max(a.y, b.y); gy++) {
        if (grid[gy][a.x] === CELL_SOLID) grid[gy][a.x] = CELL_CORRIDOR;
        if (a.x + 1 < GRID && grid[gy][a.x + 1] === CELL_SOLID) grid[gy][a.x + 1] = CELL_CORRIDOR;
      }
      for (let gx = Math.min(a.x, b.x); gx <= Math.max(a.x, b.x); gx++) {
        if (grid[b.y][gx] === CELL_SOLID) grid[b.y][gx] = CELL_CORRIDOR;
        if (b.y + 1 < GRID && grid[b.y + 1][gx] === CELL_SOLID) grid[b.y + 1][gx] = CELL_CORRIDOR;
      }
    }
  }
}

// Generate floating platforms
function generatePlatforms(rng, GRID, CELL) {
  const platforms = [];
  const numPlatforms = 6 + Math.floor(rng() * 4);
  const span = Math.floor(GRID * CELL * 0.5);
  let attempts = 0;

  while (platforms.length < numPlatforms && attempts < 300) {
    attempts++;
    const pw = (3 + Math.floor(rng() * 4)) * CELL;
    const ph = (3 + Math.floor(rng() * 4)) * CELL;
    const px = Math.round((-span / 2 + Math.floor(rng() * (span - pw))) / 64) * 64;
    const py = Math.round((-span / 2 + Math.floor(rng() * (span - ph))) / 64) * 64;
    const pz = Math.floor(rng() * 3) * 128;
    const minGap = CELL;
    let overlap = false;
    for (const p of platforms) {
      if (px < p.x + p.w + minGap && px + pw + minGap > p.x &&
          py < p.y + p.h + minGap && py + ph + minGap > p.y &&
          Math.abs(pz - p.z) < 192) { overlap = true; break; }
    }
    if (overlap) continue;
    platforms.push({ x: px, y: py, z: pz, w: pw, h: ph });
  }
  return platforms;
}

// Print grid to console
function printGrid(grid) {
  for (let gy = 0; gy < grid.length; gy++) {
    let row = "";
    for (let gx = 0; gx < grid[gy].length; gx++) {
      row += grid[gy][gx] === CELL_SOLID ? "." : grid[gy][gx] === CELL_ROOM ? "#" : "+";
    }
    console.log("  " + row);
  }
}

module.exports = {
  generateDungeonGrid, connectMST, carveCorridors,
  generatePlatforms, printGrid,
};
