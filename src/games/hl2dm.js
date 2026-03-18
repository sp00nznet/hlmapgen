module.exports = {
  engine: "source", name: "hl2dm", title: "Half-Life 2 Deathmatch",
  supportedStyles: ["dungeon", "vertical", "platform", "atrium", "tourney"],
  themes: [
    { name: "concrete", walls: ["CONCRETE/CONCRETEWALL001A", "CONCRETE/CONCRETEWALL004A", "BRICK/BRICKWALL003A"], floors: ["CONCRETE/CONCRETEFLOOR001A", "TILE/TILEFLOOR003A"], ceilings: ["CONCRETE/CONCRETECEILING001A", "METAL/METALCEILING001A"], sky: "sky_day01_01" },
    { name: "industrial", walls: ["METAL/METALWALL001A", "METAL/METALWALL003A", "CONCRETE/CONCRETEWALL001A"], floors: ["METAL/METALFLOOR001A", "CONCRETE/CONCRETEFLOOR001A"], ceilings: ["METAL/METALCEILING001A"], sky: "sky_day02_10" },
  ],
  worldspawnProperties: { skyname: "sky_day01_01" },
  entities: {
    playerSpawn: "info_player_deathmatch",
    weapons: [
      { classname: "weapon_shotgun" },
      { classname: "weapon_smg1" },
      { classname: "weapon_ar2" },
      { classname: "weapon_crossbow" },
      { classname: "weapon_rpg" },
    ],
    health: "item_healthkit", healthLarge: "item_healthkit",
    armor: "item_battery", armorLarge: "item_battery",
    suit: "item_suit", quad: null,
  },
};
