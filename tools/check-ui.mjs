#!/usr/bin/env node
// Use a page the way a person would, in headless Chrome, and measure what a still picture cannot show.
// Usage: tools/check-ui.mjs FILE.html|FILE.svg [WIDTHxHEIGHT] [--verbose]
//
// For every control: does it look different with the mouse over it, while pressed, and with keyboard focus
// (WCAG 2.4.13: at least a 2 px outline's worth of pixels change by 3:1)? Does a click change
// a control that has a state? For the page: contrast of all text against the pixels behind it, sideways
// overflow, requests outside the folder, script errors, and movement when reduced motion is asked for.
// An SVG is opened at the width of its viewBox, and needs width and height attributes, so that it scrolls. Its controls are the focusable groups with a role; clicks are not tried.
// Hover and press are not expected of busy buttons and scroll areas. Leaves out disabled controls, and controls in [data-demo="states"], which are fixed in one state.
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { inflateSync } from "node:zlib";
import { openChrome } from "./lib/chrome.mjs";

const args = process.argv.slice(2);
const verbose = args.includes("--verbose");
const [file, size = "1280x800"] = args.filter((a) => a !== "--verbose");
const stop = (msg) => { console.error(`check-ui: ${msg}`); process.exit(1); };
if (!file) stop("usage: check-ui.mjs FILE.html|FILE.svg [WIDTHxHEIGHT] [--verbose]");
if (!existsSync(file)) stop(`no such file: ${file}`);
if (!/^[1-9]\d*x[1-9]\d*$/.test(size)) stop(`bad size: ${size} (want e.g. 1280x800)`);
const isSvg = /\.svg$/i.test(file);
const box = isSvg && readFileSync(file, "utf8").match(/<svg[^>]*?viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
if (isSvg && !box) stop("the SVG has no viewBox");
const [wide, height] = size.split("x").map(Number);
const width = isSvg ? Math.ceil(box[2]) : wide;
const failures = [];
let chrome, send, js;
async function load() { await chrome.load(file); await js(HELPERS); }

/* Pictures */
function decode(base64) {
  const png = Buffer.from(base64, "base64");
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), n = png[25] === 6 ? 4 : 3;
  const parts = [];
  for (let o = 8; o < png.length;) {
    const len = png.readUInt32BE(o);
    if (png.toString("latin1", o + 4, o + 8) === "IDAT") parts.push(png.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts)), line = w * n, out = Buffer.alloc(line * h);
  for (let y = 0; y < h; y++) {
    const kind = raw[y * (line + 1)];
    for (let x = 0; x < line; x++) {
      const at = y * line + x, a = x >= n ? out[at - n] : 0, b = y ? out[at - line] : 0, c = x >= n && y ? out[at - line - n] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      out[at] = raw[y * (line + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][kind];
    }
  }
  return { w, h, at: (x, y) => { const i = (y * w + x) * n; return [out[i], out[i + 1], out[i + 2]]; } };
}
const shot = async (clip) => decode((await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, ...(clip && { clip: { ...clip, scale: 1 } }) })).data);
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function compare(a, b) {
  let changed = 0, strong = 0, most = 0;
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
    const p = a.at(x, y), q = b.at(x, y), d = Math.max(...p.map((v, i) => Math.abs(v - q[i])));
    if (d > 2) { changed++; most = Math.max(most, d); if (ratio(p, q) >= 3) strong++; }
  }
  return { changed, strong, most };
}

