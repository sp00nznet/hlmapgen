module.exports = {
  engine: "goldsrc", name: "cs16", title: "Counter-Strike 1.6",
  supportedStyles: ["bomb_defusal", "hostage_rescue", "dungeon"],
  themes: [
    { name: "dust", walls: ["FIFTIES_WALL1", "OUT_CONC2", "CRETE4_WALL01"], floors: ["CRETE4_FLR01", "TNNL_FLR01"], ceilings: ["FIFTIES_WALL1"], sky: "desert" },
    { name: "office", walls: ["LAB1_W1", "FIFTIES_WALL3", "CRETE4_WALL01"], floors: ["LAB1_FLR3", "FIFTIES_FLR01"], ceilings: ["LAB1_W1"], sky: "dusk" },
  ],
  worldspawnProperties: { wad: "\\cstrike\\cstrike\\cs_dust.wad;\\halflife\\valve\\halflife.wad", MaxRange: "4096" },
  entities: {
    ctSpawn: "info_player_start",
    tSpawn: "info_player_deathmatch",
    hostage: "hostage_entity",
    weapons: [
      { classname: "armoury_entity", props: { item: "1" } },  // M4A1
      { classname: "armoury_entity", props: { item: "6" } },  // AK47
    ],
    health: null, armor: null,
  },
};
