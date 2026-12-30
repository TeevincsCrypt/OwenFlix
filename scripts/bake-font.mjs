// Converts Unbounded (SIL OFL) into the glyph JSON three.js extrudes, keeping only the characters used.
import fs from 'node:fs';
import wawoff2 from 'wawoff2';
import paper from 'paper/dist/paper-core.js';
import * as opentype from 'opentype.js';
const ot = opentype.parse ? opentype : opentype.default;
paper.setup(new paper.Size(1, 1));
const dir = 'node_modules/@fontsource/unbounded/files/';
const chars = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,%+&- ₦'];
const glyphs = {};
let base;
for (const sub of ['latin', 'latin-ext', 'extra']) {
  const f = `${dir}unbounded-${sub}-800-normal.woff2`;
  if (!fs.existsSync(f)) continue;
  const b = Buffer.from(await wawoff2.decompress(fs.readFileSync(f)));
  const font = ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  base ??= font;
  const s = 1000 / font.unitsPerEm, r = (v) => Math.round(v * s);
  for (const c of chars) {
    if (glyphs[c]) continue;
    const g = font.charToGlyph(c);
    if (!g || g.index === 0) continue;
    // Unbounded draws strokes that overlap themselves; unite() resolves them so they can be triangulated.
    let o = '';
    const d = g.path.commands.map((k) => ({ M: `M${k.x} ${k.y}`, L: `L${k.x} ${k.y}`, Q: `Q${k.x1} ${k.y1} ${k.x} ${k.y}`, C: `C${k.x1} ${k.y1} ${k.x2} ${k.y2} ${k.x} ${k.y}`, Z: 'Z' })[k.type]).join('');
    if (d) {
      const shape = new paper.CompoundPath({ pathData: d, fillRule: 'nonzero', insert: false }).unite(undefined, { insert: false });
      for (const path of shape.children ?? [shape]) {
        const P = path.firstSegment.point; o += `m ${r(P.x)} ${r(P.y)} `;
        for (const cv of path.curves) {
          const e = cv.point2, h1 = cv.point1.add(cv.handle1), h2 = e.add(cv.handle2);
          o += cv.isStraight() ? `l ${r(e.x)} ${r(e.y)} ` : `b ${r(e.x)} ${r(e.y)} ${r(h1.x)} ${r(h1.y)} ${r(h2.x)} ${r(h2.y)} `;
        }
      }
    }
    glyphs[c] = { ha: r(g.advanceWidth), x_min: r(g.xMin ?? 0), x_max: r(g.xMax ?? 0), o };
  }
}
console.log('missing:', chars.filter((c) => !glyphs[c]));
fs.writeFileSync('src/engine/font.json', JSON.stringify({
  glyphs, familyName: 'Unbounded', ascender: 1000, descender: -250, underlinePosition: -100, underlineThickness: 50,
  boundingBox: { xMin: 0, xMax: 1000, yMin: -250, yMax: 1000 }, resolution: 1000, original_font_information: {},
}));
console.log('M', glyphs.M?.ha, 'naira', glyphs['₦']?.ha, fs.statSync('src/engine/font.json').size);
