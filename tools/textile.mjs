#!/usr/bin/env node
// Draw textile textures, strand by strand: pile, long fur, dyed fur and felt, and the fuzzy outline of a pad.
// Usage: tools/textile.mjs SPEC.json OUT_FOLDER [NAME ...]      NAME: make only these tiles or pads (the CSS keeps the others)
//
// SPEC (see tools/specs/): { seed, prefix, css, tiles, pads, icons, shapes }, the last four as { NAME: ... }. Lengths are CSS px; scale is
// the number of picture pixels for each of them.
//   tile  -> NAME.webp, seamless in both directions. Gray 128 is neutral. Lay the colour over it with background-blend-mode: hard-light: shade gets
//            more saturated and light gets paler, as in real fibre.
//            kind "fur", for pile (short) and long fur, in locks of tapering fibres: size [w, h], scale, over (drawn this many
//            times larger, then scaled down), length and width of a lock, pitch and rise (distance between locks, in widths),
//            fibres in a lock, fine (width of a fibre), angle, spread and turn (how far and how slowly the direction changes),
//            curl, gather { size, pull } (big locks that draw the small ones together), contrast, vary (between locks), soft
//            (0-1, less between fibres), lift (brighter), alpha, shadow (of a lock on the next), shuffle, quality;
//            dye: { ground, edge (size of the bays in a border), patches: [[x, y (0-1), radius, colour], ...] } bakes colours in
//            kind "felt": size, scale, curl (length of a crease), cover, contrast, quality
//   pad   -> NAME-light.svg, the light on the rolled-over rim, and in the CSS file --PREFIX-mask-NAME, its fuzzy outline.
//            Both are nine-slice SVG pictures: use them at 100% 100% on a box that is "fringe" larger on every side.
//            radius, rim (width of the rolled edge), segment (repeat of a side), ease (overlap at the corners), depth (strength
//            of the light), droop, uneven and lump (depth and size of the waves in the outline), melt (softness of the edge),
//            bite (> 0: edge further in), fuzz, halo, air (length, number and opacity of the loose fibres around it);
//            the rest as for fur. The light is gray too: put it over the tile, and tint both
//   icons -> .PREFIX-icon--NAME { --i } in the CSS: satin-stitched line icons, as masks in the text colour. NAME: SVG for a 24x24
//            box, drawn as lines 2.6 wide. class="f" fills a shape instead, with slanted thread
//   shapes -> --PREFIX-shape-NAME, an outline as a mask, and --PREFIX-puff-NAME, the light on it as a stuffed piece of felt.
//            NAME: [SVG in a 48x48 box, optional SVG lines in it that are sewn with white stitches]
// Masks are data URIs, because browsers refuse mask files on file:// pages.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openChrome } from "./lib/chrome.mjs";

const [specFile, out, ...only] = process.argv.slice(2);
const stop = (msg) => { console.error(`textile: ${msg}`); process.exit(1); };
if (!out) stop("usage: textile.mjs SPEC.json OUT_FOLDER [NAME ...]");
if (!existsSync(specFile)) stop(`no such file: ${specFile}`);
let spec;
try { spec = JSON.parse(readFileSync(specFile, "utf8")); } catch (e) { stop(`${specFile}: ${e.message}`); }
const names = [...Object.keys(spec.tiles || {}), ...Object.keys(spec.pads || {})];
if (!names.length) stop("the spec has no tiles or pads");
for (const n of only) if (!names.includes(n)) stop(`not in the spec: ${n}`);

