#!/usr/bin/env node
// Lay a themed HTML page out in Chrome and write it as real SVG: groups, rects, <text> and <use>.
// Usage: tools/html-to-svg.mjs PAGE.html THEME.svg OUT.svg [WIDTH]
//
// THEME.svg gives the root's <style> and <defs>; OUT gets them unchanged, then the page. OUT may be THEME.
// The tool copies structure and geometry, not paint. How things look comes from the <style> of THEME:
//   element with a class          <g class="same classes and is-STATE">, or <text class> if it only holds text
//   its painted box               <rect class="mu-face"> (or a <path>, if its corners differ)
//   #CLASS-STATE or #CLASS symbol <use> instead of the box. A modifier (a--b) is tried as a-b, before the
//                                 states on, off, mixed, selected and disabled
//   ::before, ::after             <use> of #CLASS-before or -after, or else <rect class="mu-before">, if positioned
//   control                       role, tabindex, ARIA states and a <rect class="mu-ring"> for its focus
//   ::after with --cut: 1         not drawn, but taken out of the box: the inside of an elbow. Box and cut have one round corner each
//   data-demo, else id            the id of the group. A hidden tab panel is kept with display="none"
// Custom properties of the page can say what the tool cannot see: --range-thumb, --range-track and --range-round (sizes of a
// slider, else 30, 15 and 7.5 px) and --ring (distance of the focus ring, which then
// has the corners of the control).
// The prefix (here mu) is the one of the class on <body>. Inline <svg> is copied.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { openChrome } from "./lib/chrome.mjs";

const [page, theme, out, width = "1280"] = process.argv.slice(2);
const stop = (msg) => { console.error(`html-to-svg: ${msg}`); process.exit(1); };
if (!out) stop("usage: html-to-svg.mjs PAGE.html THEME.svg OUT.svg [WIDTH]");
for (const f of [page, theme]) if (!existsSync(f)) stop(`no such file: ${f}`);
if (!/^[1-9]\d*$/.test(width)) stop(`bad width: ${width}`);
const source = readFileSync(theme, "utf8");
const head = source.match(/<style>[\s\S]*?<\/style>\s*<defs[\s\S]*?<\/defs>/)?.[0];
if (!head) stop(`${theme} needs a <style> followed by a <defs>`);
const symbols = [...head.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);

