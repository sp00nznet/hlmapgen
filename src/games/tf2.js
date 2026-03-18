module.exports = {
  engine: "source", name: "tf2", title: "Team Fortress 2",
  supportedStyles: ["ctf", "control_point", "dungeon", "atrium"],
  themes: [
    { name: "red_industrial", walls: ["BRICK/BRICKWALL003A", "CONCRETE/CONCRETEWALL001A", "WOOD/WOODWALL001A"], floors: ["CONCRETE/CONCRETEFLOOR001A", "BRICK/BRICKFLOOR001A"], ceilings: ["METAL/METALCEILING001A"], sky: "sky_tf2_04" },
    { name: "blu_industrial", walls: ["METAL/METALWALL001A", "CONCRETE/CONCRETEWALL004A", "WOOD/WOODWALL004A"], floors: ["METAL/METALFLOOR001A", "CONCRETE/CONCRETEFLOOR001A"], ceilings: ["METAL/METALCEILING001A"], sky: "sky_tf2_04" },
  ],
  worldspawnProperties: { skyname: "sky_tf2_04" },
  needsGameRules: true,
  entities: {
    playerSpawn: "info_player_teamspawn",
    redSpawn: { classname: "info_player_teamspawn", props: { TeamNum: "2" } },
    blueSpawn: { classname: "info_player_teamspawn", props: { TeamNum: "3" } },
    redFlag: { classname: "item_teamflag", props: { TeamNum: "2" } },
    blueFlag: { classname: "item_teamflag", props: { TeamNum: "3" } },
    controlPoint: { classname: "team_control_point" },
    health: "item_healthkit_medium", healthSmall: "item_healthkit_small",
    ammo: "item_ammopack_medium", ammoSmall: "item_ammopack_small",
    weapons: [],
  },
};