/* Runs in the page */
const DRAW = () => {
  const T = (window.T = {});
  T.random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const canvas = (w, h) => { const c = new OffscreenCanvas(Math.ceil(w), Math.ceil(h)); return [c, c.getContext("2d", { willReadFrequently: true })]; };
  const url = async (c, quality) => { const b = await c.convertToBlob({ type: "image/webp", quality }); return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  // Smooth noise from -1 to 1 that repeats after "size"
  T.noise = (rnd, size, cell) => {
    const n = Math.max(1, Math.round(size / cell)), v = Array.from({ length: n * n }, () => rnd() * 2 - 1), at = (x, y) => v[((y % n + n) % n) * n + (x % n + n) % n];
    return (x, y) => { x = x / size * n; y = y / size * n; const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), w = smooth(y - j);
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), w); };
  };
  // Colours of one dye, from the deep shade at the roots (-1) over the dye itself (0) to the pale tips (1). Raising to a
  // power makes the shade more saturated, as in real fibre: mixing with black or gray looks dead
  const ramp = (c) => { const deep = c.map((k) => 255 * (k / 255) ** 2 * .95), pale = c.map((k) => 255 - (255 - k) * .3);
    return (v) => { const to = v < 0 ? deep : pale, t = Math.min(1, Math.abs(v)); return `${mix(c[0], to[0], t) | 0},${mix(c[1], to[1], t) | 0},${mix(c[2], to[2], t) | 0}`; }; };
  const gray = (v) => { const k = clamp(128 + v * 118, 0, 255) | 0; return `${k},${k},${k}`; };
  const LIGHT = [-.5, -.866];

  // A lock of fur along a guide line: first the soft shadow that it casts, then fibres that start side by side and meet
  // in a common tip. o: w (half width), n (fibres), tone, colour(k) -> ramp of fibre k, fine (width of a fibre), k (contrast),
  // soft (0-1: less difference between fibres), alpha, shadow
  function lock(g, path, o, rnd) {
    const n = path.length - 1, dir = path.map((p, i) => { const q = path[Math.min(n, i + 1)], r = path[Math.max(0, i - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return [(q[0] - r[0]) / l, (q[1] - r[1]) / l]; });
    const body = (t) => (t < .3 ? mix(.72, 1, smooth(t / .3)) : 1 - .93 * ((t - .3) / .7) ** 1.7);
    if (o.shadow) { g.lineCap = "round"; g.lineJoin = "round";
      for (const [wide, dark] of [[2.7, .3], [2.1, .34], [1.5, .36]]) { g.strokeStyle = `rgba(${o.shade || "0,0,0"},${o.shadow * dark})`;
        for (let i = 1; i < n; i++) { g.lineWidth = o.w * wide * body(i / n); g.beginPath(); g.moveTo(path[i - 1][0] + o.w * .3, path[i - 1][1] + o.w * .55); g.lineTo(path[i][0] + o.w * .3, path[i][1] + o.w * .55); g.stroke(); } } }
    for (let k = 0; k < o.n; k++) {
      const u = clamp((rnd() + rnd() + rnd()) * 1.15 - 1.72, -1.15, 1.15), long = 1 - Math.abs(u) * .3 - rnd() * .28, own = (rnd() - .5) * (1 - o.soft), wave = (rnd() - .5) * .5, turn = rnd() * 6, c = o.colour(k), stray = rnd() < o.stray ? (rnd() - .5) * 2.2 : 0;
      let px, py;
      for (let i = 0; i <= n; i++) {
        const t = i / n, at = t * long * n, j = Math.min(n - 1, at | 0), f = at - j, [tx, ty] = dir[j], spread = o.w * (u * body(t * long) + wave * Math.sin(turn + t * 4) * .35 + stray * t * t);
        const x = mix(path[j][0], path[j + 1][0], f) - ty * spread, y = mix(path[j][1], path[j + 1][1], f) + tx * spread;
        if (i) {
          const flank = (-ty * LIGHT[0] + tx * LIGHT[1]) * u, across = 1 - (tx * LIGHT[0] + ty * LIGHT[1]) ** 2;      // the lit side of the lock; sheen where it lies across the light
          const v = (mix(-1.05, .5, smooth(t * 1.7)) + .32 * t + flank * .5 + (across - .35) * .55 * Math.exp(-(((t - .5) / .24) ** 2)) + own * 1.1) * o.k + o.tone;
          g.strokeStyle = `rgba(${c(v, t)},${o.alpha * (t > .7 ? 1 - (t - .7) * 1.9 : 1)})`;
          g.lineWidth = o.fine * (1 - .6 * t);
          g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
        }
        px = x; py = y;
      }
    }
  }

  // Fur that repeats. The direction turns slowly over the coat; big locks gather the small ones; what lies higher up covers
  // what is below, like shingles. Works on a canvas "fine" times larger, which is then scaled down
  T.fur = async (o, seed) => {
    const rnd = T.random(seed), z = o.scale * o.over, W = Math.round(o.size[0] * z), H = Math.round(o.size[1] * z), rad = Math.PI / 180, L = o.length * z, B = o.width * z;
    const wrapNoise = (cell) => { const f = T.noise(rnd, 1, 1 / Math.max(2, Math.round(o.size[0] / cell))); return (x, y) => f(((x / W) % 1 + 1) % 1, ((y / H) % 1 + 1) % 1); };
    const slow = wrapNoise(o.turn), mid = wrapNoise(o.turn / 2.6), tone = wrapNoise(o.length * 2.2);
    const flow = (x, y) => (o.angle + o.spread * slow(x, y) + o.spread * .45 * mid(x, y)) * rad;
    const walk = (x, y, len, curl, steps) => { const p = [[x, y]]; let a0 = null; for (let i = 0; i < steps; i++) { const a = flow(x, y) + curl * (i / steps - .3); a0 ??= a; x += Math.cos(a) * len / steps; y += Math.sin(a) * len / steps; p.push([x, y]); } return p; };
    // Big locks: small ones bend towards the tip of the nearest one
    const bw = o.gather.size * z, nx = Math.max(1, Math.round(W / bw)), ny = Math.max(1, Math.round(H / bw)), big = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i + .15 + rnd() * .7) * W / nx, y = (j + .15 + rnd() * .7) * H / ny, p = walk(x, y, L * 1.25, (rnd() - .5) * 1.2, 6); big.push({ x, y, dx: p[6][0] - x, dy: p[6][1] - y, tone: (rnd() - .5) * o.vary }); }
    const near = (d, S) => d - Math.round(d / S) * S;
    const blobs = o.dye ? o.dye.patches.map(([x, y, r, c]) => ({ x: x * W, y: y * H, r: r * z, c: rgbOf(c) })) : [], edge = o.dye && wrapNoise(o.dye.edge), rag = o.dye && wrapNoise(o.dye.edge / 2.7);
    const cream = o.dye && ramp(rgbOf(o.dye.ground)), dyes = blobs.map((b) => ramp(b.c));
    const list = [], cell = B * o.pitch, cols = Math.round(W / cell), rows = Math.round(H / (cell * o.rise));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i + rnd()) * W / cols, y = (j + rnd()) * H / rows, size = .6 + rnd() ** 1.6 * .95;
      let best = big[0], bd = 1e18; for (const b of big) { const d = near(x - b.x, W) ** 2 + near(y - b.y, H) ** 2; if (d < bd) { bd = d; best = b; } }
      const p = walk(x, y, L * (.65 + rnd() * .5) * (.7 + size * .3), (rnd() - .5) * o.curl, 9), end = p[9], ox = near(x - best.x, W), oy = near(y - best.y, H);
      const gx = (x - ox + best.dx) + ox * .35 - end[0], gy = (y - oy + best.dy) + oy * .35 - end[1];
      p.forEach((q, k) => { const t = (k / 9) ** 1.7 * o.gather.pull; q[0] += gx * t; q[1] += gy * t; });
      // The dye at this lock: which patch, and how deep in it
      let dye = -1, deep = 0; blobs.forEach((b, k) => { const d = 1 - Math.hypot(near(x - b.x, W), near(y - b.y, H)) / b.r + edge(x, y) * .34 + rag(x, y) * .12; if (d > deep) { deep = d; dye = k; } });
      list.push({ p, y, w: B * size * .5, tone: best.tone + (rnd() - .5) * o.vary + tone(x, y) * o.vary * .5, dye, deep, back: rnd() < .4, n: Math.round(o.fibres * size), key: y + (rnd() - .5) * L * o.shuffle });
    }
    const [big1, g] = canvas(W, H), M = L * 2.2;
    g.fillStyle = `rgb(${o.dye ? cream(-.75) : gray(-.7 * o.contrast)})`; g.fillRect(0, 0, W, H);
    const all = [];
    for (const s of list) for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { const x = s.p[0][0] + dx, y = s.p[0][1] + dy; if (x > -M && x < W + M && y > -M && y < H + M) all.push({ s, dx, dy, key: s.key + dy }); }
    all.sort((a, b) => b.key - a.key);
    list.forEach((s, i) => { s.seed = seed * 31 + i; });
    let clock = performance.now();
    for (const { s, dx, dy } of all) {
      const r = T.random(s.seed), amount = smooth(s.deep / .62), plain = o.dye ? cream : (v) => gray(v), own = s.dye >= 0 && dyes[s.dye];
      const colour = () => { if (!own) return plain; const got = clamp(amount * 1.15 + (r() - .5) * 1.1 * (1 - amount * .75), 0, 1); if (got < .12) return plain;     // fibre by fibre, so the border dissolves
        const key = Math.round(got * 8) + (s.back ? 10 : 0); s.mixes ??= {}; return s.mixes[key] ??= (v, t) => { const f = clamp(got * (s.back ? 1.15 - t * .75 : .55 + t * .6), 0, 1), a = plain(v).split(","), b = own(v).split(","); return a.map((k, i) => mix(+k, +b[i], f) | 0).join(","); }; };
      lock(g, s.p.map(([x, y]) => [x + dx, y + dy]), { w: s.w, n: s.n, tone: s.tone * o.contrast + o.lift, colour, fine: o.fine * z, k: o.contrast, soft: o.soft, alpha: o.alpha, shadow: o.shadow, shade: !o.dye ? "0,0,0" : (own && amount > .5 ? own : cream)(-1.15), stray: .03 }, r);
      if (performance.now() - clock > 200) { await new Promise((f) => setTimeout(f)); clock = performance.now(); }
    }
    return url(shrink(big1, o.over), o.quality);
  };
  const rgbOf = (c) => c.match(/\w\w/g).map((h) => parseInt(h, 16));
  const shrink = (c, by) => { const [d, g] = canvas(c.width / by, c.height / by); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, d.width, d.height); return d; };

  const tint = (v) => { const d = Math.max(0, 128 - v); return [clamp(v + d * .42, 0, 255) | 0, clamp(v + d * .14, 0, 255) | 0, clamp(v + d * .06, 0, 255) | 0]; };   // a little warm
  T.felt = async (o, seed) => {
    const rnd = T.random(seed), S = Math.round(o.size * o.scale), L = o.curl * o.scale, k = o.scale;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.lineCap = g.lineJoin = "round"; g.globalCompositeOperation = "lighten";
    const across = Math.round(S / L * 1.5 * Math.sqrt(o.cover)), cell = S / across;
    for (let i = 0; i < across * across; i++) {                      // creases: short curly ridges in a height map, evenly spread
      const pts = [], x0 = (i % across + rnd()) * cell, y0 = (Math.floor(i / across) + rnd()) * cell; let a = rnd() * 7, turn = (rnd() < .5 ? -1 : 1) * (.2 + rnd() * .55), x = 0, y = 0;
      for (let j = 0; j < 7; j++) { pts.push([x, y]); x += Math.cos(a) * L / 7; y += Math.sin(a) * L / 7; a += turn; if (rnd() < .3) turn = -turn; }
      const level = 90 + rnd() * 165 | 0; g.strokeStyle = `rgb(${level},${level},${level})`; g.lineWidth = (.6 + rnd() * .5) * k;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const X = x0 + dx, Y = y0 + dy; if (X < -L || Y < -L || X > S + L || Y > S + L) continue;
        g.beginPath(); pts.forEach(([px, py], j) => g[j ? "lineTo" : "moveTo"](X + px, Y + py)); g.stroke(); }
    }
    const src = g.getImageData(0, 0, S, S).data; let h = new Float32Array(S * S);
    for (let i = 0; i < h.length; i++) h[i] = src[i * 4];
    for (let pass = 0; pass < 2; pass++) { const b = new Float32Array(S * S); // soften
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let t = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) t += h[((y + j + S) % S) * S + (x + i + S) % S]; b[y * S + x] = t / 9; } h = b; }
    const mean = h.reduce((a, b) => a + b) / h.length, img = g.createImageData(S, S), tone = T.noise(rnd, S, S / 6);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {        // light it from the upper left
      const at = (i, j) => h[((y + j + S) % S) * S + (x + i + S) % S], dx = at(1, 0) - at(-1, 0), dy = at(0, 1) - at(0, -1), i = (y * S + x) * 4;
      const v = 128 + ((dx * .55 + dy * .85) * 1.15 + (at(0, 0) - mean) * .42) * o.contrast + tone(x, y) * 7 * o.contrast + (rnd() - .5) * 20 * o.contrast;
      [img.data[i], img.data[i + 1], img.data[i + 2]] = tint(v); img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return url(c, o.quality);
  };

  // The rim of a pad, in eight pieces: four corners and four strips that repeat. Tufts lean outward, curl over the edge and
  // end in the air: that makes the soft, uneven outline
  T.pad = async (o, seed) => {
    const rnd = T.random(seed), z = o.scale * o.over, F = o.fringe, R = o.radius, seg = o.segment, ease = o.ease, th = F + o.rim, cs = F + Math.max(R, o.rim) + ease, pieces = {};
    const lumps = T.noise(rnd, seg, o.lump), small = T.noise(rnd, seg, o.lump / 2.3), tone = T.noise(rnd, 400, o.length * 1.6);
    const waves = (q) => o.uneven * (lumps(q, 7) + .5 * small(q, 31));           // how far the edge of the coat moves in and out along the rim
    const dome = (d, n) => { const t = clamp(d / o.rim, 0, 1), side = n[0] * LIGHT[0] + n[1] * LIGHT[1]; return ((side > 0 ? side * .42 : side * .62) * (1 - t) ** 1.25 + .2 * (1 - t) ** 5) * o.depth; };
    const tuft = (p) => {
      const t = clamp(p.d / o.rim, 0, 1), size = .55 + rnd() ** 1.5 * .95, down = Math.PI / 2; let a = Math.atan2(p.n[1], p.n[0]);
      const turn = Math.atan2(Math.sin(down - a), Math.cos(down - a)) * (p.n[1] < 0 ? smooth(Math.abs(p.n[0])) : 1);
      a += turn * mix(o.droop, 1, t ** 1.5) * .7 + (rnd() - .5) * mix(.8, 1.1, t) + tone(p.x * 3, p.y * 3) * .35;
      const len = o.length * (.6 + rnd() * .6) * (.6 + size * .4), curl = turn * .3 + (rnd() - .5) * o.curl, path = [[p.x * z, p.y * z]];
      for (let i = 0, x = p.x, y = p.y; i < 7; i++) { const b = a + curl * i / 7; x += Math.cos(b) * len / 7; y += Math.sin(b) * len / 7; path.push([x * z, y * z]); }
      return { path, d: p.d, w: o.width * size * .5 * z, n: Math.round(o.fibres * size), tone: dome(p.d, p.n) + o.lift * smooth(t * 1.6) + (rnd() - .5) * o.vary * o.contrast + tone(p.x, p.y) * o.vary * .4 * o.contrast, seed: rnd() * 1e9 | 0 };
    };
    // The halo: many fine, half transparent fibres of uneven length around the soft edge of the coat
    const halo = (body, along, edge, place, count) => Array.from({ length: count }, () => {
      let [x, y] = place(), b = body(x, y), q = along(x, y), out = b.d - edge(x, y) - o.melt * (.35 + rnd() * .9); if (Math.abs(out) > o.melt + 5) return null; x += b.n[0] * out; y += b.n[1] * out;     // rooted where the coat is dense 
      const bunch = .55 + .45 * small(q * 1.7, 90), len = o.fuzz * (.25 + rnd() ** 1.6) * bunch, a = Math.atan2(b.n[1], b.n[0]) + lumps(q, 60) * .7 + (rnd() - .5) * 1.1;
      return { x, y, a, len, curl: (rnd() - .5) * 1.2, w: o.fine * (.8 + rnd() * .8), level: o.air * (.35 + rnd()) };
    }).filter(Boolean);
    const paint = async (w, h, list, body, fade, edge, copies, wisps, wrap) => {
      const [lc, lg] = canvas(w * z, h * z), [mc, mg] = canvas(w * z, h * z), k = z;
      const img = lg.createImageData(lc.width, lc.height);                       // light under the tufts, so there are no holes
      for (let y = 0; y < lc.height; y++) for (let x = 0; x < lc.width; x++) { const b = body(x / k, y / k), i = (y * lc.width + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 128 + 118 * (dome(b.d, b.n) - .12 * o.contrast); img.data[i + 3] = 255; }
      lg.putImageData(img, 0, 0);
      for (const s of list) for (const [dx, dy] of copies) {
        const path = s.path.map(([x, y]) => [x + dx * k, y + dy * k]);
        lock(lg, path, { w: s.w, n: s.n, tone: s.tone, colour: () => gray, fine: o.fine * z, k: o.contrast, soft: o.soft, alpha: o.alpha, shadow: o.shadow, stray: .08 }, T.random(s.seed));
      }
      mg.lineCap = "round";
      for (const f of wisps) for (const [dx, dy] of copies) { let x = f.x + dx, y = f.y + dy, a = f.a;
        for (let i = 0; i < 4; i++) { const nx = x + Math.cos(a) * f.len / 4, ny = y + Math.sin(a) * f.len / 4; mg.strokeStyle = `rgba(255,255,255,${f.level * (1 - i * .2)})`; mg.lineWidth = f.w * k * (1 - i * .18);
          mg.beginPath(); mg.moveTo(x * k, y * k); mg.lineTo(nx * k, ny * k); mg.stroke(); x = nx; y = ny; a += f.curl / 4; } }
      const ls = shrink(lc, o.over), ms = shrink(mc, o.over), [lt, l2] = [ls, ls.getContext("2d")], m2 = ms.getContext("2d"), q = o.scale;
      const li = l2.getImageData(0, 0, ls.width, ls.height), mi = m2.getImageData(0, 0, ms.width, ms.height);
      for (let y = 0; y < ls.height; y++) for (let x = 0; x < ls.width; x++) { const i = (y * ls.width + x) * 4 + 3, b = body(x / q, y / q), f = fade(x / q, y / q);
        li.data[i] = 255 * f * smooth((o.rim - b.d - (tone(x / q * 3, y / q * 3) + 1) * o.rim * .13) / (o.rim * .6));
        const solid = smooth((b.d - edge(x / q, y / q)) / o.melt); mi.data[i] = 255 * f * (1 - (1 - mi.data[i] / 255) * (1 - solid)); mi.data[i - 1] = mi.data[i - 2] = mi.data[i - 3] = 255; }
      l2.putImageData(li, 0, 0); m2.putImageData(mi, 0, 0);
      // A strip is drawn a little longer than its repeat, so that no hairline shows between two of them
      const e = wrap ? 5 : 0, ex = wrap === "x" ? e : 0, ey = wrap === "y" ? e : 0;
      const longer = (c) => { if (!e) return c; const [d, dg] = canvas(c.width + 2 * ex * q, c.height + 2 * ey * q); for (const m of [-1, 0, 1]) dg.drawImage(c, ex * q + (ex ? m * c.width : 0), ey * q + (ey ? m * c.height : 0)); return d; };
      return { w, h, ex, ey, light: await url(longer(lt), o.quality), mask: await url(longer(ms), .5) };
    };
    const maxD = o.rim + o.length * .5, many = (area) => Math.round(area / (o.width * o.width * o.pitch)), sort = (l) => l.sort((p, q) => p.d - q.d).map(tuft);
    for (const [name, n] of Object.entries({ top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] })) {
      const flat = n[0] === 0, w = flat ? seg : th, h = flat ? th : seg;
      const pos = (s, d) => (name === "top" ? [s, F + d] : name === "bottom" ? [s, th - F - d] : name === "left" ? [F + d, s] : [th - F - d, s]);
      const body = (x, y) => ({ n, d: name === "top" ? y - F : name === "bottom" ? th - F - y : name === "left" ? x - F : th - F - x });
      const along = flat ? (x) => x : (x, y) => y;
      const list = sort(Array.from({ length: many(seg * maxD) }, () => { const s = rnd() * seg, d = Math.max(0, rnd() * maxD + waves(s) * .8), [x, y] = pos(s, d); return { x, y, d, n }; }));
      pieces[name] = await paint(w, h, list, body, () => 1, (x, y) => o.bite + waves(along(x, y)), [-seg, 0, seg].map((m) => (flat ? [m, 0] : [0, m])), halo(body, along, (x, y) => o.bite + waves(along(x, y)), () => pos(rnd() * seg, o.bite + rnd() * 6 - 1), Math.round(seg * o.halo)), flat ? "x" : "y");
    }
    for (const [name, [sx, sy]] of Object.entries({ tl: [-1, -1], tr: [1, -1], bl: [-1, 1], br: [1, 1] })) {
      const cx = sx < 0 ? F + R : cs - F - R, cy = sy < 0 ? F + R : cs - F - R;
      const body = (x, y) => { const ux = (x - cx) * sx, uy = (y - cy) * sy;     // > 0: towards the corner
        if (ux > 0 && uy > 0) { const r = Math.hypot(ux, uy) || 1e-6; return { d: R - r, n: [ux / r * sx, uy / r * sy] }; }
        const dx = R - ux, dy = R - uy; if (Math.abs(dx - dy) < 1e-6) return { d: dx, n: [sx * .7, sy * .7] };
        return dx < dy ? { d: dx, n: [sx, 0] } : { d: dy, n: [0, sy] }; };
      const along = (x, y) => { const ux = (x - cx) * sx, uy = (y - cy) * sy; return Math.atan2(Math.max(uy, 0), Math.max(ux, 0)) * R + (uy < 0 ? uy : 0) - (ux < 0 ? ux : 0) + seg * 3; };
      // Where a side takes over, the corner stands out at least as far, so there is no step
      const lead = (v, s) => smooth(((s < 0 ? v : cs - v) - cs + 3.5 * ease) / (2.5 * ease)), edge = (x, y) => o.bite + mix(waves(along(x, y)), -o.uneven * .9, Math.max(lead(x, sx), lead(y, sy)));
      const ext = cs + o.length, spot = (v) => (v < 0 ? rnd() * ext : cs - rnd() * ext);
      const list = sort(Array.from({ length: many(ext * ext) }, () => { const x = spot(sx), y = spot(sy), b = body(x, y); return b.d >= Math.max(0, waves(along(x, y)) * .8) && b.d < maxD ? { x, y, ...b } : null; }).filter(Boolean));
      const far = (v, s) => smooth((s < 0 ? cs - v : v) / ease);
      pieces[name] = await paint(cs, cs, list, body, (x, y) => far(x, sx) * far(y, sy), edge, [[0, 0]], halo(body, along, edge, () => { const e = rnd() * (cs * 2 + R), t = clamp((e - cs) / R, 0, 1) * Math.PI / 2, d = o.bite + rnd() * 6 - 1, sl = e < cs ? e - cs : 0, sr = e > cs + R ? e - cs - R : 0; return [cx + sx * ((R - d) * Math.cos(t) - sr), cy + sy * ((R - d) * Math.sin(t) + sl)]; }, Math.round((cs * 2 + R) * o.halo)));
    }
    return { pieces, cs, th };
  };
};

