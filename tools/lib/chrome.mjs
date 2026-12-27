// Headless Chrome over the DevTools protocol, for the tools that need more than a picture.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Returns { send, js, load, requests, errors, close }. Always call close(), also after a failure.
// gpu: true draws with the graphics processor, as a normal window does.
export async function openChrome(width, height, { gpu = false } = {}) {
  const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!existsSync(chrome)) throw new Error(`Chrome not found: ${chrome} (set CHROME)`);
  const profile = mkdtempSync(join(tmpdir(), "gui-designer-"));
  const child = spawn(chrome, ["--headless", ...(gpu ? [] : ["--disable-gpu"]), "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=0",
    `--user-data-dir=${profile}`, `--window-size=${width},${height}`, "about:blank"], { stdio: "ignore" });
  const exited = new Promise((r) => child.once("exit", r));
  const requests = [], errors = [], waiting = new Map(), listeners = new Map();
  let ws, nextId = 0;

  const send = (method, params = {}) => new Promise((ok, bad) => {
    const id = ++nextId;
    const timer = setTimeout(() => { waiting.delete(id); bad(new Error(`${method}: no answer in 20 s`)); }, 20000);
    waiting.set(id, { ok: (v) => { clearTimeout(timer); ok(v); }, bad: (e) => { clearTimeout(timer); bad(new Error(`${method}: ${e.message}`)); } });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const js = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const load = async (file) => {
    const done = new Promise((r) => listeners.set("Page.loadEventFired", r));
    await send("Page.navigate", { url: pathToFileURL(resolve(file)).href });
    await done;
  };
  const close = async () => {
    ws?.close();
    child.kill();
    await exited;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };

  try {
    const portFile = join(profile, "DevToolsActivePort");
    for (let i = 0; i < 100 && !(existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n")); i++) await sleep(100);
    if (!existsSync(portFile)) throw new Error("Chrome did not start");
    const port = readFileSync(portFile, "utf8").split("\n")[0];
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (w) m.error ? w.bad(m.error) : w.ok(m.result); }
      else {
        if (m.method === "Network.requestWillBeSent") requests.push(m.params.request.url);
        if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
        listeners.get(m.method)?.();
      }
    };
    for (const domain of ["Page", "Runtime", "Network"]) await send(`${domain}.enable`);
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  } catch (e) { await close(); throw e; }
  return { send, js, load, requests, errors, close };
}
