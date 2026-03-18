// Source Engine .vmf format writer
// KeyValue tree with auto-incrementing IDs

class SourceWriter {
  constructor(gameConfig) {
    this.config = gameConfig;
    this.nextId = 1;
    this.nodrawMat = "TOOLS/TOOLSNODRAW";
    this.triggerMat = "TOOLS/TOOLSTRIGGER";
    this.skyMat = "TOOLS/TOOLSSKYBOX";
  }

  id() { return this.nextId++; }

  // UV axes for axis-aligned box faces (same math as GoldSrc)
  static UV = {
    top:    { u: "[1 0 0 0]", v: "[0 -1 0 0]" },
    bottom: { u: "[1 0 0 0]", v: "[0 -1 0 0]" },
    north:  { u: "[-1 0 0 0]", v: "[0 0 -1 0]" },
    south:  { u: "[1 0 0 0]", v: "[0 0 -1 0]" },
    east:   { u: "[0 -1 0 0]", v: "[0 0 -1 0]" },
    west:   { u: "[0 1 0 0]", v: "[0 0 -1 0]" },
  };

  side(p1, p2, p3, material, uvDir) {
    const uv = SourceWriter.UV[uvDir] || SourceWriter.UV.top;
    const sid = this.id();
    return `\t\tside\n\t\t{\n\t\t\t"id" "${sid}"\n\t\t\t"plane" "(${p1.join(" ")}) (${p2.join(" ")}) (${p3.join(" ")})"\n\t\t\t"material" "${material}"\n\t\t\t"uaxis" "${uv.u} 0.25"\n\t\t\t"vaxis" "${uv.v} 0.25"\n\t\t\t"rotation" "0"\n\t\t\t"lightmapscale" "16"\n\t\t\t"smoothing_groups" "0"\n\t\t}\n`;
  }

  solidBlock(x1, y1, z1, x2, y2, z2, faceMat) {
    const n = this.nodrawMat;
    const m = typeof faceMat === "string"
      ? { top: faceMat, bottom: faceMat, north: faceMat, south: faceMat, east: faceMat, west: faceMat }
      : { top: n, bottom: n, north: n, south: n, east: n, west: n, ...faceMat };

    const sid = this.id();
    let out = `\tsolid\n\t{\n\t\t"id" "${sid}"\n`;
    out += this.side([x1, y1, z1], [x2, y2, z1], [x1, y2, z1], m.bottom, "bottom");
    out += this.side([x1, y1, z2], [x1, y2, z2], [x2, y2, z2], m.top, "top");
    out += this.side([x1, y1, z1], [x1, y1, z2], [x2, y1, z1], m.south, "south");
    out += this.side([x1, y2, z1], [x2, y2, z1], [x2, y2, z2], m.north, "north");
    out += this.side([x1, y1, z1], [x1, y2, z1], [x1, y1, z2], m.west, "west");
    out += this.side([x2, y1, z1], [x2, y1, z2], [x2, y2, z1], m.east, "east");
    out += "\t}\n";
    return out;
  }

  sealingBox(x1, y1, z1, x2, y2, z2, mat, thick) {
    const T = thick || 64;
    let out = "";
    out += this.solidBlock(x1 - T, y1 - T, z1 - T, x2 + T, y2 + T, z1, mat);
    out += this.solidBlock(x1 - T, y1 - T, z2, x2 + T, y2 + T, z2 + T, mat);
    out += this.solidBlock(x1 - T, y1 - T, z1 - T, x2 + T, y1, z2 + T, mat);
    out += this.solidBlock(x1 - T, y2, z1 - T, x2 + T, y2 + T, z2 + T, mat);
    out += this.solidBlock(x1 - T, y1 - T, z1 - T, x1, y2 + T, z2 + T, mat);
    out += this.solidBlock(x2, y1 - T, z1 - T, x2 + T, y2 + T, z2 + T, mat);
    return out;
  }

  versionInfo() {
    return `versioninfo\n{\n\t"editorversion" "400"\n\t"editorbuild" "0"\n\t"mapversion" "1"\n\t"formatversion" "100"\n\t"prefab" "0"\n}\n`;
  }

  viewSettings() {
    return `viewsettings\n{\n\t"bSnapToGrid" "1"\n\t"bShowGrid" "1"\n\t"nGridSpacing" "64"\n}\n`;
  }

  worldOpen(message) {
    const eid = this.id();
    let out = `world\n{\n\t"id" "${eid}"\n\t"mapversion" "1"\n\t"classname" "worldspawn"\n\t"message" "${message || "hlmapgen"}"\n`;
    const props = this.config.worldspawnProperties || {};
    for (const [k, v] of Object.entries(props)) out += `\t"${k}" "${v}"\n`;
    return out;
  }

  worldClose() { return "}\n"; }

  pointEntity(classname, origin, props) {
    const eid = this.id();
    let out = `entity\n{\n\t"id" "${eid}"\n\t"classname" "${classname}"\n\t"origin" "${origin.join(" ")}"\n`;
    if (props) for (const [k, v] of Object.entries(props)) out += `\t"${k}" "${v}"\n`;
    out += "}\n";
    return out;
  }

  brushEntity(classname, solidText, props) {
    const eid = this.id();
    let out = `entity\n{\n\t"id" "${eid}"\n\t"classname" "${classname}"\n`;
    if (props) for (const [k, v] of Object.entries(props)) out += `\t"${k}" "${v}"\n`;
    out += solidText;
    out += "}\n";
    return out;
  }

  triggerBlock(x1, y1, z1, x2, y2, z2) {
    return this.solidBlock(x1, y1, z1, x2, y2, z2, this.triggerMat);
  }

  lightEntity(x, y, z, intensity, r, g, b) {
    return this.pointEntity("light", [x, y, z], {
      "_light": `${r || 255} ${g || 255} ${b || 240} ${intensity}`,
      "_lightHDR": "-1 -1 -1 1",
    });
  }

  lightEnvironment(x, y, z, intensity, pitch) {
    return this.pointEntity("light_environment", [x, y, z], {
      "_light": `255 255 240 ${intensity}`,
      "_ambient": "80 80 100 50",
      "angles": `${pitch || -60} 0 0`,
      "pitch": `${pitch || -60}`,
      "SunSpreadAngle": "5",
    });
  }

  fileHeader() {
    return this.versionInfo() + this.viewSettings();
  }
}

module.exports = { SourceWriter };
