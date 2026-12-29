#!/usr/bin/env node
// Make a tall, very condensed display font from upright strokes of an even weight with rounded corners.
// Usage: tools/narrow-font.mjs SPEC.json OUT.ttf [--css FILE ...]
//
// SPEC (see tools/specs/): { name, cap, stem, bar, round, inner, side, space, digit, glyphs, same }. 1000 units to the em, y up, baseline 0.
//   cap: height of the capitals. stem, bar: weight of upright and level strokes. round, inner: corner outside and inside. side: room beside a glyph
//   glyphs: { CHARACTER: [part, ...] }. Parts may overlap:
//     ["s", x, y, x, y, ...]          stroke along this centre line, which only goes up, down or sideways. Its corners are round, its ends flat
//     ["o", x0, y0, x1, y1, corners]  ring that fills this box. corners: "r" rounds only the right side; all four without it
//     ["r", x0, y0, x1, y1]           rectangle
//     ["d", x0, y0, x1, y1, w]        slanted stroke, w wide, cut level. x0 and x1 are its left edge
//     ["p", x, y, x, y, ...]          polygon
//   digit: every digit gets this width, so that columns of numbers line up. same: { CHARACTER: CHARACTER } shares a glyph
// Small letters show the capitals, so text in the page keeps its normal case. Capitals are centred on the line at any line height.
// --css: also puts the font, as a data URI, between "/* font */" and "/* end font */" in each FILE (CSS, or an SVG with a <style>).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { writeFont } from "./lib/ttf.mjs";

const args = process.argv.slice(2), css = args.includes("--css") ? args.splice(args.indexOf("--css")).slice(1) : [];
const [specFile, out] = args;
const stop = (msg) => { console.error(`narrow-font: ${msg}`); process.exit(1); };
if (!out) stop("usage: narrow-font.mjs SPEC.json OUT.ttf [--css FILE ...]");
for (const f of [specFile, ...css]) if (!existsSync(f)) stop(`no such file: ${f}`);
let spec;
try { spec = JSON.parse(readFileSync(specFile, "utf8")); } catch (e) { stop(`${specFile}: ${e.message}`); }

const area = (c) => c.reduce((s, p, i) => { const q = c[(i + 1) % c.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const outside = (c) => (area(c) < 0 ? c : c.reverse()), hole = (c) => (area(c) > 0 ? c : c.reverse());
const box = (x0, y0, x1, y1, r, which = "lr") => {
  r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
  const c = [], at = (x, y, side, ax, ay, bx, by) => (which.includes(side) && r > 0 ? c.push([x + ax * r, y + ay * r, 1], [x, y, 0], [x + bx * r, y + by * r, 1]) : c.push([x, y, 1]));
  at(x0, y0, "l", 1, 0, 0, 1); at(x0, y1, "l", 0, -1, 1, 0); at(x1, y1, "r", -1, 0, 0, -1); at(x1, y0, "r", 0, 1, -1, 0);
  return c;
};
function part([kind, ...n]) {
  if (kind === "r") return [outside(box(...n, 0))];
  if (kind === "o") { const [x0, y0, x1, y1, which] = n; return [outside(box(x0, y0, x1, y1, spec.round, which)), hole(box(x0 + spec.stem, y0 + spec.bar, x1 - spec.stem, y1 - spec.bar, spec.inner, which))]; }
  if (kind === "d") { const [x0, y0, x1, y1, w] = n; return [outside([[x0, y0, 1], [x1, y1, 1], [x1 + w, y1, 1], [x0 + w, y0, 1]])]; }
  if (kind === "p") return [outside(n.reduce((a, v, i) => (i % 2 ? a.at(-1).push(v, 1) : a.push([v]), a), []))];
  if (kind !== "s") stop(`no such part: ${kind}`);
  const p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]);
  const dir = p.slice(1).map((q, i) => { const dx = Math.sign(q[0] - p[i][0]), dy = Math.sign(q[1] - p[i][1]); if (dx && dy || !dx && !dy) stop(`not upright or level: ${JSON.stringify(n)}`); return [dx, dy]; });
  const side = (s) => p.flatMap(([x, y], i) => {
    const a = dir[i - 1], b = dir[i], off = (d) => [-d[1] * s * spec.stem / 2, d[0] * s * spec.bar / 2];
    if (!a || !b) { const o = off(a || b); return [[x + o[0], y + o[1], 1]]; }
    const o = off(a), q = off(b), cx = x + o[0] + q[0], cy = y + o[1] + q[1], turn = a[0] * b[1] - a[1] * b[0];
    const r = turn * s > 0 ? spec.inner : spec.round;             // the side it turns to is the inside
    return [[cx - a[0] * r, cy - a[1] * r, 1], [cx, cy, 0], [cx + b[0] * r, cy + b[1] * r, 1]];
  });
  return [outside([...side(1), ...side(-1).reverse()])];
}
const glyph = (char, parts) => {
  const all = parts.flatMap(part), xs = all.flat().map((p) => p[0]), left = Math.min(...xs), wide = Math.max(...xs) - left;
  const advance = /\d/.test(char) ? spec.digit : wide + 2 * spec.side, shift = (advance - wide) / 2 - left;
  return { contours: all.map((c) => c.map(([x, y, on]) => [Math.round(x + shift), Math.round(y), on])), advance: Math.round(advance) };
};

const glyphs = [{ contours: [outside(box(40, 0, 260, spec.cap, 0)), hole(box(80, 40, 220, spec.cap - 40, 0))], advance: 300 }, { contours: [], advance: spec.space }];
const map = new Map([[32, 1], [160, 1]]);
for (const [c, parts] of Object.entries(spec.glyphs)) {
  map.set(c.codePointAt(0), glyphs.length);
  if (/[A-Z]/.test(c)) map.set(c.toLowerCase().codePointAt(0), glyphs.length);
  glyphs.push(glyph(c, parts));
}
for (const [c, as] of Object.entries(spec.same || {})) map.set(c.codePointAt(0), map.get(as.codePointAt(0)) ?? stop(`no glyph for ${as}`));
const down = 170, font = writeFont({ name: spec.name, glyphs, map, up: spec.cap + down, down, cap: spec.cap });
writeFileSync(out, font);
console.log(`${out}: ${glyphs.length} glyphs, ${(font.length / 1024).toFixed(1)} KB`);
for (const f of css) {
  const text = readFileSync(f, "utf8"), next = text.replace(/\/\* font \*\/[\s\S]*?\/\* end font \*\//, () => `/* font */ @font-face { font-family: "${spec.name}"; src: url("data:font/ttf;base64,${font.toString("base64")}"); } /* end font */`);
  if (!/\/\* font \*\//.test(text)) stop(`${f} has no /* font */ mark`);
  writeFileSync(f, next);
  console.log(`${f}: font put in`);
}
