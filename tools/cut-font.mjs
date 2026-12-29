#!/usr/bin/env node
// Make a font of letters that look cut from paper with scissors: wedge strokes with slanted ends, each letter leaning its own way.
// Usage: tools/cut-font.mjs SPEC.json OUT.ttf
//
// SPEC (see tools/specs/): { name, seed, cap, small, lean, ends, space, gap, glyphs, small_glyphs, letters, letter_gap, marks }. 1000 units to the em, y up, baseline 0.
//   glyphs: { CHARACTER: [stroke, ...] }. Strokes may overlap:
//     ["l", x, y, w, x, y, w]            straight wedge, w wide at each end. Ends are cut level (or upright, for a bar), a little slanted
//     ["c", x, y, w, x, y, w, ...]       curve through these points, w wide at each
//     ["o", x, y, rx, ry, x, y, rx, ry]  ring: outer and inner ellipse. Leave out the inner one for a dot
//     ["p", x, y, x, y, ...]             polygon
//   lean: most degrees that a letter leans; ends: most units that a cut slants; space: width of a space; gap: room beside a letter
// Small letters are the capitals at "small" times the size, unless small_glyphs draws them. Each is cut twice, with another lean and
// another taper, and the font alternates the cuts within a word (OpenType calt), so that double letters are not twins.
//   letters: a script without capitals, such as Hebrew: drawn at their own size, and cut twice like the small letters;
//   letter_gap: room beside them
//   marks: its punctuation, cut once
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [specFile, out] = process.argv.slice(2);
const stop = (msg) => { console.error(`cut-font: ${msg}`); process.exit(1); };
if (!out) stop("usage: cut-font.mjs SPEC.json OUT.ttf");
if (!existsSync(specFile)) stop(`no such file: ${specFile}`);
let spec;
try { spec = JSON.parse(readFileSync(specFile, "utf8")); } catch (e) { stop(`${specFile}: ${e.message}`); }

const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619), 2166136261 ^ spec.seed);

