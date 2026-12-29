// The Internet of Seuss theme: the pen. Draws the boards, signs, trees and roofs as SVG behind the content of an element, at its real size,
// so that no two outlines are the same. No dependencies. Load it with "defer", before the-internet-of-seuss.js.
//
// CSS decides what is drawn: an element of the theme has --pen (the shape), --depth (thickness of the board, px), --line (width of
// the pen, px) and --slack (how crooked the corners are, px). The colours stay live: --c is the face and --side the thickness.
// It follows changes of size, and elements that are added later. data-ds-seed="7" picks another drawing for one element;
// data-ds-pen on any element makes the pen draw it.
(() => {
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const f = (v) => Math.round(v * 10) / 10;
  const mix = (a, b, t) => a + (b - a) * t;
  const at = (p) => `${f(p[0])} ${f(p[1])}`;
  const poly = (pts) => (pts.length ? `M${pts.map(at).join("L")}Z` : "");
  // Smooth noise from -1 to 1, along a line
  const noise = (r) => { const v = Array.from({ length: 61 }, () => r() * 2 - 1), o = r() * 60; return (x) => { x = (x + o) % 61; const i = x | 0, t = x - i, u = t * t * (3 - 2 * t); return mix(v[i], v[(i + 1) % 61], u); }; };
  // Points along a line, evenly spaced
  function walk(pts, step) {
    const out = [pts[0]]; let left = step;
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i - 1]; const [X, Y] = pts[i]; let d = Math.hypot(X - x, Y - y);
      while (d > left) { x += (X - x) * left / d; y += (Y - y) * left / d; d -= left; left = step; out.push([x, y]); }
      left -= d;
    }
    const end = pts.at(-1), last = out.at(-1);
    if (Math.hypot(end[0] - last[0], end[1] - last[1]) > step * .3) out.push(end); else out[out.length - 1] = end;
    return out;
  }
  const curve = (a, b, c, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
  // A smooth line through points
  const spline = (p, closed) => { const n = p.length, get = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]), out = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 7; k++) { const t = k / 7, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
      out.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    out.push(closed ? p[0] : p.at(-1)); return out; };

  // One stroke of the pen: it presses harder and softer on its way, shakes a little, and lifts at the ends
  function line(pts, w, r, { step = 9, over = 0, lift = 14, thin = .3, shake = .35 } = {}) {
    if (over) { const [a, b] = pts, [y, z] = pts.slice(-2), la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, lz = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1, p = r() * over, q = r() * over;
      pts = [[a[0] - (b[0] - a[0]) / la * p, a[1] - (b[1] - a[1]) / la * p], ...pts, [z[0] + (z[0] - y[0]) / lz * q, z[1] + (z[1] - y[1]) / lz * q]]; }
    const p = walk(pts, step), n = p.length - 1, press = noise(r), side = noise(r), left = [], right = [];
    if (n < 1) return "";
    for (let i = 0; i <= n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, s = i * step;
      const end = Math.min(1, thin + (1 - thin) * Math.min(s, (n - i) * step) / lift);
      const k = w / 2 * end * (1 + .42 * press(s / 46) + .2 * press(s / 11 + 30)), o = shake * side(s / 17);
      left.push([p[i][0] + nx * (o + k), p[i][1] + ny * (o + k)]); right.push([p[i][0] + nx * (o - k), p[i][1] + ny * (o - k)]);
    }
    return poly([...left, ...right.reverse()]);
  }
  // A short flick: thick where the pen lands, nothing where it leaves
  const flick = (a, b, w, bend = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = a[0] + dx * .5 + nx * bend, my = a[1] + dy * .5 + ny * bend;
    return `M${f(a[0] + nx * w / 2)} ${f(a[1] + ny * w / 2)}Q${f(mx + nx * w * .4)} ${f(my + ny * w * .4)} ${at(b)}Q${f(mx - nx * w * .4)} ${f(my - ny * w * .4)} ${f(a[0] - nx * w / 2)} ${f(a[1] - ny * w / 2)}Z`; };

  // The side of a board between a line and the same line moved by e: strokes across it, now close, now loose, some of them blots
  function hatch(pts, e, r, w, gap = 5.4) {
    const p = walk(pts, 1.5), dense = noise(r), deep = Math.hypot(...e), lean = (r() - .5) * .7; let out = "", i = r() * 3;
    while (i < p.length - 1) {
      const j = i | 0, d = dense(j * 1.5 / 34), a = p[j], q = p[Math.min(p.length - 1, j + 2)], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, sx = (q[0] - a[0]) / l * deep * (lean + (r() - .5) * .3), sy = (q[1] - a[1]) / l * deep * (lean + (r() - .5) * .3);
      const from = r() < .68 ? 0 : 1, long = d > .1 ? .8 + r() * .22 : .35 + r() * .6, to = from ? 1 - long : long;
      out += flick([a[0] + e[0] * from + sx * from, a[1] + e[1] * from + sy * from], [a[0] + e[0] * to + sx * to, a[1] + e[1] * to + sy * to], w * (.75 + r() * .7) * (d > .42 ? 1.8 : 1), (r() - .5) * deep * .16);
      i += gap / 1.5 * (.45 + r() * .9) * (d > .15 ? .62 : d < -.45 ? 2.1 : 1.15);
    }
    return out;
  }

  // A straight edge as a hand draws it: a slight bow and a slow wander
  function edge(a, b, r, bow = 1) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, big = (r() - .5) * Math.min(7, l * .035) * bow, slow = noise(r), n = Math.max(2, Math.round(l / 14));
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, o = big * 4 * t * (1 - t) + slow(i * 14 / 75) * Math.min(1.5, l / 150) * bow * Math.min(1, 4 * t, 4 * (1 - t)); return [mix(a[0], b[0], t) + nx * o, mix(a[1], b[1], t) + ny * o]; });
  }
  const move = (pts, e) => pts.map(([x, y]) => [x + e[0], y + e[1]]);

  // A thick board from its edges, clockwise. Every edge that faces e shows its side
  function solid(edges, e, r, w) {
    let fill = "", ink = "", front = "";
    const runs = [];
    edges.forEach((pts, i) => { // the parts of an outline that look towards e
      let run = null;
      for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], faces = (b[1] - a[1]) * e[0] - (b[0] - a[0]) * e[1] > .02 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(...e);
        if (faces) (run ||= [a]).push(b); if (run && (!faces || k === pts.length - 1)) { if (run.length > 1) runs.push([run, i]); run = null; } }
    });
    if (e[0] || e[1]) for (const [run] of runs) {
      const far = move(run, e);
      fill += poly([...run, ...far.slice().reverse()]);
      ink += hatch(run, e, r, Math.min(1.7, w * .62)) + line(far, w * .9, r, { over: 1.5 });
      for (const p of [run[0], run.at(-1)]) ink += line([p, [p[0] + e[0], p[1] + e[1]]], w * .85, r, { step: 4, lift: 4, thin: .6 });
    }
    for (const pts of edges) front += line(pts, w, r, { over: Math.min(4, w * 1.4) });
    return { side: fill, sideInk: ink, face: poly(edges.flat()), ink: front };
  }

  const boxEdges = (p, r, bow) => p.map((a, i) => edge(a, p[(i + 1) % p.length], r, bow));
  const crooked = (w, h, r, s) => { const j = () => (r() - .5) * 2 * s; return [[j(), j()], [w + j(), j()], [w + j(), h + j()], [j(), h + j()]]; };
  // Small groups of flicks inside an edge, where the pen has shaded a face
  function nicks(w, h, r, k) {
    let out = ""; const groups = Math.min(7, 1 + Math.round((w + h) / 260));
    for (let g = 0; g < groups; g++) { const right = r() < .5, n = 3 + r() * 5 | 0, along = (.08 + r() * .84) * (right ? h : w), long = Math.min(15, h * .2);
      for (let i = 0; i < n; i++) { const o = along + (i - n / 2) * (3 + r() * 1.6), l = long * (.35 + r() * .8), a = right ? [w - 2, o] : [o, h - 2], b = right ? [w - 2 - l, o + 2 + r() * 2] : [o + 2 + r() * 2, h - 2 - l]; if (o > 3 && o < (right ? h : w) - 3) out += flick(a, b, k * (.7 + r() * .5)); } }
    return out;
  }

  const PEN = {
    board(w, h, r, o) {
      const way = o.way || (r() < .68 ? 1 : -1), e = [o.depth * way * (.75 + r() * .3), o.depth * (.8 + r() * .3)], s = solid(boxEdges(crooked(w, h, r, o.slack), r), e, r, o.line);
      if (o.nicks) s.ink += nicks(w, h, r, o.line * .5);
      return { ...s, e };
    },
    // A sign that points. The other end is straight or has a notch
    arrow(w, h, r, o) {
      const left = o.pen.endsWith("left"), p = Math.min(h * .62, 40), j = () => (r() - .5) * 2 * o.slack, notch = r() < .5 ? h * .16 : 0;
      let pts = [[j(), j()], [w - p + j(), j()], [w + j() * .4, h * (.42 + r() * .16)], [w - p + j(), h + j()], [j(), h + j()]];
      if (left) pts = pts.map(([x, y]) => [w - x, y]).reverse();
      const edges = boxEdges(pts, r, .8), tail = 4; // the last edge is the end without the point
      if (notch) { const a = edges[tail][0], b = edges[tail].at(-1); edges[tail] = curve(a, [(a[0] + b[0]) / 2 + (left ? -notch : notch) * 1.4, (a[1] + b[1]) / 2], b); }
      const e = [o.depth * (left ? -1 : 1) * (.55 + r() * .5), o.depth * (r() < .7 ? 1 : -1) * (.6 + r() * .3)];
      return { ...solid(edges, e, r, o.line), e };
    },
    // An opening cut into a board: its thickness shows along the top and the left
    hole(w, h, r, o) {
      const p = crooked(w, h, r, o.slack), edges = boxEdges(p, r, .55), d = o.depth, e = [d * (.75 + r() * .3), d * (.9 + r() * .3)], [a, b, c, z] = p;
      const top = edge([a[0] + e[0], a[1] + e[1]], [b[0], b[1] + e[1] + (r() - .5)], r, .4), side = edge([a[0] + e[0], a[1] + e[1]], [z[0] + e[0], z[1]], r, .4);
      return { side: poly([...edges[0], ...top.slice().reverse()]) + poly([a, ...side, z]), e,
        ink: hatch(edges[0], [0, e[1]], r, o.line * .5) + hatch([...edges[3]], [e[0], 0], r, o.line * .5) + line(top, o.line * .6, r) + line(side, o.line * .6, r) + line([a, [a[0] + e[0], a[1] + e[1]]], o.line * .7, r, { step: 3, lift: 3, thin: .6 }) + edges.map((x) => line(x, o.line, r, { over: 3 })).join(""),
        face: poly(edges.flat()), order: "hole" };
    },
    // A long platform seen from the front edge, with grain
    plank(w, h, r, o) {
      const s = PEN.board(w, h, r, { ...o, way: 1 });
      for (let y = 6; y < h - 4; y += 6 + r() * 7) for (let x = r() * 90; x < w - 50; x += 60 + r() * 190) { const l = 20 + r() * 90; s.ink += line([[x, y], [x + l / 2, y + (r() - .5) * 3], [Math.min(w - 6, x + l), y + (r() - .5) * 2]], o.line * .42, r, { thin: 0, lift: 20 }); }
      return s;
    },
    // A round head of pointed locks that all sweep the same way, as if the wind had combed it
    tuft(w, h, r, o) { return tuft(w / 2, h / 2, Math.min(w, h) / 2, r, o.line); },
    // The same on a thin bent trunk with bands
    tree(w, h, r, o) {
      const R = Math.min(w * .5, h * .34), cx = w * (.44 + r() * .12), sway = (r() - .5) * w * .5, foot = [w * (.35 + r() * .3), h - 3], top = [cx + (r() - .5) * R * .3, R * 1.5];
      const mid = spline([top, [mix(top[0], foot[0], .3) + sway * .5, mix(top[1], foot[1], .33)], [mix(top[0], foot[0], .66) - sway * .35, mix(top[1], foot[1], .66)], foot]), wide = Math.max(4, R * .13);
      const t = trunk(mid, wide, wide * 1.9, r, o.line * .8), head = tuft(cx, R, R * .98, r, o.line * .9);
      for (let i = 0; i < 9; i++) { const x = foot[0] + (r() - .5) * wide * 7; t.ink += flick([x, h + r() * 2], [x + (r() - .3) * 7, h - 4 - r() * 9], 1.5); }
      return { post: t.fill, postInk: t.ink, face: head.face, ink: head.ink };
    },
    // A piece of banded trunk: lying down, or upright with trunk-up
    trunk(w, h, r, o) {
      const up = o.pen.endsWith("up"), l = up ? h : w, t = up ? w : h, off = () => t / 2 + (r() - .5) * t * (up ? .3 : .16), pts = spline([[0, t / 2], [l * .3, off()], [l * .7, off()], [l, t / 2]]), s = trunk(up ? pts.map(([x, y]) => [y, x]) : pts, t * (up ? .55 : .7), t * (up ? .8 : .7), r, o.line);
      return { post: s.fill, postInk: s.ink };
    },
    // A small sign with its point down, for a tooltip
    tip(w, h, r, o) {
      const [a, b, c, d] = crooked(w, h, r, o.slack), m = w / 2, e = [o.depth, o.depth * .8];
      return { ...solid(boxEdges([a, b, c, [m + 10, h], [m - 3, h + 13], [m - 9, h], d], r, .6), e, r, o.line), e };
    },
    // Shingles between a short ridge and a wide eave that curls up at its ends
    roof(w, h, r, o) {
      const d = o.depth, y1 = h - d, over = Math.min(26, w * .04), lip = Math.min(9, h * .1), ridge = Math.min(w * .1, 58);
      const right = curve([w - ridge, 0], [w - ridge * .45, y1 * .72], [w + over, y1 - lip], 12), leftSide = curve([-over, y1 - lip * .6], [ridge * .5, y1 * .75], [ridge * 1.1, 3], 12);
      const eave = spline([[w + over, y1 - lip], [w * .9, y1 + 1], [w * .7, y1 + 4 * r()], [w * .45, y1 - 3 * r()], [w * .2, y1 + 3 * r()], [w * .07, y1], [-over, y1 - lip * .6]]);
      const s = solid([edge([ridge * 1.1, 3], [w - ridge, 0], r), right, eave, leftSide], [d * .25, d], r, o.line), rows = Math.max(2, Math.round(y1 / 14)), dense = noise(r);
      for (let i = 0; i < rows; i++) {
        const y = (i + .1) * y1 / rows, t = Math.min(1, (y + 11) / y1), x0 = leftSide.reduce((m, p) => (Math.abs(p[1] - y - 8) < Math.abs(m[1] - y - 8) ? p : m))[0] + 2, x1 = right.reduce((m, p) => (Math.abs(p[1] - y - 8) < Math.abs(m[1] - y - 8) ? p : m))[0] - 2;
        for (let x = x0 + (i % 2 ? 0 : -5) + r() * 3; x < x1 - 5;) {
          const k = Math.min(x1 - x, 12 + r() * 7), hh = y1 / rows * (.75 + r() * .35), a = [Math.max(x0, x), y + r() * 2], b = [x + k, y + r() * 2], thick = 1 + r() * 1.5 + (dense(x / 60 + i) > .4 ? 1 : 0);
          s.ink += `M${at(a)}C${f(a[0] + 1)} ${f(y + hh * 1.25)} ${f(b[0] - 1)} ${f(y + hh * 1.25)} ${at(b)}C${f(b[0] - 1.5)} ${f(y + hh * 1.25 - thick * 1.3)} ${f(a[0] + 2.5)} ${f(y + hh * 1.25 - thick * 1.3)} ${at(a)}Z`;
          if (dense(x / 45 + i * 3) > .12) for (let q = 0; q < 3 + r() * 2; q++) { const X = x + 3 + (k - 6) * r(); s.ink += flick([X, y + hh * .75], [X + (r() - .5) * 2, y + hh * (.05 + r() * .3)], .9); }
          x += k;
        }
      }
      return s;
    },
    // A bent brace with a hole through it. Holds up a plank
    strut(w, h, r, o) {
      const flip = o.pen.endsWith("left"), wob = () => (r() - .5) * 11, put = (list) => list.map(([x, y]) => [(flip ? 100 - x : x) * w / 100, y * h / 100]), way = (list) => (flip ? list.reverse() : list);
      const a = [[2, 0], [30, 0], [64, 0]], b = [[64, 0], [55 + wob(), 13], [60 + wob(), 32], [77 + wob(), 50], [82 + wob(), 74], [76, 100]], c = [[76, 100], [62, 101], [46, 100]], d = [[46, 100], [51 + wob(), 80], [39 + wob(), 61], [17 + wob(), 45], [4 + wob(), 24], [2, 0]];
      const edges = way([a, b, c, d]).map((x) => spline(way(put(x)))), e = [o.depth * (flip ? -1 : 1), o.depth * .35], s = solid(edges, e, r, o.line);
      const hole = spline(put([[22, 12], [36, 10], [43, 18], [44 + wob(), 31], [52, 45], [38, 41], [22 + wob(), 28]]), true), inner = move(hole, e);
      s.cut = poly(hole); s.cutInner = poly(inner); s.cutInk = line(hole, o.line, r, { step: 5 }); s.cutThin = line(inner, o.line * .7, r, { step: 5 });
      return s;
    },
    // Ground: a soft slope with grass, as wide as the element
    hill(w, h, r, o) {
      const y = Math.min(70, h * .4), top = spline([[-4, y * (.5 + r() * .5)], [w * .16, y * (.25 + r() * .2)], [w * .36, y * (.6 + r() * .4)], [w * .6, y * (.1 + r() * .15)], [w * .82, y * (.55 + r() * .3)], [w + 4, y * (.2 + r() * .3)]]);
      let ink = line(top, o.line * 1.15, r); const p = walk(top, 4), clump = noise(r);
      for (let i = 0; i < p.length; i++) if (clump(i / 9) > .1) { const [x, Y] = p[i], l = 5 + r() * 12; ink += r() < .5 ? flick([x, Y + 1], [x + 3 + r() * 5, Y - l * .8], 1.7, 1.5) : flick([x, Y + 2], [x + 3 + r() * 6, Y + 3 + l * 1.3], 1.3, -2); }
      for (let i = 0; i < w / 70; i++) { const x = r() * w, Y = y + r() * Math.max(0, h - y - 12) + 8; for (let k = 0; k < 4; k++) ink += flick([x + k * 4, Y], [x + k * 5 - 4 + r() * 5, Y - 6 - r() * 7], 1.4, 1); }
      if (o.depth) { const [a, b] = [top[0], top.at(-1)], s = solid([top, edge(b, [w - 3, h], r), edge([w - 3, h], [3, h - 2], r), edge([3, h - 2], a, r)], [o.depth * .5, o.depth], r, o.line); return { ...s, ink: s.ink + ink }; } // cut out like a slice
      return { face: poly([...top, [w + 4, h + 4], [-4, h + 4]]), ink };
    },
    // A free line under a word or between parts
    rule(w, h, r, o) { return { ink: line(edge([0, h / 2], [w, h / 2], r), o.line, r, { thin: .1, lift: 40 }) + (r() < .5 ? line(edge([w * .55, h / 2 + 2.4], [w * .9, h / 2 + 1.5], r), o.line * .5, r, { thin: 0, lift: 40 }) : "") }; },
  };

  function tuft(cx, cy, R, r, w) {
    const n = Math.max(13, Math.round(11 + R * .17)), turn = r() * 6, wind = r() * 6.28, on = (a, k) => [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k]; let face = "", ink = "";
    const core = []; for (let i = 0; i < 40; i++) core.push(on(i / 40 * 6.283, .76)); face += poly(core);
    const gap = 6.283 / n;
    for (let i = 0; i < n; i++) {
      const a = turn + (i + (r() - .5) * .5) * gap, sweep = gap * (1.25 + r() * .8), far = .9 + r() * .1 + .06 * Math.cos(a - wind), tip = on(a + sweep, Math.min(1.02, far));
      const back = curve(on(a - gap * .5, .7), on(a + sweep * .3, far * 1.0), tip), belly = curve(tip, on(a + sweep * .62, .84), on(a + gap * 1.15, .7));
      face += poly([...back, ...belly, on(a + gap * .3, .6)]);
      ink += line(back, w * (.8 + r() * .5), r, { step: 5, lift: R * .2, thin: .12, shake: .2 }) + line(belly.slice(0, 5 + r() * 3 | 0), w * (.65 + r() * .4), r, { step: 5, lift: R * .12, thin: .2, shake: .2 });
      if (r() < .3) { const s = on(a + sweep * .9, far * .95); ink += flick(on(a + sweep * .5, .86), [s[0] + r() * 2, s[1]], w * .7, 2); }
    }
    for (let i = 0; i < n * 1.7; i++) { const a = r() * 6.283, k = .6 + r() * .16, l = .1 + r() * .22; ink += line(curve(on(a, k), on(a + l * .5, k + .06), on(a + l, k + .1 + r() * .05), 5), w * .42, r, { step: 4, thin: 0, lift: R * .1, shake: .1 }); }
    return { face, ink };
  }
  function trunk(mid, w0, w1, r, w) {
    const p = walk(mid, 3), n = p.length - 1, sides = [[], []], wide = (i) => mix(w0, w1, i / n) / 2, nor = (i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const on = (i, k) => { i = Math.max(0, Math.min(n, Math.round(i))); const q = nor(i); return [p[i][0] + q[0] * wide(i) * k, p[i][1] + q[1] * wide(i) * k]; };
    for (let i = 0; i <= n; i++) { sides[0].push(on(i, 1)); sides[1].push(on(i, -1)); }
    let ink = line(sides[0], w, r) + line(sides[1], w, r);
    for (let i = 2; i < n;) { // bands of strokes along the trunk
      const long = 4 + r() * 4 + w1 / 5, k = Math.max(6, wide(i) * 2.4);
      for (let q = 0; q < k; q++) { const u = -.92 + 1.84 * (q + r()) / k, a = i + (r() - .5) * 3, b = a + long * (.5 + r() * .8); ink += flick(on(r() < .5 ? a : b, u), on(r() < .5 ? b : a - 2, u + (r() - .5) * .3), (1.5 + r() * 1.7) * (w1 > 14 ? 1.35 : 1)); }
      i += long * (1.35 + r() * .7) + 1;
    }
    return { fill: poly([...sides[0], ...sides[1].reverse()]), ink };
  }

  // All paths of one drawing, for a box of w x h. o: { pen, depth, line, slack, nicks }
  const draw = (w, h, seed, o) => { const kind = o.pen.split("-")[0]; if (!PEN[kind]) throw new Error(`the-internet-of-seuss-pen: no such pen: ${o.pen}`); return PEN[kind](w, h, random(seed * 7919 + 17), o); };
  const api = (globalThis.InternetOfSeussPen = { draw, random, line, flick, spline, curve, walk, poly, tuft, edge });
  if (typeof document === "undefined") return;

  /* In the page */
  const HOSTS = ".ds-board, .ds-sign, .ds-btn, .ds-place, .ds-box, .ds-drop, .ds-badge, .ds-tag, .ds-chip, .ds-end, .ds-tooltip, .ds-tuft, .ds-tree, .ds-roof, .ds-strut, .ds-plank, .ds-hill, .ds-rule, .ds-trunk, [data-ds-pen]";
  const inks = new WeakMap(); let count = 0, clips = 0;
  const path = (kind, d) => (d ? `<path class="ds-ink__${kind}" d="${d}"/>` : "");
  function render(el) {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    const css = getComputedStyle(el), num = (name) => parseFloat(css.getPropertyValue(name)) || 0, pen = css.getPropertyValue("--pen").trim(); if (!pen || pen === "none") return;
    const old = inks.get(el), key = [w, h, pen, num("--depth")].join();
    if (old?.key === key && old.svg.parentNode === el) return;
    const seed = +el.dataset.dsSeed || old?.seed || ++count, s = draw(w, h, seed, { pen, depth: num("--depth"), line: num("--line"), slack: num("--slack"), nicks: num("--nicks") });
    const svg = old?.svg || document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ds-ink"); svg.setAttribute("aria-hidden", "true");
    if (s.e) { el.style.setProperty("--ex", f(s.e[0]) + "px"); el.style.setProperty("--ey", f(s.e[1]) + "px"); } // how far it gives way when pressed
    const back = s.order === "hole" ? "" : `<g class="ds-ink__back">${path("side", s.side)}${path("line", s.sideInk)}</g>`;
    let cut = ""; if (s.cut) { const id = `ds-cut-${++clips}`; cut = `<clipPath id="${id}"><path d="${s.cut}"/></clipPath>${path("side", s.cut)}<g clip-path="url(#${id})"><path class="ds-ink__paper" d="${s.cutInner}"/>${path("line", s.cutThin)}</g>${path("line", s.cutInk)}`; }
    svg.innerHTML = back + path("post", s.post) + path("line", s.postInk) + path("face", s.face) + (s.face && num("--dots") ? path("dots", s.face) : "") + (s.order === "hole" ? path("side", s.side) : "") + path("line", s.ink) + cut;
    if (svg.parentNode !== el) el.append(svg);
    inks.set(el, { svg, key, seed });
  }
  const sizes = new ResizeObserver((list) => list.forEach((x) => render(x.target)));
  const each = (root, fn) => { if (root.matches?.(HOSTS)) fn(root); root.querySelectorAll?.(HOSTS).forEach(fn); };
  function init(root = document) { each(root, (el) => { render(el); sizes.observe(el); }); }
  function start() {
    const defs = document.createElement("div");
    defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><pattern id="ds-dots" width="4.4" height="4.4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="2.2" cy="2.2" r="1" fill="#fff"/></pattern></svg>';
    document.body.append(defs.firstChild);
    init();
    new MutationObserver((list) => { for (const m of list) { if (m.target.closest?.(".ds-ink")) continue; if (m.type === "attributes") { if (m.target.matches(HOSTS)) init(m.target); continue; }
      m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !n.closest(".ds-ink")) init(n); }); if (inks.has(m.target)) render(m.target); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }
  api.init = init;
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
