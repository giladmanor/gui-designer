// Writes a TrueType font. Contours are lists of [x, y, on the curve?], outside clockwise (y up), holes the other way.
// writeFont({ name, glyphs: [{ contours, advance }], map: Map(code point -> index), up, down, cap, weight }) returns a Buffer.
// Glyph 0 is the missing glyph. 1000 units to the em. Overlapping contours are allowed.
export function writeFont({ name, glyphs, map, up, down, cap, weight = 400 }) {
  const u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((x, i) => b.writeUInt16BE(x & 0xffff, i * 2)); return b; };
  const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };
  const padded = (b) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]);
  const boxOf = (g) => { const p = g.contours.flat(), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return p.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : [0, 0, 0, 0]; };
  const glyf = glyphs.map((g) => {
    if (!g.contours.length) return Buffer.alloc(0);
    let end = -1, x = 0, y = 0; const points = g.contours.flat(), dx = [], dy = [];
    for (const p of points) { dx.push(p[0] - x); dy.push(p[1] - y); [x, y] = p; }
    return padded(Buffer.concat([u16(g.contours.length, ...boxOf(g)), u16(...g.contours.map((c) => (end += c.length))), u16(0), Buffer.from(points.map((p, i) => (p[2] ? 1 : 0) | (i ? 0 : 0x40))), u16(...dx), u16(...dy)]));
  });
  const loca = [0]; glyf.forEach((g) => loca.push(loca.at(-1) + g.length));
  const boxes = glyphs.map(boxOf), all = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...boxes.map((b) => b[i])));
  const codes = [...map].sort((a, b) => a[0] - b[0]), n = codes.length + 1, half = 2 ** Math.floor(Math.log2(n)) * 2;
  const ends = u16(...codes.map((c) => c[0]), 0xffff), delta = u16(...codes.map((c) => c[1] - c[0]), 1);
  const sub = Buffer.concat([u16(half, Math.log2(half / 2), n * 2 - half), ends, u16(0), ends, delta, u16(...Array(n).fill(0))]);
  const names = [[1, name], [2, "Regular"], [3, `${name} 1.0`], [4, name], [5, "Version 1.0"], [6, name.replace(/\W/g, "")]];
  const strings = names.map(([, s]) => Buffer.from(s, "utf16le").swap16());
  let at = 0;
  const records = names.map(([id], i) => { const r = u16(3, 1, 0x409, id, strings[i].length, at); at += strings[i].length; return r; });
  const widest = Math.max(...glyphs.map((g) => g.advance));
  const tables = {
    "OS/2": Buffer.concat([u16(4, 480, weight, 3, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0), Buffer.alloc(10), u32(1, 0, 0, 0), Buffer.from("NONE"), u16(0x40, 32, codes.at(-1)[0], up, -down, 0, up, down), u32(1, 0), u16(cap, cap, 0, 32, 2)]),
    cmap: Buffer.concat([u16(0, 1, 3, 1), u32(12), u16(4, sub.length + 8, 0, n * 2), sub]),
    glyf: Buffer.concat(glyf),
    head: Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, 1000), Buffer.alloc(16), u16(...all, 0, 8, 2, 1, 0)]),
    hhea: Buffer.concat([u32(0x10000), u16(up, -down, 0, widest, 0, 0, all[2], 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length)]),
    hmtx: u16(...glyphs.flatMap((g, i) => [g.advance, boxes[i][0]])),
    loca: u32(...loca),
    maxp: Buffer.concat([u32(0x10000), u16(glyphs.length, Math.max(...glyphs.map((g) => g.contours.flat().length)), Math.max(...glyphs.map((g) => g.contours.length)), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)]),
    name: Buffer.concat([u16(0, names.length, 6 + 12 * names.length), ...records, ...strings]),
    post: Buffer.concat([u32(0x30000, 0), u16(-100, 60), u32(0, 0, 0, 0, 0)]),
  };
  const sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + b.readUInt32BE(i)) >>> 0; return s; };
  const tags = Object.keys(tables), k = 2 ** Math.floor(Math.log2(tags.length)) * 16;
  let offset = 12 + 16 * tags.length, headAt = 0; const directory = [], bodies = [];
  for (const t of tags) { const b = padded(tables[t]); if (t === "head") headAt = offset; directory.push(Buffer.from(t), u32(sum(b), offset, tables[t].length)); bodies.push(b); offset += b.length; }
  const font = Buffer.concat([u32(0x10000), u16(tags.length, k, Math.log2(k / 16), tags.length * 16 - k), ...directory, ...bodies]);
  font.writeUInt32BE((0xb1b0afba - sum(font)) >>> 0, headAt + 8);
  return font;
}