/* In the page */
const HELPERS = `(() => {
  const T = window.__ui = {}, root = document.body || document.documentElement;
  const drawn = (e) => e instanceof SVGElement;
  T.style = (css) => { const s = document.createElementNS(root.namespaceURI, "style"); s.textContent = css; (document.head || root).append(s); };
  const visible = (e) => { if (e.checkVisibility && !e.checkVisibility()) return false; const r = e.getClientRects()[0]; return r && r.width > 0 && getComputedStyle(e).visibility !== "hidden"; };
  T.off = (e) => !!e.closest(":disabled, [aria-disabled=true]") || (e.matches("label") && e.control?.disabled);
  T.list = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')]
    .filter((e) => visible(e) && !T.off(e) && !e.closest("[data-demo=states]"));
  // A hidden or transparent input is shown by its label, and one without a surface by the frame around it
  T.face = (e) => { if (drawn(e) && !e.querySelector(":scope > :is(rect, path, use)")) return e.parentElement; const s = getComputedStyle(e);
    if (e.matches("input:not([type=range])") && s.opacity !== "0" && s.borderTopWidth === "0px" && s.backgroundColor === "rgba(0, 0, 0, 0)" && s.backgroundImage === "none") return e.parentElement;
    return (s.opacity === "0" || s.clipPath !== "none" || e.offsetWidth < 4) && e.closest("label") || e; };
  T.name = (e) => (e.getAttribute("aria-label") || e.labels?.[0]?.textContent || e.textContent || e.placeholder || "").trim().replace(/\\s+/g, " ").slice(0, 28);
  T.info = T.list.map((e) => ({ what: e.tagName.toLowerCase() + (e.type && e.tagName === "INPUT" ? ":" + e.type : "") + (e.classList[0] ? "." + e.classList[0] : ""),
    name: T.name(e), still: e.getAttribute('aria-busy') === 'true' || e.matches("[tabindex]:not(a, button, input, select, textarea, svg [role]:not([role=tabpanel], [role=region]))"),
    state: !drawn(e) && e.matches("input[type=checkbox], input[type=radio], summary, [role=tab], [aria-expanded]:not(input), [aria-pressed]") }));
  T.box = (i) => { const e = T.face(T.list[i]); e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const r = e.getBoundingClientRect(), l = e.matches("label") ? null : T.list[i].closest("label")?.getBoundingClientRect();
    const corner = Math.min(parseFloat(drawn(e) ? e.querySelector("rect")?.getAttribute("rx") : getComputedStyle(e).borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
    return { round: 2 * (r.width + r.height) - (8 - 2 * Math.PI) * corner, x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, cx: r.x + Math.min(r.width / 2, innerWidth - r.x - 2), cy: r.y + Math.min(r.height, innerHeight - r.y) / 2, label: !!l }; };
  T.still = () => { T.style("*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}"); };
  T.status = (e) => [e.checked, e.indeterminate, e.getAttribute("aria-expanded"), e.getAttribute("aria-selected"), e.getAttribute("aria-pressed"), e.parentElement.open].join();
  // The first element that sticks out sideways, and is not in a scroll container
  T.outside = () => { for (const e of drawn(root) ? [] : root.querySelectorAll("*")) { const r = e.getBoundingClientRect(); let p = e;
      if (r.width < 2 || drawn(e) || !visible(e) || (r.right <= innerWidth + 1 && r.left >= -1)) continue;
      while ((p = p.parentElement) && p !== root && getComputedStyle(p).overflowX === "visible"); if (!p || p === root) return e.tagName.toLowerCase() + (e.className ? "." + e.className : ""); } return ""; };
  // The part of a text box that its scroll containers do not hide
  const shown = (e, { x, y, width, height }) => { let r = x + width, b = y + height;
    for (let p = e; p && p !== root; p = p.parentElement) { const s = getComputedStyle(p), c = p.getBoundingClientRect();
      if (s.overflowX !== "visible" && s.display !== "inline") { x = Math.max(x, c.left); r = Math.min(r, c.right); }
      if (s.overflowY !== "visible" && s.display !== "inline") { y = Math.max(y, c.top); b = Math.min(b, c.bottom); } }
    return { x: x + scrollX, y: y + scrollY, w: r - x, h: b - y }; };
  T.texts = () => {
    const found = [], add = (e, style, rects, text) => {
      let opacity = 1; for (let p = e; p; p = p.parentElement) opacity *= getComputedStyle(p).opacity;
      if (!opacity || T.off(e) || e.closest("label:has(:disabled)") || !visible(e)) return;
      const px = parseFloat(style.fontSize);
      found.push({ text: text.trim().replace(/\\s+/g, " ").slice(0, 30), color: drawn(e) ? style.fill : style.color, opacity, large: px >= 24 || (px >= 18.66 && style.fontWeight >= 700),
        rects: [...rects].map((r) => shown(e, r)).filter((r) => r.w > 0 && r.h > 0) });
    };
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode, e = n.parentElement;
      if (!n.data.trim() || e.closest("script, style, title, desc, option, select, textarea")) continue;
      let clipped = false; for (let p = e; p; p = p.parentElement) clipped ||= getComputedStyle(p).clipPath === "inset(50%)";
      if (clipped) continue;                                       // there for screen readers only
      const range = document.createRange(); range.selectNodeContents(n);
      add(e, getComputedStyle(e), range.getClientRects(), n.data);
    }
    for (const e of document.querySelectorAll("input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=file]), select, textarea")) {
      const r = e.getBoundingClientRect(), empty = !e.value;
      add(e, getComputedStyle(e, empty ? "::placeholder" : null), [{ x: r.x + 12, y: r.y + r.height / 4, width: Math.max(4, r.width - 50), height: r.height / 2 }], e.value || e.placeholder || "");
    }
    return found;
  };
})()`;

