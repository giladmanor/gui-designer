#!/usr/bin/env node
// Make a contact sheet of a motion, to look for jumps, flicker and half-finished states.
// Usage: tools/motion-sheet.mjs FILE.html|FILE.svg OUT.png "JS THAT STARTS IT" [--area=SELECTOR|x,y,w,h] [--before="JS"] [--every=40] [--count=12]
//        [--columns=3] [--scale=1] [--width=1280]
//
// Chrome runs its transitions and animations 25 times slower, so that every frame can be taken; the times on the sheet are the real ones.
// --before gets the page ready (it has time to come to rest). --area is a part of the page: an element, or a box in page coordinates.
// Timers in scripts are not slowed. Fails if the page has a script error.
import { existsSync, writeFileSync } from "node:fs";
import { openChrome } from "./lib/chrome.mjs";

const args = process.argv.slice(2), given = args.filter((a) => a.startsWith("--")), [file, out, start] = args.filter((a) => !a.startsWith("--"));
const option = (name, usual) => given.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? usual;
const stop = (msg) => { console.error(`motion-sheet: ${msg}`); process.exit(1); };
if (!start) stop('usage: motion-sheet.mjs FILE OUT.png "JS" [--area=...] [--before="JS"] [--every=40] [--count=12] [--columns=3] [--scale=1] [--width=1280]');
if (!existsSync(file)) stop(`no such file: ${file}`);
const number = (name, usual) => { const v = +option(name, usual); if (!(v > 0)) stop(`bad --${name}`); return v; };
const every = number("every", 40), count = number("count", 12), columns = number("columns", 3), scale = number("scale", 1), width = number("width", 1280);
const RATE = .04, wait = (ms) => new Promise((r) => setTimeout(r, ms));
let chrome, crash;
try {
  chrome = await openChrome(width, 900);
  const { send, js } = chrome, area = option("area", `0,0,${width},900`);
  await chrome.load(file);
  await wait(1200);
  await js(`${option("before", "0")}; 0`);
  await wait(700);
  let box = /^[\d.,]+$/.test(area) ? area.split(",").map(Number)
    : await js(`(() => { const r = document.querySelector(${JSON.stringify(area)})?.getBoundingClientRect(); return r && [r.x + scrollX - 12, r.y + scrollY - 12, r.width + 24, r.height + 24]; })()`);
  if (box?.length !== 4) throw new Error(`nothing at --area=${area}`);
  const [x, y, w, h] = box, pictures = [];
  await js(`scrollTo(0, ${y - 60}); 0`);
  await wait(200);
  await send("Animation.enable");
  await send("Animation.setPlaybackRate", { playbackRate: RATE });
  await js(`${start}; 0`);
  const from = Date.now();
  for (let i = 0; i < count; i++) {
    await wait(Math.max(0, from + i * every / RATE - Date.now()));
    pictures.push((await send("Page.captureScreenshot", { format: "png", clip: { x, y, width: w, height: h, scale } })).data);
  }
  await send("Emulation.setDeviceMetricsOverride", { width: Math.ceil((w * scale + 6) * columns), height: Math.ceil(Math.ceil(count / columns) * (h * scale + 26)), deviceScaleFactor: 1, mobile: false });
  if (/\.svg$/i.test(file)) await send("Page.navigate", { url: "about:blank" }), await wait(200);   // an SVG page would read the sheet as XML
  const { frameTree } = await send("Page.getFrameTree");
  await send("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<body style="margin:0;background:#777;display:grid;grid-template-columns:repeat(${columns},max-content);gap:6px;font:14px sans-serif;color:#fff">${pictures.map((p, i) => `<div>${i * every} ms<br><img src="data:image/png;base64,${p}"></div>`).join("")}` });
  await wait(300);
  writeFileSync(out, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  if (chrome.errors.length) throw new Error(`script error: ${chrome.errors[0]}`);
  console.log(out);
} catch (e) { crash = e; }
await chrome?.close();
if (crash) stop(crash.message);