// Nine slices in one picture without a fixed size: corners stay, strips repeat, the middle grows
function nine({ pieces, cs, th }, o, kind) {
  const img = (n, at = "") => `<image width="${pieces[n].w + 2 * pieces[n].ex}" height="${pieces[n].h + 2 * pieces[n].ey}" href="${pieces[n][kind]}"${at}/>`, a = cs - o.ease, len = `calc(100% - ${2 * a}px)`;
  const strip = (n) => `<pattern id="${n}" width="${pieces[n].w}" height="${pieces[n].h}" patternUnits="userSpaceOnUse">${img(n, pieces[n].ex ? ` x="-${pieces[n].ex}"` : ` y="-${pieces[n].ey}"`)}</pattern>`;
  const hold = (x, y, inner) => `<svg x="${x}" y="${y}" overflow="visible">${inner}</svg>`, m = o.fringe + o.bite + o.melt + o.uneven * 1.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>${["top", "right", "bottom", "left"].map(strip).join("")}</defs>`
    + (kind === "mask" ? `<rect x="${m}" y="${m}" rx="${o.radius + o.fringe - m}" fill="#fff" style="width:calc(100% - ${2 * m}px);height:calc(100% - ${2 * m}px)"/>` : "")
    + `<rect x="${a}" height="${th}" fill="url(#top)" style="width:${len}"/><rect y="${a}" width="${th}" fill="url(#left)" style="height:${len}"/>`
    + hold(0, "100%", `<rect x="${a}" height="${th}" fill="url(#bottom)" transform="translate(0 -${th})" style="width:${len}"/>`)
    + hold("100%", 0, `<rect y="${a}" width="${th}" fill="url(#right)" transform="translate(-${th})" style="height:${len}"/>`)
    + img("tl") + hold("100%", 0, img("tr", ` x="-${cs}"`)) + hold(0, "100%", img("bl", ` y="-${cs}"`)) + hold("100%", "100%", img("br", ` x="-${cs}" y="-${cs}"`)) + "</svg>";
}

const svg = (size, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${inner}</svg>`;
const uri = (text) => `url('data:image/svg+xml,${text.replace(/%/g, "%25").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E").replace(/'/g, "%27")}')`;
function stitched(shape) {
  const filled = /class="f"/.test(shape), draw = (line, fill) => `<g fill="none" stroke-width="2.6" stroke-linejoin="round" ${line}>${shape.replace(/class="f"/g, `fill="${fill}" stroke-width="1"`)}</g>`;
  return uri(svg(24, (filled ? '<pattern id="t" width="1.7" height="1.7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 .5h1.7" stroke="#000"/></pattern>' : "")
    + draw('opacity=".66" stroke="#000" stroke-linecap="round"', "#000") + draw('stroke="#000" stroke-dasharray=".95 .8"', filled ? "url(#t)" : "#000")));
}
function puff([shape, seam]) {
  const line = (more) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.1 1.9" ${more}>${seam}</g>`;
  return uri(svg(48, `<filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feGaussianBlur in="SourceAlpha" stdDeviation="2.5"/><feDiffuseLighting surfaceScale="4.2" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="236" elevation="50"/></feDiffuseLighting><feComponentTransfer><feFuncR type="linear" slope=".44" intercept=".165"/><feFuncG type="linear" slope=".44" intercept=".165"/><feFuncB type="linear" slope=".44" intercept=".175"/></feComponentTransfer></filter><g filter="url(#f)">${shape}</g>`
    + (seam ? line('stroke="#503070" stroke-opacity=".4" stroke-width="1.6"') + line('stroke="#fffaf2" stroke-width=".95"') : "")));
}

let chrome, crash;
try {
  mkdirSync(out, { recursive: true });
  chrome = await openChrome(800, 600);
  await chrome.js(`(${DRAW})()`);
  const run = async (fn, o, i) => {                                // may take longer than one answer may: start it, then ask
    await chrome.js(`T.done = T.bad = null; T.${fn}(${JSON.stringify(o)}, ${(spec.seed || 1) * 1000 + i}).then((r) => { T.done = r; }, (e) => { T.bad = String(e.stack || e); }); 0`);
    for (;;) { const s = await chrome.js("new Promise((r) => setTimeout(r, 100)).then(() => T.bad || !!T.done)"); if (typeof s === "string") throw new Error(s); if (s) return chrome.js("T.done"); }
  };
  const cssFile = spec.css && join(out, spec.css), masks = new Map();
  if (cssFile && existsSync(cssFile)) for (const [, n, v] of readFileSync(cssFile, "utf8").matchAll(/--[\w-]+?-mask-([\w-]+): (url\('.*?'\));/g)) masks.set(n, v);
  for (const [i, name] of names.entries()) {
    if (only.length && !only.includes(name)) continue;
    const tile = spec.tiles?.[name], start = Date.now(); let file, data;
    if (tile) {
      file = `${name}.webp`;
      data = Buffer.from((await run(tile.kind, tile, i)).split(",")[1], "base64");
    } else {
      const o = { scale: 1.6, over: 1.75, segment: 160, ease: 14, bite: -2, melt: 4, uneven: 1.3, fuzz: 8, halo: 5, lump: 22, droop: .15, depth: 1, curl: .9, contrast: .4, vary: .7, soft: .55, fine: .42, alpha: .4, air: .3, shadow: .05, lift: .22, pitch: .5, fibres: 30, quality: .5, ...spec.pads[name] };
      const made = await run("pad", o, i);
      file = `${name}-light.svg`; data = nine(made, o, "light");
      masks.set(name, uri(nine(made, o, "mask")));
    }
    writeFileSync(join(out, file), data);
    console.log(`${file}: ${(data.length / 1024).toFixed(0)} KB, ${((Date.now() - start) / 1000).toFixed(1)} s`);
  }
  if (cssFile && masks.size) {
    const css = `/* Fuzzy outlines, stitched icons and stuffed shapes, as pictures inside the file. Made by a script. */\n:root {\n${Object.keys(spec.pads).filter((n) => masks.has(n)).map((n) => `  --${spec.prefix}-mask-${n}: ${masks.get(n)};`).join("\n")}
${Object.entries(spec.shapes || {}).map(([n, v]) => `  --${spec.prefix}-shape-${n}: ${uri(svg(48, v[0]))};\n  --${spec.prefix}-puff-${n}: ${puff(v)};`).join("\n")}
}
${Object.entries(spec.icons || {}).map(([n, v]) => `.${spec.prefix}-icon--${n} { --i: ${stitched(v)}; }`).join("\n")}\n`;
    writeFileSync(cssFile, css);
    console.log(`${spec.css}: ${(css.length / 1024).toFixed(0)} KB`);
  }
} catch (e) { crash = e; }
await chrome?.close();
if (crash) stop(crash.message);
