module.exports = {
  engine: "goldsrc", name: "tfc", title: "Team Fortress Classic",
  supportedStyles: ["ctf", "dungeon", "atrium"],
  themes: [
    { name: "industrial", walls: ["FIFTIES_WALL1", "CRETE4_WALL01", "OUT_CONC2"], floors: ["CRETE4_FLR01", "TNNL_FLR01"], ceilings: ["METAL1_3"], sky: "desert" },
  ],
  worldspawnProperties: { wad: "\\halflife\\tfc\\tfc.wad;\\halflife\\valve\\halflife.wad", MaxRange: "4096" },
  entities: {
    playerSpawn: "info_player_deathmatch",
    redSpawn: { classname: "info_player_teamspawn", props: { team_no: "1" } },
    blueSpawn: { classname: "info_player_teamspawn", props: { team_no: "2" } },
    redFlag: { classname: "item_tfgoal", props: { team_no: "1", goal_no: "1", mdl: "models/flag.mdl" } },
    blueFlag: { classname: "item_tfgoal", props: { team_no: "2", goal_no: "2", mdl: "models/flag.mdl" } },
    weapons: [
      { classname: "weapon_shotgun", ammo: "ammo_buckshot" },
      { classname: "weapon_rpg", ammo: "ammo_rpgclip" },
    ],
    health: "item_healthkit", armor: "item_battery",
  },
};
