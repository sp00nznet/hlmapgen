// GoldSrc Valve 220 .map format writer
// Brush face syntax: ( x y z ) ( x y z ) ( x y z ) TEXTURE [ Ux Uy Uz Uoff ] [ Vx Vy Vz Voff ] rot scaleX scaleY

class GoldSrcWriter {
  constructor(gameConfig) {
    this.config = gameConfig;
    this.nullTex = "NULL";
    this.triggerTex = "AAATRIGGER";
    this.skyTex = "SKY";
  }

  // UV axes for axis-aligned box faces
  static UV = {
    top:    { u: [1, 0, 0], v: [0, -1, 0] },
    bottom: { u: [1, 0, 0], v: [0, -1, 0] },
    north:  { u: [-1, 0, 0], v: [0, 0, -1] },
    south:  { u: [1, 0, 0], v: [0, 0, -1] },
    east:   { u: [0, -1, 0], v: [0, 0, -1] },
    west:   { u: [0, 1, 0], v: [0, 0, -1] },
  };

  face(p1, p2, p3, tex, uvDir) {
    const uv = GoldSrcWriter.UV[uvDir] || GoldSrcWriter.UV.top;
    return `( ${p1.join(" ")} ) ( ${p2.join(" ")} ) ( ${p3.join(" ")} ) ${tex} [ ${uv.u.join(" ")} 0 ] [ ${uv.v.join(" ")} 0 ] 0 1 1\n`;
  }

  block(x1, y1, z1, x2, y2, z2, faceTex) {
    const n = this.nullTex;
    const t = typeof faceTex === "string"
      ? { top: faceTex, bottom: faceTex, north: faceTex, south: faceTex, east: faceTex, west: faceTex }
      : { top: n, bottom: n, north: n, south: n, east: n, west: n, ...faceTex };

    let out = "{\n";
    out += this.face([x1, y1, z1], [x2, y2, z1], [x1, y2, z1], t.bottom, "bottom");
    out += this.face([x1, y1, z2], [x1, y2, z2], [x2, y2, z2], t.top, "top");
    out += this.face([x1, y1, z1], [x1, y1, z2], [x2, y1, z1], t.south, "south");
    out += this.face([x1, y2, z1], [x2, y2, z1], [x2, y2, z2], t.north, "north");
    out += this.face([x1, y1, z1], [x1, y2, z1], [x1, y1, z2], t.west, "west");
    out += this.face([x2, y1, z1], [x2, y1, z2], [x2, y2, z1], t.east, "east");
    out += "}\n";
    return out;
  }

  sealingBox(x1, y1, z1, x2, y2, z2, tex, thick) {
    const T = thick || 64;
    let out = "";
    out += this.block(x1 - T, y1 - T, z1 - T, x2 + T, y2 + T, z1, tex);
    out += this.block(x1 - T, y1 - T, z2, x2 + T, y2 + T, z2 + T, tex);
    out += this.block(x1 - T, y1 - T, z1 - T, x2 + T, y1, z2 + T, tex);
    out += this.block(x1 - T, y2, z1 - T, x2 + T, y2 + T, z2 + T, tex);
    out += this.block(x1 - T, y1 - T, z1 - T, x1, y2 + T, z2 + T, tex);
    out += this.block(x2, y1 - T, z1 - T, x2 + T, y2 + T, z2 + T, tex);
    return out;
  }

  worldspawnOpen(message) {
    const props = this.config.worldspawnProperties || {};
    let out = `// entity 0\n{\n"classname" "worldspawn"\n"message" "${message || "hlmapgen"}"\n"mapversion" "220"\n`;
    for (const [k, v] of Object.entries(props)) {
      out += `"${k}" "${v}"\n`;
    }
    return out;
  }

  worldspawnClose() { return "}\n"; }

  pointEntity(entNum, classname, origin, props) {
    let out = `// entity ${entNum}\n{\n"classname" "${classname}"\n"origin" "${origin.join(" ")}"\n`;
    if (props) for (const [k, v] of Object.entries(props)) out += `"${k}" "${v}"\n`;
    out += "}\n";
    return out;
  }

  brushEntity(entNum, classname, brushText, props) {
    let out = `// entity ${entNum}\n{\n"classname" "${classname}"\n`;
    if (props) for (const [k, v] of Object.entries(props)) out += `"${k}" "${v}"\n`;
    out += brushText;
    out += "}\n";
    return out;
  }

  triggerBlock(x1, y1, z1, x2, y2, z2) {
    return this.block(x1, y1, z1, x2, y2, z2, this.triggerTex);
  }

  lightEntity(entNum, x, y, z, intensity, r, g, b) {
    return this.pointEntity(entNum, "light", [x, y, z], {
      "_light": `${r || 255} ${g || 255} ${b || 240} ${intensity}`,
    });
  }
}

module.exports = { GoldSrcWriter };
