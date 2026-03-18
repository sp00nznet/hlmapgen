module.exports = {
  engine: "source", name: "cs2", title: "CS2 / CS:GO",
  supportedStyles: ["bomb_defusal", "hostage_rescue", "dungeon"],
  themes: [
    { name: "dust", walls: ["DE_DUST/DUSTWALL01", "CONCRETE/CONCRETEWALL001A", "BRICK/BRICKWALL003A"], floors: ["CONCRETE/CONCRETEFLOOR001A", "DE_DUST/DUSTGROUND01"], ceilings: ["CONCRETE/CONCRETECEILING001A"], sky: "sky_dust" },
    { name: "office", walls: ["CONCRETE/CONCRETEWALL004A", "WOOD/WOODWALL001A", "BRICK/BRICKWALL003A"], floors: ["TILE/TILEFLOOR003A", "WOOD/WOODFLOOR001A"], ceilings: ["CONCRETE/CONCRETECEILING001A"], sky: "sky_cs15_daylight02_hdr" },
  ],
  worldspawnProperties: { skyname: "sky_dust" },
  entities: {
    ctSpawn: "info_player_counterterrorist",
    tSpawn: "info_player_terrorist",
    hostage: "hostage_entity",
    weapons: [
      { classname: "weapon_ak47" },
      { classname: "weapon_m4a1" },
    ],
    health: null, armor: null,
  },
};
