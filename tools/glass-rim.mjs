#!/usr/bin/env node
// Draw the rims of polished glass pieces as 9-slice PNG pictures for border-image, from a spec.
// Usage: tools/glass-rim.mjs SPEC.json OUT_FOLDER [NAME ...]
//
// Polished glass shows its edge as hard, thin lines. For every pixel: how deep it is inside the outline and which way the
// edge faces there. The spec gives, for eight directions (right, then clockwise), how strong the bright line, the dark
// refraction line and the second line of the thickness are, and the crescents of light that sit in the curve.
// The straight parts can fade towards their middle, so they can be stretched.
// A rim with "circle" is one round picture. A piece with "cast" is not a rim but what clear glass does to the wall
// behind it: a soft ring of shadow along the outline, and thin streaks of light that the rim gathers.
// Its picture is larger than the piece by "out" (border-image-outset). Prints the border-image slices.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const [specFile, out, ...names] = process.argv.slice(2);
const stop = (m) => { console.error(`glass-rim: ${m}`); process.exit(1); };
if (!specFile || !out) stop("usage: glass-rim.mjs SPEC.json OUT_FOLDER [NAME ...]");
let spec;
try { spec = JSON.parse(readFileSync(specFile, "utf8")); } catch (e) { stop(e.message); }
for (const n of names) if (!spec.rims[n]) stop(`no rim "${n}" in ${specFile}`);
mkdirSync(out, { recursive: true });


const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(w, h, rgba) {
  const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length); b.write(type, 4, "latin1"); data.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 1; for (let x = 0; x < w * 4; x++) raw[y * (w * 4 + 1) + 1 + x] = rgba[y * w * 4 + x] - (x > 3 ? rgba[y * w * 4 + x - 4] : 0); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// A value for any direction from eight: right, lower right, bottom, lower left, left, upper left, top, upper right
function around(eight, angle) {
  const p = ((angle / (Math.PI / 4)) % 8 + 8) % 8, i = Math.floor(p), t = p - i, s = t * t * (3 - 2 * t);
  const a = eight[i], b = eight[(i + 1) % 8];
  return Array.isArray(a) ? a.map((v, k) => v + (b[k] - v) * s) : a + (b - a) * s;
}
// A line with hard edges: 1 where |x - middle| < half, smoothed over one pixel of the picture
const hard = (x, middle, half, k) => Math.min(1, Math.max(0, (half - Math.abs(x - middle)) * k + .5));
const over = (...list) => 1 - list.reduce((rest, a) => rest * (1 - Math.min(1, Math.max(0, a))), 1);

// Crescents that follow the curve. "at": the corner they start from (0 lower right, 2 lower left, 4 upper left, 6 upper right),
// "from" and "to": how far they reach along the outline, "deep": how far inside, "thick": at their widest. All in px.
const crescents = (list, d, way, soft, k) => over(...(list ?? []).map((c) => {
  const s = way(c.at), t = (s - c.from) / (c.to - c.from);
  if (t <= 0 || t >= 1) return 0;
  const half = c.thick / 2 * Math.sin(Math.PI * t ** (c.lean ?? 1)) ** .7;
  return c.alpha * (soft ? Math.exp(-(((d - c.deep) / (half + soft)) ** 2)) * Math.sin(Math.PI * t) ** 2 : hard(d, c.deep, half, k) * Math.min(1, half * 4));
}));

function draw(r) {
  const k = spec.scale, mid = r.circle ? 0 : r.middle ?? 24;       // sizes in the spec are CSS px
  const out = r.cast?.out ?? 0, R = r.radius;
  const [sv, sh] = r.circle ? [R + out, R + out] : r.slice.map((v) => v + out);
  const w = 2 * sh + mid, h = 2 * sv + mid, W = w * k, H = h * k, px = Buffer.alloc(W * H * 4);
  const L = { ...spec.light, ...r.light };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x + .5) / k, Y = (y + .5) / k, cx = w / 2, cy = h / 2;
    const qx = Math.abs(X - cx) - (cx - out - R), qy = Math.abs(Y - cy) - (cy - out - R);
    const round = qx > 0 && qy > 0, d = R - (round ? Math.hypot(qx, qy) : Math.max(qx, qy));
    if (d < -1 - out) continue;
    const sx = Math.sign(X - cx) || 1, sy = Math.sign(Y - cy) || 1;
    const angle = Math.atan2(round ? sy * qy : qy >= qx ? sy : 0, round ? sx * qx : qx > qy ? sx : 0);
    // Distance along the outline from the middle of a corner, clockwise; Infinity when nearer to another corner
    const mine = sx > 0 ? (sy > 0 ? 0 : 6) : sy > 0 ? 2 : 4;
    const way = (corner) => {
      if (corner !== mine) return Infinity;
      if (round) { const turn = angle - corner * Math.PI / 4 - Math.PI / 4; return (((turn + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * R; }
      const past = R * Math.PI / 4 + (qy >= qx ? -qx : -qy), flat = qy >= qx;
      return (flat === (corner === 0 || corner === 4) ? 1 : -1) * past;
    };
    // Along the straight part that is stretched: 1 at its ends, less in the middle
    const along = round || r.circle ? 0 : qy >= qx ? (X - sh) / mid : (Y - sv) / mid;
    const fade = along > 0 && along < 1 ? 1 - (qy >= qx ? L.fadeAcross : L.fadeDown) * Math.sin(Math.PI * along) ** 2 : 1;
    const f = (table) => around(table, angle), o = (y * W + x) * 4;
    let light, dark, cover = 1, c = [255, 255, 255];
    if (r.cast) {
      const { cast } = r, end = Math.min(1, Math.max(0, (d + out) / (out * .5)));  // nothing left at the edge of the picture
      dark = f(cast.shadow) * Math.exp(-((d / (d > 0 ? cast.inside : cast.outside)) ** 2)) * end;
      light = crescents(cast.glints, d, way, cast.soft, k) * end;
    } else {
      const t = r.thick, n = L.width;
      light = over(hard(d, n / 2, n / 2, k) * f(L.line) * fade, hard(d, t, .4 * n, k) * f(L.inner) * fade, d < t ? f(L.band) * fade : 0, crescents(r.glints, d, way, 0, k));
      dark = over(hard(d, n * 1.35, .42 * n, k) * f(L.dark) * (.5 + .5 * fade), hard(d, t - .75 * n, .3 * n, k) * f(L.dark) * .45 * fade);
      cover = Math.min(1, Math.max(0, d * k + .5));
      if (L.colours) c = f(L.colours);
    }
    const a = light + dark * (1 - light);
    if (a > 0) for (let i = 0; i < 3; i++) px[o + i] = Math.round((c[i] * light + L.shade[i] * dark * (1 - light)) / a);
    px[o + 3] = Math.round(a * cover * 255);
  }
  return { png: png(W, H, px), slice: `${sv * k} ${sh * k}` + (out ? `, outset ${out}px` : "") };
}
for (const [name, r] of Object.entries(spec.rims)) {
  if (names.length && !names.includes(name)) continue;
  const made = draw(r), file = join(out, `${name}.png`);
  writeFileSync(file, made.png);
  console.log(`${file}: ${Math.round(made.png.length / 1024)} KB, slice ${made.slice}`);
}
