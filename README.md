# hlmapgen

**Procedural map generator for Half-Life and Half-Life 2 engines.**

Drop in a seed, get a playable map. Supports GoldSrc (.map) and Source (.vmf) formats across 6 games and 9 map styles.

> **See it in action:** Visit [sp00.nz](https://sp00.nz) and click the **~** (tilde) in the top right corner for a live demo of the [Q3 version](https://github.com/sp00nznet/q3mapgen) this was ported from.

---

## Supported Games

| Game | Engine | Format | Map Styles |
|------|--------|--------|------------|
| **Half-Life DM** | GoldSrc | `.map` | dungeon, vertical, platform, atrium, tourney |
| **Team Fortress Classic** | GoldSrc | `.map` | ctf, dungeon, atrium |
| **Counter-Strike 1.6** | GoldSrc | `.map` | bomb_defusal (de_), hostage_rescue (cs_), dungeon |
| **Half-Life 2 DM** | Source | `.vmf` | dungeon, vertical, platform, atrium, tourney |
| **Team Fortress 2** | Source | `.vmf` | ctf, control_point (cp_), dungeon, atrium |
| **CS2 / CS:GO** | Source | `.vmf` | bomb_defusal (de_), hostage_rescue (cs_), dungeon |

## Quick Start

```bash
# No dependencies needed — pure Node.js
git clone https://github.com/sp00nznet/hlmapgen.git
cd hlmapgen

# Generate 4 Half-Life DM maps
node src/generate.js --game=hl1dm --count=4

# Generate CS 1.6 bomb defusal maps
node src/generate.js --game=cs16 --style=bomb_defusal --count=3

# Generate TF2 CTF maps
node src/generate.js --game=tf2 --style=ctf --count=2

# Generate HL2DM maps with custom seeds
node src/generate.js --game=hl2dm 42 137 256 999
```

Maps land in `output/maps/` with proper naming conventions (`de_cs16_1.map`, `ctf_tf2_1.vmf`, etc.).

## Map Styles

### FFA Modes (HL1DM, HL2DM)

**Dungeon** — Enclosed rooms connected by corridors. Prim's MST guarantees connectivity with extra edges for loops. Per-room texture variety. Classic deathmatch vibes.

**Vertical** — Multi-level dungeon with rooms at different heights. Staircases in corridors. Future: raised platforms in large rooms.

**Platform** — Floating platforms in void. Bridges connect via MST. Good for rocket launcher fights.

**Atrium** — One massive central room with balconies at multiple heights. King-of-the-hill style.

**Tourney** — Small, tight 1v1 maps. 3-4 rooms, deliberate weapon placement. Every corner matters.

### Team Modes

**CTF** (TFC, TF2) — Symmetric two-base maps. Team spawns on correct sides. Flags at each base. Raised middle platform. Side corridors for flanking.

**Control Point** (TF2) — Linear 3/5-point maps. Symmetric layout. `team_control_point` entities.

**Bomb Defusal** (CS 1.6, CS2) — Asymmetric `de_` layouts. T spawn on one side, two bomb sites (A and B), CT spawn on the other. `func_bomb_target` brush entities at sites, `func_buyzone` near spawns.

**Hostage Rescue** (CS 1.6, CS2) — `cs_` maps with hostages in T territory and rescue zone at CT spawn.

## How It Works

### Two Format Writers

**GoldSrc (.map)** — Valve 220 format with UV axis vectors:
```
( 0 0 0 ) ( 128 0 0 ) ( 0 128 0 ) CRETE4_FLR01 [ 1 0 0 0 ] [ 0 -1 0 0 ] 0 1 1
```

**Source (.vmf)** — KeyValue tree with auto-incrementing IDs:
```
solid {
    "id" "42"
    side {
        "id" "43"
        "plane" "(0 0 0) (128 0 0) (128 128 0)"
        "material" "CONCRETE/CONCRETEFLOOR001A"
        "uaxis" "[1 0 0 0] 0.25"
        "vaxis" "[0 -1 0 0] 0.25"
    }
}
```

### Seeded PRNG

Every map is deterministic. Same seed = same map, every time. Uses Mulberry32 — same PRNG as the Q3 version for cross-engine reproducibility.

```bash
# These will always produce identical maps:
node src/generate.js --game=hl1dm 42
node src/generate.js --game=hl1dm 42
```

### Architecture

```
src/
  generate.js          CLI entry point
  core/
    prng.js            Mulberry32 seeded PRNG
    constants.js       Grid sizes per engine (GoldSrc 4096 max, Source 32768)
    layout.js          Room generation, MST, corridors, platforms (shared)
  writers/
    goldsrc-writer.js  Valve 220 .map output
    source-writer.js   VMF output
  games/
    hl1dm.js           Entity configs, textures, WAD paths
    tfc.js             Team spawns, flag entities
    cs16.js            CT/T spawns, bomb sites, buy zones
    hl2dm.js           Materials, light_environment
    tf2.js             TeamNum spawns, control points, tf_gamerules
    cs2.js             Source CS entities
  styles/
    dungeon.js         Full dungeon generator
    index.js           All 9 styles
```

The core layout algorithms (room placement, MST connectivity, corridor carving) are **engine-agnostic** — the same math generates geometry for both GoldSrc and Source. Only the format writer and entity names change.

## Compiling Maps

### GoldSrc (HL1, TFC, CS 1.6)

You'll need the [VHLT compile tools](https://github.com/seedee/SDHLT):

```bash
hlcsg output/maps/hl1dm_1.map
hlbsp output/maps/hl1dm_1.map
hlvis output/maps/hl1dm_1.map
hlrad output/maps/hl1dm_1.map
```

Then copy the `.bsp` to your game's `maps/` folder.

### Source (HL2DM, TF2, CS2)

Use the Hammer compile tools or command line:

```bash
vbsp output/maps/hl2dm_1.vmf
vvis output/maps/hl2dm_1.bsp
vrad output/maps/hl2dm_1.bsp
```

Then copy the `.bsp` to the game's `maps/` folder.

## Game-Specific Notes

### HL1 Deathmatch
- Textures from `halflife.wad` — works with a standard Half-Life install
- Entities: `weapon_shotgun`, `weapon_357`, `weapon_crossbow`, `weapon_rpg`, `weapon_gauss`
- No jump pads in GoldSrc — uses stairs and ramps for vertical movement

### Team Fortress Classic
- WAD: `tfc.wad` + `halflife.wad`
- Team spawns: `info_player_teamspawn` with `team_no` (1=Red, 2=Blue)
- Flags: `item_tfgoal` entities

### Counter-Strike 1.6
- CT spawns: `info_player_start`, T spawns: `info_player_deathmatch`
- Bomb sites: `func_bomb_target` brush entities
- Buy zones: `func_buyzone` brush entities near spawn areas
- Weapons via `armoury_entity`

### Half-Life 2 Deathmatch
- Source materials (`CONCRETE/`, `BRICK/`, `METAL/`)
- Includes `light_environment` for outdoor lighting
- Weapons: `weapon_shotgun`, `weapon_smg1`, `weapon_ar2`, `weapon_crossbow`, `weapon_rpg`

### Team Fortress 2
- Requires `tf_gamerules` entity in every map
- Team spawns: `info_player_teamspawn` with `TeamNum` (2=RED, 3=BLU)
- CTF flags: `item_teamflag`
- Control points: `team_control_point` with `trigger_capture_area`
- Health/ammo packs instead of individual weapons

### CS2 / CS:GO
- Same Source format as HL2DM
- CT: `info_player_counterterrorist`, T: `info_player_terrorist`
- Bomb sites and buy zones same concept as CS 1.6

## CLI Reference

```
node src/generate.js [options] [seed1] [seed2] ...

Options:
  --game=NAME    Game target (hl1dm, tfc, cs16, hl2dm, tf2, cs2)
  --count=N      Number of maps (default: 4)
  --style=STYLE  Force style (dungeon, vertical, platform, atrium,
                 tourney, ctf, bomb_defusal, hostage_rescue, control_point)
  --help         Show help
```

## Inspiration

This project is a port of [q3mapgen](https://github.com/sp00nznet/q3mapgen) (Quake III Arena procedural map generator) to the Half-Life and Source engines. The original Q3 generator was itself inspired by [quake-mapgen](https://gitlab.com/hemebond/quake-mapgen) by hemebond.

## License

MIT