const mouse = (type, x, y, extra = {}) => send("Input.dispatchMouseEvent", { type, x, y, ...extra });
const left = { button: "left", clickCount: 1 };
const away = () => mouse("mouseMoved", 1, 1);
const paint = () => js("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");

async function main() {
  chrome = await openChrome(width, height);
  ({ send, js } = chrome);
  const { requests, errors } = chrome;

  /* 1. The page */
  await load();
  const across = await js("document.documentElement.scrollWidth");
  if (across > width) failures.push(`page is ${across} px wide in a ${width} px window`);
  const out = await js("__ui.outside()");                          // also when the page clips what sticks out
  if (out) failures.push(`${out} sticks out of the window at the side`);
  const full = isSvg ? Math.ceil(box[3]) : await js("Math.ceil(document.documentElement.scrollHeight)");
  await js("__ui.still()");
  const texts = await js("__ui.texts()");
  await js(`__ui.style("*,*::before,*::after,*::placeholder{color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;-webkit-text-fill-color:transparent!important}text,tspan{fill:transparent!important}")`);
  await js(`document.querySelectorAll("*").forEach((e) => { if (getComputedStyle(e).backgroundClip.includes("text")) e.style.background = "none"; })`); // letters painted with a background
  const back = await shot({ x: 0, y: 0, width, height: full });
  let lowest = { ratio: 99 };
  for (const t of texts) {
    const [r, g, b, a = 1] = t.color.match(/[\d.]+/g).map(Number);
    const ratios = [];
    for (const box of t.rects) for (let y = Math.max(0, Math.floor(box.y)); y < Math.min(back.h, box.y + box.h); y += 2)
      for (let x = Math.max(0, Math.floor(box.x)); x < Math.min(back.w, box.x + box.w); x += 2) {
        const under = back.at(x, y), k = a * t.opacity;
        ratios.push(ratio([r, g, b].map((v, i) => v * k + under[i] * (1 - k)), under));
      }
    if (!ratios.length) continue;                                  // scrolled out of its container
    ratios.sort((x, y) => x - y);
    t.ratio = ratios[Math.floor(ratios.length * .05)];             // the worst 5% of the pixels behind it
    if (t.ratio < lowest.ratio) lowest = t;
    if (t.ratio < (t.large ? 3 : 4.5)) failures.push(`contrast ${t.ratio.toFixed(2)}: "${t.text}"`);
  }
  console.log(`text: ${texts.length} pieces, lowest contrast ${lowest.ratio.toFixed(2)} ("${lowest.text}")`);

  /* 2. Each control: hover, press, focus */
  await load();
  await js("__ui.still()");
  const controls = await js("__ui.info");
  const totals = { hover: 0, press: 0, focus: 0 };
  for (const [i, c] of controls.entries()) {
    const id = `${c.what} "${c.name}"`;
    await away();
    await js("document.activeElement?.blur()");
    const box = await js(`__ui.box(${i})`);
    const pad = 10, x = Math.max(0, Math.floor(box.x - pad)), y = Math.max(0, Math.floor(box.y - pad));
    const clip = { x, y, width: Math.ceil(Math.min(box.w + 2 * pad, width - x)), height: Math.ceil(box.h + 2 * pad) };
    const look = async () => { await paint(); return shot(clip); };
    const rest = await look();
    await mouse("mouseMoved", box.cx, box.cy);
    const hover = compare(rest, await look());
    await mouse("mousePressed", box.cx, box.cy, left);
    const over = await look();
    await away();                                                  // let go elsewhere, so it is not a click. A select has opened: close it
    await mouse("mouseReleased", 1, 1, left);
    if (c.what.startsWith("select")) for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    const press = compare(rest, over);
    await js("document.activeElement?.blur()");
    const again = await look();
    await js(`__ui.list[${i}].focus({ preventScroll: true, focusVisible: true })`);
    const focus = compare(again, await look());
    const need = 2 * box.round;
    const fails = [];
    if (!c.still) {
      if (!hover.changed) fails.push("hover changes nothing");
      if (!press.changed) fails.push("press changes nothing");
    }
    if (focus.strong < need * .95) fails.push(`focus ring too weak: ${focus.strong} px at 3:1, want ${Math.round(need)}`);
    if (!c.still) { totals.hover += hover.changed > 0; totals.press += press.changed > 0; }
    totals.focus += focus.strong >= need * .95;
    if (verbose) console.log(`${id}: hover ${hover.changed} px (max ${hover.most}), press ${press.changed} px (max ${press.most}), focus ${focus.strong} px at 3:1 (want ${Math.round(need)})`);
    fails.forEach((f) => failures.push(`${id}: ${f}`));
  }
  const pointed = controls.filter((c) => !c.still).length;
  console.log(`controls: ${controls.length}; hover shows on ${totals.hover}/${pointed}, press on ${totals.press}/${pointed}, focus ring on ${totals.focus}/${controls.length}`);

  /* 3. A click changes the state, and the look, of controls that have one */
  let changed = 0;
  const stateful = controls.flatMap((c, i) => (c.state ? [i] : []));
  for (const i of stateful) {
    await load();
    await js("__ui.still()");
    const c = controls[i], box = await js(`__ui.box(${i})`);
    const checkedRadio = await js(`(({ type, checked, ariaSelected }) => (type === "radio" && checked) || ariaSelected === "true")(__ui.list[${i}])`);
    if (checkedRadio) { changed++; continue; }                     // choosing the chosen one again changes nothing
    const clip = { x: Math.max(0, box.x - 4), y: Math.max(0, box.y - 4), width: box.w + 8, height: box.h + 8 };
    const look = async () => { await away(); await js("document.activeElement?.blur()"); await paint(); return shot(clip); };
    const before = await look(), was = await js(`__ui.status(__ui.list[${i}])`);
    await mouse("mouseMoved", box.cx, box.cy);
    await mouse("mousePressed", box.cx, box.cy, left);
    await mouse("mouseReleased", box.cx, box.cy, left);
    const now = await js(`__ui.status(__ui.list[${i}])`), diff = compare(before, await look());
    if (was === now) failures.push(`${c.what} "${c.name}": a click does not change its state`);
    else if (!diff.changed) failures.push(`${c.what} "${c.name}": its new state looks the same`);
    else changed++;
  }
  console.log(`state: ${changed}/${stateful.length} change with a click`);

  /* 4. The Tab key reaches every control, except the other members of a group with arrow keys */
  await load();
  const reached = new Set();
  for (let n = 0; n < controls.length + 40; n++) {
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    const now = await js("({ i: __ui.list.indexOf(document.activeElement), ring: document.activeElement.matches(':focus-visible') || [document.activeElement, __ui.face(document.activeElement)].some((e) => { const s = getComputedStyle(e); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0; }) })");
    if (now.i >= 0) { reached.add(now.i); if (!now.ring) failures.push(`${controls[now.i].what} "${controls[now.i].name}": Tab does not show focus`); }
  }
  const groups = await js("__ui.list.map((e) => e.type === 'radio' || e.tabIndex < 0)");
  const missed = controls.filter((c, i) => !reached.has(i) && !groups[i]);
  missed.forEach((c) => failures.push(`${c.what} "${c.name}": not reached with Tab`));
  console.log(`keyboard: Tab reaches ${reached.size}; ${controls.length - reached.size - missed.length} more are in groups (arrow keys) or have tabindex -1`);

  /* 5. Reduced motion */
  const moving = `(() => { let n = 0; for (const e of document.querySelectorAll("*")) for (const p of [null, "::before", "::after"]) {
    const s = getComputedStyle(e, p); if (s.transitionDuration.split(",").some((t) => parseFloat(t) > .01)) n++; } return n; })()`;
  await load();
  const usual = await js(moving);
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await load();
  const reduced = await js(moving);
  const animated = await js(`document.getAnimations().filter((a) => a.effect.getKeyframes().some((k) => k.transform || k.translate || k.rotate || k.scale)).length`);
  if (reduced || animated) failures.push(`reduced motion: ${reduced} elements keep transitions, ${animated} animations move`);
  console.log(`motion: ${usual} elements with transitions, ${reduced} with reduced motion`);

  const home = pathToFileURL(dirname(resolve(file))).href + "/";
  for (const url of new Set(requests)) if (!url.startsWith("data:") && !url.startsWith(home) && !url.startsWith("blob:")) failures.push(`request outside the folder: ${url}`);
  for (const e of new Set(errors)) failures.push(`script error: ${e}`);
}

let crash;
try { await main(); } catch (e) { crash = e; }
await chrome?.close();
if (crash) stop(crash.message);
failures.forEach((f) => console.error(`FAIL ${f}`));
if (failures.length) stop(`${failures.length} problems`);
console.log("no problems");
