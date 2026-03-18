// Shared constants — unit scales are ~1 inch across all engines
// GoldSrc max: 4096 from origin, Source max: 32768 from origin

const GOLDSRC = {
  GRID: 24,
  CELL: 128,
  ROOM_HEIGHT: 256,
  WALL_THICK: 16,
  BOX_PAD: 256,
  STEP_SIZE: 16,
  MAX_COORD: 4096,
};

const SOURCE = {
  GRID: 32,
  CELL: 192,
  ROOM_HEIGHT: 320,
  WALL_THICK: 16,
  BOX_PAD: 256,
  STEP_SIZE: 16,
  MAX_COORD: 16384,
};

const CELL_SOLID = 0;
const CELL_ROOM = 1;
const CELL_CORRIDOR = 2;

module.exports = { GOLDSRC, SOURCE, CELL_SOLID, CELL_ROOM, CELL_CORRIDOR };