/* Strokes to outlines. A point is [x, y, on the curve?] */
function outline(s, rnd, flip) {
  const [kind, ...n] = s, cut = () => (rnd() * 2 - 1) * spec.ends;
  if (n.some((v) => typeof v !== "number")) stop(`not a number in ${JSON.stringify(s)}`);
  if (kind === "p") return [n.reduce((a, v, i) => (i % 2 ? a.at(-1).push(v, 1) : a.push([v]), a), [])];
  if (kind === "l") {
    let [x0, y0, w0, x1, y1, w1] = n;
    const a = cut(), b = cut();
    if (Math.abs(y1 - y0) >= Math.abs(x1 - x0)) {
      if (flip) [w0, w1] = [w0 * .45 + w1 * .55, w1 * .45 + w0 * .55];
      return [[[x0 - w0 / 2, y0 + a, 1], [x0 + w0 / 2, y0 - a, 1], [x1 + w1 / 2, y1 + b, 1], [x1 - w1 / 2, y1 - b, 1]]];
    }
    return [[[x0 + a, y0 - w0 / 2, 1], [x1 + b, y1 - w1 / 2, 1], [x1 - b, y1 + w1 / 2, 1], [x0 - a, y0 + w0 / 2, 1]]];
  }
  if (kind === "o") {
    const ring = (x, y, rx, ry) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + .2, k = 1.0824 * (1 + (rnd() - .5) * .05); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, 0]; });
    return [ring(...n), ...(n.length > 4 ? [ring(...n.slice(4)).map((p) => p)] : [])];
  }
  if (kind !== "c") stop(`no such stroke: ${kind}`);
  const p = []; for (let i = 0; i < n.length; i += 3) p.push(n.slice(i, i + 3));
  const mid = []; // Catmull-Rom through the points, widths too
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 4; k++) {
    const t = k / 4, a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    mid.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  mid.push(p.at(-1));
  const side = (sign) => mid.map(([x, y, w], i) => {
    const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, end = i === 0 || i === mid.length - 1;
    const c = end ? sign * cut() * 1.2 : 0;
    return [x - (b[1] - a[1]) / l * w / 2 * sign + (b[0] - a[0]) / l * c, y + (b[0] - a[0]) / l * w / 2 * sign + (b[1] - a[1]) / l * c, end ? 1 : 0];
  });
  return [[...side(1), ...side(-1).reverse()]];
}
const area = (c) => c.reduce((s, p, i) => { const q = c[(i + 1) % c.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

function glyph(char, strokes, { size = 1, cutNo = 0, gap = spec.gap }) {
  const rnd = random(hash(char + cutNo)), flip = cutNo === 1;
  let all = strokes.flatMap((s) => outline(s, rnd, flip).map((c, i) => (area(c) < 0) === (i === 0) ? c : c.reverse())); // outside clockwise, holes the other way
  const calm = /[\p{L}0-9]/u.test(char) ? 1 : 0;
  const lean = (cutNo % 2 ? -1 : 1) * (hash(char) & 8 ? 1 : -1) * (.45 + rnd() * .55) * spec.lean * calm * Math.PI / 180, wide = size * (1 + (rnd() - .5) * .1 * calm), up = (rnd() - .5) * 34 * calm;
  const xs = all.flat().map((p) => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = spec.cap / 2;
  all = all.map((c) => c.map(([x, y, on]) => { const X = (x - cx) * wide, Y = (y - cy) * size; return [X * Math.cos(lean) - Y * Math.sin(lean), X * Math.sin(lean) + Y * Math.cos(lean) + cy * size + up, on]; }));
  const left = Math.min(...all.flat().map((p) => p[0]));
  all = all.map((c) => c.map(([x, y, on]) => [Math.round(x - left + gap), Math.round(y), on]));
  return { contours: all, advance: Math.max(...all.flat().map((p) => p[0])) + gap };
}

const list = [{ contours: [[[60, 0, 1], [60, 700, 1], [360, 700, 1], [360, 0, 1]]], advance: 420 }, { contours: [], advance: spec.space }], map = new Map([[32, 1], [160, 1]]), first = [], second = [];
for (const [c, s] of Object.entries(spec.glyphs)) { map.set(c.codePointAt(0), list.length); list.push(glyph(c, s, {})); }
for (let i = 97; i < 123; i++) {
  const c = String.fromCharCode(i), own = spec.small_glyphs?.[c], s = own || spec.glyphs[c.toUpperCase()];
  if (!s) stop(`no glyph for ${c}`);
  map.set(i, list.length); first.push(list.length); list.push(glyph(c, s, { size: own ? 1 : spec.small, cutNo: 1 }));
}
for (let i = 97; i < 123; i++) { const c = String.fromCharCode(i), own = spec.small_glyphs?.[c]; second.push(list.length); list.push(glyph(c, own || spec.glyphs[c.toUpperCase()], { size: (own ? 1 : spec.small) * 1.05, cutNo: 2 })); }
for (const [c, s] of Object.entries(spec.letters || {})) { map.set(c.codePointAt(0), list.length); first.push(list.length); list.push(glyph(c, s, { cutNo: 1, gap: spec.letter_gap })); second.push(list.length); list.push(glyph(c, s, { cutNo: 2, gap: spec.letter_gap })); }
for (const [c, s] of Object.entries(spec.marks || {})) { map.set(c.codePointAt(0), list.length); list.push(glyph(c, s, {})); }
const hebrew = [...map.keys()].some((c) => c >= 0x5d0 && c <= 0x5ea);

/* The TrueType file */
const u16 = (...v) => Buffer.concat(v.map((x) => { const b = Buffer.alloc(2); b.writeUInt16BE(x & 0xffff); return b; }));
const u32 = (...v) => Buffer.concat(v.map((x) => { const b = Buffer.alloc(4); b.writeUInt32BE(x >>> 0); return b; }));
const boxOf = (g) => { const p = g.contours.flat(); return p.length ? [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))] : [0, 0, 0, 0]; };
const glyf = list.map((g) => {
  if (!g.contours.length) return Buffer.alloc(0);
  let end = -1, x = 0, y = 0; const points = g.contours.flat(), dx = [], dy = [];
  for (const p of points) { dx.push(p[0] - x); dy.push(p[1] - y); [x, y] = p; }
  const b = Buffer.concat([u16(g.contours.length, ...boxOf(g)), u16(...g.contours.map((c) => (end += c.length))), u16(0), Buffer.from(points.map((p, i) => p[2] | (i ? 0 : 0x40))), u16(...dx), u16(...dy)]);
  return Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]);
});
const loca = [0]; glyf.forEach((g) => loca.push(loca.at(-1) + g.length));
const boxes = list.map(boxOf), all = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...boxes.map((b) => b[i]))), wide = Math.max(...list.map((g) => g.advance));
const codes = [...map].sort((a, b) => a[0] - b[0]), n = codes.length + 1;
const ends = u16(...codes.map((c) => c[0]), 0xffff), delta = u16(...codes.map((c) => c[1] - c[0]), 1), half = 2 ** Math.floor(Math.log2(n)) * 2;
const sub = Buffer.concat([u16(half, Math.log2(half / 2), n * 2 - half), ends, u16(0), ends, delta, u16(...Array(n).fill(0))]);
const cmap = Buffer.concat([u16(0, 1, 3, 1), u32(12), u16(4, sub.length + 8, 0, n * 2), sub]);
const text = (s) => Buffer.from(s, "utf16le").swap16();
const names = [[1, spec.name], [2, "Regular"], [3, `${spec.name} 1.0`], [4, spec.name], [5, "Version 1.0"], [6, spec.name.replace(/\W/g, "")]];
let at = 0; const strings = names.map(([, s]) => text(s));
const name = Buffer.concat([u16(0, names.length, 6 + 12 * names.length), ...names.map(([id], i) => { const r = u16(3, 1, 0x409, id, strings[i].length, at); at += strings[i].length; return r; }), ...strings]);
const up = 860, down = 200;
// calt: a small letter of the first cut, after one of the first cut, becomes the second cut
const cover = (g) => u16(1, g.length, ...g);
const single = Buffer.concat([u16(2, 6 + second.length * 2, second.length, ...second), cover(first)]);
const chain = Buffer.concat([u16(3, 1, 18, 1, 18, 0, 1, 0, 1), cover(first)]);
const lookups = Buffer.concat([u16(2, 6, 14 + chain.length), u16(6, 0, 1, 8), chain, u16(1, 0, 1, 8), single]);
// The same feature for every script. The letters come in reading order, so it also works from right to left
const scripts = u16(3, 0x4446, 0x4c54, 20, 0x6865, 0x6272, 20, 0x6c61, 0x746e, 20, 4, 0, 0, 0xffff, 1, 0), features = u16(1, 0x6361, 0x6c74, 8, 0, 1, 0);
const gsub = Buffer.concat([u16(1, 0, 10, 10 + scripts.length, 10 + scripts.length + features.length), scripts, features, lookups]);
const tables = {
  GSUB: gsub,
  "OS/2": Buffer.concat([u16(4, 480, 700, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0), Buffer.alloc(10), u32(hebrew ? 0x801 : 1, 0, 0, 0), Buffer.from("NONE"), u16(0x40, 32, codes.at(-1)[0], up, -down, 0, up, down), u32(hebrew ? 0x21 : 1, 0), u16(Math.round(spec.cap * spec.small), spec.cap, 0, 32, 2)]),
  cmap, glyf: Buffer.concat(glyf),
  head: Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, 1000), Buffer.alloc(16), u16(...all, 0, 8, 2, 1, 0)]),
  hhea: Buffer.concat([u32(0x10000), u16(up, -down, 0, wide, 0, 0, all[2], 1, 0, 0, 0, 0, 0, 0, 0, list.length)]),
  hmtx: u16(...list.flatMap((g, i) => [g.advance, boxes[i][0]])),
  loca: u32(...loca),
  maxp: Buffer.concat([u32(0x10000), u16(list.length, Math.max(...list.map((g) => g.contours.flat().length)), Math.max(...list.map((g) => g.contours.length)), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)]),
  name, post: Buffer.concat([u32(0x30000, 0), u16(-100, 60), u32(0, 0, 0, 0, 0)]),
};
const sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + b.readUInt32BE(i)) >>> 0; return s; };
const tags = Object.keys(tables), k = 2 ** Math.floor(Math.log2(tags.length)) * 16;
let offset = 12 + 16 * tags.length; const directory = [], bodies = [];
for (const t of tags) { const b = tables[t], padded = Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); directory.push(Buffer.from(t), u32(sum(padded), offset, b.length)); bodies.push(padded); offset += padded.length; }
const font = Buffer.concat([u32(0x10000), u16(tags.length, k, Math.log2(k / 16), tags.length * 16 - k), ...directory, ...bodies]);
font.writeUInt32BE((0xb1b0afba - sum(font)) >>> 0, 12 + 16 * tags.length + tags.slice(0, tags.indexOf("head")).reduce((s, t) => s + Math.ceil(tables[t].length / 4) * 4, 0) + 8);
writeFileSync(out, font);
console.log(`${out}: ${list.length} glyphs, ${Math.round(font.length / 1024)} KB`);