const CONVERT = (symbolList) => {
  const prefix = document.body.classList[0], symbols = new Set(symbolList), usedIds = new Set(symbolList);
  const n = (v) => String(+v.toFixed(1));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const canvas = document.createElement("canvas").getContext("2d");
  const style = (e, p) => getComputedStyle(e, p);
  const clear = (c) => /^rgba\(.*, 0\)$/.test(c) || c === "transparent";
  const painted = (s) => !clear(s.backgroundColor) || s.backgroundImage !== "none" || s.boxShadow !== "none" || parseFloat(s.borderBottomWidth) > 2 || (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none");
  const VALUE = "input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=file]), select, textarea";
  let clips = 0;

  function states(e) {
    const s = [], a = (k) => e.getAttribute(k);
    if (e.disabled || a("aria-disabled") === "true" || (e.matches("label") && e.querySelector(":disabled"))) s.push("disabled");
    if (e.indeterminate) s.push("mixed");
    else if (e.matches("input[type=checkbox], input[type=radio]")) s.push(e.checked ? "on" : "off");
    if (a("aria-selected") === "true" || (e.matches("label, tr") && e.querySelector(":checked"))) s.push("selected");
    if (a("aria-current")) s.push("current");
    if (a("aria-invalid") === "true" || (!e.matches(VALUE) && e.matches(":has(> [aria-invalid=true])"))) s.push("invalid");
    if (a("aria-busy") === "true") s.push("busy");
    if (e.readOnly && !e.disabled) s.push("readonly");
    if (a("aria-sort")) s.push("sorted", a("aria-sort"));
    if (a("aria-expanded") === "true" || e.parentElement?.matches("details[open]") && e.matches("summary")) s.push("open");
    return s;
  }
  function symbolFor(classes, now) {
    for (const c of [...classes].reverse()) {
      if (c.includes("--") && symbols.has(c.replace("--", "-"))) return c.replace("--", "-");
      for (const s of now) if (symbols.has(`${c}-${s}`)) return `${c}-${s}`;
      if (symbols.has(c)) return c;
    }
  }
  // A box as <rect>, or as <path> when its corners differ
  function shape(cls, x, y, w, h, s, extra = "") {
    const b = s.borderTopStyle !== "none" ? parseFloat(s.borderTopWidth) || 0 : 0;
    let r = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => parseFloat(s[`border${c}Radius`]) || 0);
    const fit = Math.min(1, w / (r[0] + r[1] || 1), w / (r[2] + r[3] || 1), h / (r[0] + r[3] || 1), h / (r[1] + r[2] || 1));
    r = r.map((v) => Math.max(0, v * fit - b / 2));
    x += b / 2; y += b / 2; w -= b; h -= b;
    if (r.every((v) => v === r[0])) return `<rect class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r[0] ? ` rx="${n(r[0])}"` : ""}${extra}/>`;
    const arc = (v, dx, dy) => (v ? `a${n(v)} ${n(v)} 0 0 1 ${n(dx)} ${n(dy)}` : "");
    return `<path class="${cls}" d="M${n(x + r[0])} ${n(y)}h${n(w - r[0] - r[1])}${arc(r[1], r[1], r[1])}v${n(h - r[1] - r[2])}${arc(r[2], -r[2], r[2])}h${n(r[2] + r[3] - w)}${arc(r[3], -r[3], -r[3])}v${n(r[0] + r[3] - h)}${arc(r[0], r[0], -r[0])}z"${extra}/>`;
  }
  // An elbow: the box, with one round outer corner, less its ::after, which has the round inner corner
  function elbow(cls, x, y, w, h, s, cut) {
    const corner = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].find((c) => parseFloat(s[`border${c}Radius`])) || "TopLeft";
    const R = parseFloat(s[`border${corner}Radius`]) || 0, r = parseFloat(cut[`border${corner}Radius`]) || 0;
    const right = corner.endsWith("Right"), low = corner.startsWith("Bottom");
    const rail = parseFloat(right ? cut.right : cut.left), beam = parseFloat(low ? cut.bottom : cut.top);
    const X = (v) => n(right ? x + w - v : x + v), Y = (v) => n(low ? y + h - v : y + v), turn = right === low ? 1 : 0;
    return `<path class="${cls}" d="M${X(0)} ${Y(h)}V${Y(R)}A${n(R)} ${n(R)} 0 0 ${turn} ${X(R)} ${Y(0)}H${X(w)}V${Y(beam)}H${X(rail + r)}A${n(r)} ${n(r)} 0 0 ${1 - turn} ${X(rail)} ${Y(beam + r)}V${Y(h)}z"/>`;
  }
  const use = (id, x, y, w, h) => `<use href="#${id}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`;

  function pseudo(e, which, o) {
    const s = style(e, `::${which}`);
    if (s.content === "none" || s.content === "normal" || s.position !== "absolute" || s.opacity === "0") return "";
    let cb = e;
    while (cb && style(cb).position === "static") cb = cb.parentElement;
    const r = cb.getBoundingClientRect(), c = style(cb);
    const x = r.x + (parseFloat(c.borderLeftWidth) || 0) + parseFloat(s.left) - o.x, y = r.y + (parseFloat(c.borderTopWidth) || 0) + parseFloat(s.top) - o.y;
    const w = parseFloat(s.width), h = parseFloat(s.height);
    const id = [...e.classList].map((k) => `${k}-${which}`).find((k) => symbols.has(k));
    return id ? use(id, x, y, w, h) : painted(s) ? shape(`${prefix}-${which}`, x, y, w, h, s) : "";
  }

  // The lines of a text node, or of an element's value, as { text, x, w, base }
  function lines(node, s) {
    canvas.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = canvas.measureText("x"), found = [], range = document.createRange(), t = node.data;
    for (let i = 0; i < t.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getClientRects()[0];
      if (!r || !r.width) continue;
      const last = found.at(-1), base = r.y + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
      if (last && Math.abs(last.base - base) < 2) { last.text += t[i]; last.w = r.right - last.x; }
      else if (t[i].trim()) found.push({ text: t[i], x: r.x, w: r.width, base });
    }
    return found.map((l) => ({ ...l, text: l.text.replace(/\s+/g, " ").trimEnd() })).filter((l) => l.text.trim());
  }
  function valueLines(e) {
    const s = style(e), r = e.getBoundingClientRect(), d = document.createElement("div");
    const f = (v, o) => new Date(`${v}`).toLocaleString("en-US", o);
    let text = e.matches("select") ? e.selectedOptions[0]?.textContent.trim() : e.value;
    if (e.type === "password") text = "\u2022".repeat(text.length);
    if (e.type === "date" && text) text = f(`${text}T00:00`, { year: "numeric", month: "2-digit", day: "2-digit" });
    const empty = !text;
    if (empty) text = e.placeholder;
    if (!text) return { empty, list: [] };
    d.textContent = text;
    d.style.cssText = `position:fixed;box-sizing:border-box;left:${r.x}px;top:${r.y}px;width:${r.width}px;font:${s.font};letter-spacing:${s.letterSpacing};text-align:${s.textAlign};border:0 solid transparent;` +
      `padding:0 ${s.paddingRight} 0 ${s.paddingLeft};border-width:0 ${s.borderRightWidth} 0 ${s.borderLeftWidth};` +
      (e.matches("textarea") ? `padding-top:${parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth)}px;white-space:pre-wrap;line-height:${s.lineHeight}` : `white-space:pre;line-height:${r.height}px`);
    document.body.append(d);
    const list = lines(d.firstChild, style(d));
    d.remove();
    return { empty, list };
  }

  const ROLES = { button: "button", summary: "button", textarea: "textbox", select: "combobox", checkbox: "checkbox", radio: "radio", range: "slider", search: "searchbox", number: "spinbutton", color: "button", file: "button" };
  const label = (e) => (e.getAttribute("aria-label") || e.labels?.[0]?.textContent || document.getElementById(e.getAttribute("aria-labelledby"))?.textContent || "").trim().replace(/\s+/g, " ");
  function aria(e, now, focusable) {
    const at = {};
    const role = e.getAttribute("role") || ROLES[e.type] || ROLES[e.localName] || (e.matches("input") ? "textbox" : "");
    if (role && !(e.localName === "a")) at.role = role;
    if (focusable && e.localName !== "a") at.tabindex = 0;
    for (const a of e.attributes) if (/^aria-(checked|selected|current|expanded|pressed|invalid|sort|value\w+|busy|label)$/.test(a.name)) at[a.name] = a.value;
    if (now.includes("mixed")) at["aria-checked"] = "mixed";
    else if (e.matches("input[type=checkbox], input[type=radio]")) at["aria-checked"] = e.checked;
    if (e.matches("summary")) at["aria-expanded"] = e.parentElement.open;
    if (e.type === "range") Object.assign(at, { "aria-valuemin": e.min || 0, "aria-valuemax": e.max || 100, "aria-valuenow": e.value });
    if (now.includes("disabled")) at["aria-disabled"] = true;
    if (at.role && label(e)) at["aria-label"] = label(e);
    return at;
  }
  const attrs = (o) => Object.entries(o).map(([k, v]) => ` ${k}="${esc(String(v))}"`).join("");

  // Returns lines of markup for e. o: origin of the group it goes in. up: the element whose font it inherits
  function walk(e, o, up, pad) {
    if (e.matches("script, style, option, dialog, br, link")) return [];
    let shown = "";
    if (e.hidden && e.matches("[role=tabpanel]")) {
      const r = document.querySelector("[role=tabpanel]:not([hidden])").getBoundingClientRect();
      e.hidden = false;
      e.style.cssText = `position:fixed;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:auto`;
      shown = ' display="none"';
    }
    const s = style(e), r = e.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || !e.checkVisibility()) return [];
    const unseen = s.opacity === "0" || s.clipPath === "inset(50%)";
    if (e.localName === "svg") {
      if (!r.width) return [];                                       // holds definitions only
      const copy = e.cloneNode(true);
      for (const [k, v] of [["x", n(r.x - o.x)], ["y", n(r.y - o.y)], ["width", n(r.width)], ["height", n(r.height)]]) copy.setAttribute(k, v);
      copy.removeAttribute("aria-labelledby");
      let text = new XMLSerializer().serializeToString(copy).replace(' xmlns="http://www.w3.org/2000/svg"', "").replace(/>\s*</g, `>\n${pad}  <`).replace(/\n\s*<\/svg>$/, `\n${pad}</svg>`).split("\n").map((l) => l.trimEnd());
      text[0] = pad + text[0];
      if (!parseFloat(s.borderTopLeftRadius)) return text;
      const id = `clip-${++clips}`;
      return [`${pad}<clipPath id="${id}">${shape("", r.x - o.x, r.y - o.y, r.width, r.height, s).replace(' class=""', "")}</clipPath>`,
        `${pad}<g clip-path="url(#${id})">`, ...text.map((l) => "  " + l), `${pad}</g>`];
    }
    const classes = [...e.classList].filter((c) => c === prefix || c.startsWith(prefix + "-") || c.startsWith("is-"));
    const now = states(e), symbol = unseen ? null : symbolFor(classes, now);
    const inner = e.matches("label") && [...e.querySelectorAll("input")].find((i) => style(i).opacity === "0");
    // A button or link without paint at rest gets a face too, to catch the mouse and for hover and press
    const isPainted = !unseen && !symbol && e !== document.body && (painted(s) || !!inner || e.matches("a[href], button, summary"));
    const wanted = e.dataset.demo || e.id;
    const id = wanted && !usedIds.has(wanted) ? wanted : "";
    const off = now.includes("disabled");
    const focusable = !off && e.matches("a[href], button, input, select, textarea, summary, [tabindex='0']:not([role=region], [role=tabpanel])");   // nothing scrolls here
    if (r.width < 2 && !focusable) return [];
    // An unseen input: its label is the control
    if (unseen && e.matches("input")) return [];
    const control = inner || e;
    const group = classes.length || id || now.includes("sorted") || focusable || isPainted;
    const me = group ? e : up;
    const place = isPainted || symbol || e.dataset.demo || focusable || inner;
    const at = place ? { x: r.x, y: r.y } : o;
    const deep = group ? pad + "  " : pad;
    if (id) usedIds.add(id);

    const kids = [];
    for (const c of e.childNodes) {
      if (c.nodeType === 1) { const k = style(c); kids.push([k.position === "static" ? 0 : parseInt(k.zIndex) || 0, walk(c, at, me, deep)]); }
      else if (c.nodeType === 3 && c.data.trim() && !unseen && !e.matches("select, textarea")) kids.push([0, lines(c, s).map((l) => write(l, e, me, at, deep, isPainted || symbol ? r : null))]);
    }
    const body = [], cut = isPainted && style(e, "::after").getPropertyValue("--cut") && style(e, "::after");
    if (symbol) body.push(deep + use(symbol, r.x - at.x, r.y - at.y, r.width, r.height));
    if (e.type === "range") {
      const part = (e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0)), own = (k, d) => parseFloat(s.getPropertyValue(k)) || (s.getPropertyValue(k) ? 0 : d);
      const size = own("--range-thumb", 30), thick = own("--range-track", 15), round = own("--range-round", 7.5), mid = r.height / 2, x = part * (r.width - size);
      body.push(`${deep}<rect class="${prefix}-hit" x="0" y="0" width="${n(r.width)}" height="${n(r.height)}" rx="${n(r.height / 2)}"/>`,
        `${deep}<rect class="${prefix}-range__track" x="0.5" y="${n(mid - thick / 2)}" width="${n(r.width - 1)}" height="${thick}" rx="${round}"/>`,
        `${deep}<rect class="${prefix}-range__fill" x="0.5" y="${n(mid - thick / 2)}" width="${n(x + size / 2)}" height="${thick}" rx="${round}"/>`,
        deep + use(`${prefix}-range-thumb`, x, mid - size / 2, size, size));
    } else if (e.type === "color" && !parseFloat(s.borderTopLeftRadius)) body.push(`${deep}<rect class="${prefix}-swatch__ball" width="${n(r.width)}" height="${n(r.height)}" fill="${e.value}"/>`);
    else if (e.type === "color") body.push(`${deep}<circle class="${prefix}-swatch__ball" cx="${n(r.width / 2)}" cy="${n(r.height / 2)}" r="${n(r.width / 2 - .5)}" fill="${e.value}"/>`);
    else if (isPainted) {
      const zero = cut ? elbow(`${prefix}-face`, r.x - at.x, r.y - at.y, r.width, r.height, s, cut) : shape(`${prefix}-face`, r.x - at.x, r.y - at.y, r.width, r.height, s);
      const line = s.borderTopWidth === "0px" && parseFloat(s.borderBottomWidth) > 2;
      body.push(deep + (line ? `<rect class="${prefix}-face" x="0" y="${n(r.height - parseFloat(s.borderBottomWidth))}" width="${n(r.width)}" height="${n(parseFloat(s.borderBottomWidth))}" rx="4"/>` : zero));
    }
    // ::before comes before the content and ::after behind it, and a negative z-index puts either under it
    const level = (which) => { const p = style(e, `::${which}`); return p.position === "static" ? 0 : parseInt(p.zIndex) || 0; };
    const before = symbol ? "" : pseudo(e, "before", at), after = symbol || cut ? "" : pseudo(e, "after", at);
    if (before) kids.unshift([level("before"), [deep + before]]);
    if (after) kids.push([level("after"), [deep + after]]);
    kids.filter(([z]) => z < 0).sort((a, b) => a[0] - b[0]).forEach(([, k]) => body.push(...k));
    kids.filter(([z]) => z === 0).forEach(([, k]) => body.push(...k));
    if (e.matches(VALUE)) {
      const { empty, list } = valueLines(e);
      list.forEach((l) => body.push(write(l, e, me, at, deep, s.textAlign === "center" ? r : null, empty)));
    }
    kids.filter(([z]) => z > 0).forEach(([, k]) => body.push(...k));
    if (!body.length) return [];

    const holdsBareInput = isPainted && [...e.children].some((c) => c.matches("input, select, textarea") && !painted(style(c)));
    const bareInBox = e.matches("select, textarea") && !isPainted && painted(style(e.parentElement));   // its box has the ring
    if ((focusable && !bareInBox && !e.matches("input:not([type=range], [type=checkbox], [type=radio], [type=color])") || focusable && (isPainted || symbol)) || holdsBareInput || inner && !off) {
      const small = Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2, r.width / 2), gap = parseFloat(s.getPropertyValue("--ring")) || 3.5;
      const inset = e.matches("[role=tab]") && !s.getPropertyValue("--ring") ? -1.5 : gap;
      const ring = s.getPropertyValue("--ring") && ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => [`border${c}Radius`, parseFloat(s[`border${c}Radius`]) || 0]);
      if (ring) body.push(deep + shape(`${prefix}-ring`, r.x - at.x - inset, r.y - at.y - inset, r.width + 2 * inset, r.height + 2 * inset, { borderTopStyle: "none", ...Object.fromEntries(ring.map(([k, v]) => [k, v && Math.min(v, r.width / 2, r.height / 2) + inset])) }));
      else body.push(`${deep}<rect class="${prefix}-ring" x="${n(r.x - at.x - inset)}" y="${n(r.y - at.y - inset)}" width="${n(r.width + 2 * inset)}" height="${n(r.height + 2 * inset)}" rx="${n(Math.max(4, small + inset))}"/>`);
    }
    if (!group) return body;

    const wrap = {};
    if (id) wrap.id = id;
    if (e.dataset.demo) wrap["data-demo"] = e.dataset.demo;
    const cls = [...classes, ...now.map((k) => `is-${k}`)];
    if (e.matches("tbody tr") === false) cls.sort((a, b) => a.startsWith("is-") - b.startsWith("is-"));
    if (cls.length) wrap.class = cls.join(" ");
    if (place && (at.x !== o.x || at.y !== o.y)) wrap.transform = `translate(${n(at.x - o.x)} ${n(at.y - o.y)})`;
    if (focusable || inner && !off) Object.assign(wrap, aria(control, inner ? states(inner) : now, true));
    else if (off) wrap["aria-disabled"] = "true";
    else if (e.getAttribute("aria-label")) Object.assign(wrap, { role: e.getAttribute("role") || "group", "aria-label": e.getAttribute("aria-label") });
    const tag = e.localName === "a" ? "a" : "g";
    if (tag === "a") wrap.href = e.getAttribute("href");
    // A group with nothing but one text becomes that text
    if (tag === "g" && !place && !shown && body.length === 1 && body[0].trim().startsWith("<text ") && !body[0].includes("class=")) return [pad + body[0].trim().replace("<text", `<text${attrs(wrap)}`)];
    if (tag === "g" && !focusable && body.length === 1 && symbol) {
      const { transform, ...rest } = wrap;
      return [pad + use(symbol, r.x - o.x, r.y - o.y, r.width, r.height).replace("<use", `<use${attrs(rest)}`)];
    }
    return [`${pad}<${tag}${attrs(wrap)}${shown}>`, ...body, `${pad}</${tag}>`];
  }

  // One line of text. It is centred on its box if it is centred there now, so that another font still fits
  function write(l, e, up, o, pad, box, empty) {
    const s = style(e), u = style(up), at = {};
    if (empty) at.class = `${prefix}-placeholder`;
    const mid = box && Math.abs(l.x + l.w / 2 - box.x - box.width / 2) < 1.2;
    at.x = n((mid ? l.x + l.w / 2 : l.x) - o.x);
    at.y = n(l.base - o.y);
    if (mid) at["text-anchor"] = "middle";
    if (e !== up) for (const [k, a] of [["fontWeight", "font-weight"], ["fontSize", "font-size"]]) if (s[k] !== u[k]) at[a] = parseFloat(s[k]);
    return `${pad}<text${attrs(at)}>${esc(l.text)}</text>`;
  }

  const body = [];
  for (const [, k] of [...document.body.children].map((c) => [parseInt(style(c).zIndex) || 0, c]).sort((a, b) => a[0] - b[0])) body.push(...walk(k, { x: 0, y: 0 }, document.body, "    "));
  return { prefix, title: document.title, height: Math.ceil(document.documentElement.scrollHeight), body: body.join("\n") };
};

let chrome, failure;
try {
  chrome = await openChrome(+width, 900);
  await chrome.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await chrome.load(page);
  const r = await chrome.js(`document.fonts.ready.then(() => (${CONVERT})(${JSON.stringify(symbols)}))`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="${r.prefix}" width="${width}" height="${r.height}" viewBox="0 0 ${width} ${r.height}" role="group" aria-labelledby="title">
  <title id="title">${r.title}</title>
  ${head}

  <rect id="wall" class="${r.prefix}-wall" width="${width}" height="${r.height}"/>
  <g id="page">
${r.body}
  </g>
</svg>
`;
  writeFileSync(out, svg);
  console.log(`${out}: ${width}x${r.height}, ${svg.split("\n").length} lines`);
} catch (e) { failure = e; }
await chrome?.close();
if (failure) stop(failure.message);
