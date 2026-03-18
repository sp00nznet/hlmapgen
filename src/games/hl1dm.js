module.exports = {
  engine: "goldsrc", name: "hl1dm", title: "Half-Life Deathmatch",
  supportedStyles: ["dungeon", "vertical", "platform", "atrium", "tourney"],
  themes: [
    { name: "industrial", walls: ["FIFTIES_WALL1", "CRETE4_WALL01", "OUT_CONC2", "METAL1_3"], floors: ["CRETE4_FLR01", "TNNL_FLR01", "FIFTIES_FLR01"], ceilings: ["METAL1_3", "FIFTIES_WALL1"], sky: "desert" },
    { name: "lab", walls: ["LAB1_W1", "LAB1_W4", "CRETE4_WALL01", "FIFTIES_WALL3"], floors: ["LAB1_FLR3", "CRETE4_FLR01", "FIFTIES_FLR01"], ceilings: ["LAB1_W1", "METAL1_3"], sky: "dusk" },
  ],
  worldspawnProperties: { wad: "\\halflife\\valve\\halflife.wad;\\halflife\\valve\\liquids.wad", MaxRange: "4096" },
  entities: {
    playerSpawn: "info_player_deathmatch",
    weapons: [
      { classname: "weapon_shotgun", ammo: "ammo_buckshot" },
      { classname: "weapon_357", ammo: "ammo_357" },
      { classname: "weapon_crossbow", ammo: "ammo_crossbow_clip" },
      { classname: "weapon_rpg", ammo: "ammo_rpgclip" },
      { classname: "weapon_gauss", ammo: "ammo_gaussclip" },
    ],
    health: "item_healthkit", healthLarge: "item_healthkit",
    armor: "item_battery", armorLarge: "item_battery",
    suit: "item_suit", quad: null,
  },
};
