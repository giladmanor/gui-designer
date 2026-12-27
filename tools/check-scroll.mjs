#!/usr/bin/env node
// Measure how smoothly a page scrolls and what it weighs, in headless Chrome.
// Usage: tools/check-scroll.mjs FILE.html [WIDTHxHEIGHT] [--cpu]
//
// Scrolls to the end and back, like a finger on a trackpad, and times the frames. Says what share came late (over 1.5
// times the 60 Hz frame), the slowest one, and the size of the files that the page loads. Fails if over 5% of the frames are late.
// --cpu draws without the graphics processor: a slow computer. Run it alone: other work on the computer makes frames late.
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { openChrome } from "./lib/chrome.mjs";

const args = process.argv.slice(2), cpu = args.includes("--cpu");
const [file, size = "1280x800"] = args.filter((a) => a !== "--cpu");
const stop = (msg) => { console.error(`check-scroll: ${msg}`); process.exit(1); };
if (!file) stop("usage: check-scroll.mjs FILE.html [WIDTHxHEIGHT] [--cpu]");
if (!existsSync(file)) stop(`no such file: ${file}`);
if (!/^[1-9]\d*x[1-9]\d*$/.test(size)) stop(`bad size: ${size} (want e.g. 1280x800)`);
const [width, height] = size.split("x").map(Number);
let chrome, crash, late = 0;
try {
  chrome = await openChrome(width, height, { gpu: !cpu });
  const { send, js } = chrome;
  await chrome.load(file);
  await js("new Promise((r) => setTimeout(r, 600))");
  const far = await js("document.documentElement.scrollHeight - innerHeight");
  if (far < 1) throw new Error("the page is not higher than the window: nothing to scroll");
  await js("window.__t = []; window.__top = 0; (function f(t) { __t.push(t); __top = Math.max(__top, scrollY); if (!window.__done) requestAnimationFrame(f); })(performance.now())");
  const step = Math.min(far, 3000);                                // each gesture has to answer within the time limit
  for (const way of [-1, 1]) for (let left = far; left > 0; left -= step)
    await send("Input.synthesizeScrollGesture", { x: width / 2, y: height / 2, yDistance: way * Math.min(left, step), speed: 1600, gestureSourceType: "mouse", preventFling: true });
  const [times, top] = await js("(window.__done = true, [__t, __top])");
  if (top < far * .9) throw new Error(`scrolled only ${Math.round(top)} of ${far} px`);
  const d = times.slice(2).map((t, i) => t - times[i + 1]).sort((a, b) => a - b);
  late = d.filter((v) => v > 25).length / d.length;
  console.log(`scroll (${cpu ? "cpu" : "gpu"}): ${far} px and back, ${d.length} frames, median ${d[d.length >> 1].toFixed(1)} ms, 95% within ${d[Math.floor(d.length * .95)].toFixed(1)} ms, slowest ${d.at(-1).toFixed(0)} ms, ${(late * 100).toFixed(1)}% late`);
  const files = [...new Set(chrome.requests)].filter((u) => u.startsWith("file:")).map((u) => statSync(fileURLToPath(u.split(/[?#]/)[0])).size);
  console.log(`weight: ${files.length} files, ${Math.round(files.reduce((a, b) => a + b, 0) / 1024)} KB`);
} catch (e) { crash = e; }
await chrome?.close();
if (crash) stop(crash.message);
if (late > .05) stop("too many late frames");
