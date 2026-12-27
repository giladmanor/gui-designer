// Glass: behaviour that CSS cannot do. No dependencies. Load it with "defer".
// It works on the markup in the page at load; for markup added later, call GlassTheme.init(element).
(() => {
  const each = (root, selector, fn) => {
    if (root.matches?.(selector)) fn(root);
    root.querySelectorAll(selector).forEach(fn);
  };
  const byId = (id) => id && document.getElementById(id);
  const move = (list, now, key) => {
    const last = list.length - 1;
    return { ArrowDown: now >= last ? 0 : now + 1, ArrowRight: now >= last ? 0 : now + 1,
      ArrowUp: now <= 0 ? last : now - 1, ArrowLeft: now <= 0 ? last : now - 1, Home: 0, End: last }[key];
  };

  // Tabs: click or arrow keys. The panel is the element named by aria-controls.
  function tabs(list) {
    const all = [...list.querySelectorAll('[role="tab"]')].filter((t) => t.getAttribute("aria-disabled") !== "true");
    const select = (tab) => all.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      const panel = byId(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    all.forEach((t) => t.addEventListener("click", () => select(t)));
    list.addEventListener("keydown", (e) => {
      const to = all[e.key === "ArrowUp" || e.key === "ArrowDown" ? -1 : move(all, all.indexOf(document.activeElement), e.key)];
      if (!to) return;
      e.preventDefault();
      select(to);
      to.focus();
    });
  }

  // Show or hide a password
  function reveal(button) {
    const input = button.parentElement.querySelector("input");
    button.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.setAttribute("aria-pressed", show);
      button.querySelector(".gl-icon").className = `gl-icon gl-icon--${show ? "eye-off" : "eye"}`;
    });
  }

  // Number with step buttons: data-gl-step="-1" or "1"
  function step(button) {
    const input = button.parentElement.querySelector("input");
    button.addEventListener("click", () => {
      button.dataset.glStep < 0 ? input.stepDown() : input.stepUp();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  // <output data-gl-value-of="id"> shows the value of a control; the slider also gets its fill
  function output(out) {
    const input = byId(out.dataset.glValueOf);
    const show = () => { out.textContent = input.value + (out.dataset.glUnit || ""); };
    input.addEventListener("input", show);
    show();
  }
  function range(input) {
    const fill = () => {
      const min = +input.min || 0, max = +(input.max || 100);
      const part = (input.value - min) / (max - min);
      input.style.setProperty("--gl-value", `calc(17px + ${part} * (100% - 34px))`);
    };
    input.addEventListener("input", fill);
    fill();
  }

  // <span data-gl-count-of="id">: characters used, out of maxlength
  function count(out) {
    const input = byId(out.dataset.glCountOf);
    const show = () => { out.textContent = `${input.value.length} / ${input.maxLength}`; };
    input.addEventListener("input", show);
    show();
  }

  // data-gl-validate: turns the error state off when the value becomes valid, and on when the field is left
  function validate(input) {
    const message = byId(input.getAttribute("aria-errormessage"));
    const show = (bad) => { input.setAttribute("aria-invalid", bad); if (message) message.hidden = !bad; };
    input.addEventListener("input", () => { if (input.validity.valid) show(false); });
    input.addEventListener("change", () => show(!input.validity.valid));
  }

  // Tags: the cross or Backspace removes one, Enter adds one
  function tags(box) {
    const input = box.querySelector("input");
    const add = (text) => {
      const tag = document.createElement("span");
      tag.className = "gl-tag";
      tag.append(text);
      const cross = document.createElement("button");
      cross.type = "button"; cross.className = "gl-end"; cross.setAttribute("aria-label", `Remove ${text}`);
      cross.innerHTML = '<span class="gl-icon gl-icon--close"></span>';
      tag.append(cross);
      input.before(tag);
    };
    box.addEventListener("click", (e) => {
      const cross = e.target.closest(".gl-tag button");
      if (cross) cross.parentElement.remove();
      if (cross || !e.target.closest(".gl-tag, input")) input.focus();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (input.value.trim()) add(input.value.trim());
        input.value = "";
      } else if (e.key === "Backspace" && !input.value) {
        [...box.querySelectorAll(".gl-tag")].pop()?.remove();
      }
    });
  }

  // Text field with suggestions: an input with role="combobox" and its list in the same .gl-box
  function combobox(input) {
    const list = byId(input.getAttribute("aria-controls"));
    const all = [...list.querySelectorAll('[role="option"]')];
    let at = -1;
    const shown = () => all.filter((o) => !o.hidden);
    const mark = (i) => {
      at = i;
      shown().forEach((o, n) => { o.setAttribute("aria-selected", n === i); if (n === i) o.scrollIntoView({ block: "nearest" }); });
      const now = shown()[i];
      now ? input.setAttribute("aria-activedescendant", now.id) : input.removeAttribute("aria-activedescendant");
    };
    const open = (filter) => {
      const text = filter ? input.value.trim().toLowerCase() : "";
      all.forEach((o) => { o.hidden = !o.textContent.toLowerCase().includes(text); });
      const some = shown().length > 0;
      list.hidden = !some;
      input.setAttribute("aria-expanded", some);
      mark(-1);
    };
    const close = () => { list.hidden = true; input.setAttribute("aria-expanded", false); mark(-1); };
    const pick = (o) => { input.value = o.textContent.trim(); close(); input.dispatchEvent(new Event("change", { bubbles: true })); };
    input.addEventListener("input", () => open(true));
    input.addEventListener("blur", close);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (list.hidden) open(false);
        mark(move(shown(), at, e.key));
      } else if (e.key === "Enter" && at >= 0) {
        e.preventDefault();
        pick(shown()[at]);
      } else if (e.key === "Escape" && !list.hidden) {
        e.preventDefault();
        close();
      }
    });
    // Keep the focus in the field while the mouse is used on the list or the arrow
    input.parentElement.addEventListener("mousedown", (e) => { if (e.target !== input) e.preventDefault(); });
    list.addEventListener("click", (e) => { const o = e.target.closest('[role="option"]'); if (o) pick(o); });
    input.parentElement.querySelector(":scope > .gl-end")?.addEventListener("click", () => {
      const was = !list.hidden;
      input.focus();
      was ? close() : open(false);
    });
  }

  // File picker with a drop area
  function drop(label) {
    const input = label.querySelector("input"), name = label.querySelector("[data-gl-file]");
    const show = () => { if (name && input.files.length) name.textContent = [...input.files].map((f) => f.name).join(", "); };
    input.addEventListener("change", show);
    for (const type of ["dragenter", "dragover", "dragleave", "drop"]) {
      label.addEventListener(type, (e) => {
        e.preventDefault();
        label.classList.toggle("is-dragover", type === "dragenter" || type === "dragover");
        if (type === "drop" && e.dataTransfer.files.length) { input.files = e.dataTransfer.files; show(); }
      });
    }
  }

  // Menu: a button with aria-haspopup="menu" opens the element named by aria-controls.
  // data-gl-keep-open leaves the menu open after a choice or a click elsewhere (for a specimen in the page).
  function menu(button) {
    const box = byId(button.getAttribute("aria-controls"));
    const items = [...box.querySelectorAll('[role="menuitem"]')];
    const keep = "glKeepOpen" in button.dataset;
    const toggle = (open, focus) => {
      box.hidden = !open;
      button.setAttribute("aria-expanded", open);
      if (focus) (open ? items[0] : button).focus();
    };
    button.addEventListener("click", () => toggle(box.hidden, box.hidden));
    box.addEventListener("click", (e) => { if (e.target.closest('[role="menuitem"]') && !keep) toggle(false, true); });
    box.addEventListener("keydown", (e) => {
      const to = items[move(items, items.indexOf(document.activeElement), e.key)];
      if (to) { e.preventDefault(); to.focus(); }
      if (e.key === "Escape") toggle(false, true);
    });
    document.addEventListener("click", (e) => { if (!keep && !box.hidden && !box.contains(e.target) && !button.contains(e.target)) toggle(false); });
  }

  // Dialog: data-gl-open="id" on a button opens a <dialog>. Close it with <form method="dialog">.
  function opener(button) { button.addEventListener("click", () => byId(button.dataset.glOpen).showModal()); }

  // Table: a click on .gl-sort sorts by that column. data-value on a cell overrides its text.
  // .gl-check[data-gl-all] in the header checks every row.
  function table(el) {
    const body = el.tBodies[0];
    const value = (row, i) => row.cells[i].dataset.value ?? row.cells[i].textContent.trim();
    el.querySelectorAll(".gl-sort").forEach((button) => button.addEventListener("click", () => {
      const th = button.closest("th"), down = th.getAttribute("aria-sort") === "ascending";
      el.querySelectorAll("[aria-sort]").forEach((t) => t.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", down ? "descending" : "ascending");
      const order = [...body.rows].sort((a, b) => value(a, th.cellIndex).localeCompare(value(b, th.cellIndex), undefined, { numeric: true }));
      body.append(...(down ? order.reverse() : order));
    }));
    const all = el.querySelector("[data-gl-all]");
    if (!all) return;
    const rows = [...body.querySelectorAll(".gl-check")];
    const sync = () => {
      const on = rows.filter((r) => r.checked).length;
      all.checked = on === rows.length;
      all.indeterminate = on > 0 && on < rows.length;
    };
    all.addEventListener("change", () => { rows.forEach((r) => { r.checked = all.checked; }); });
    body.addEventListener("change", sync);
    sync();
  }

  // Pagination: moves the current page and sends a "gl-page" event with its number
  function pagination(nav) {
    const pages = [...nav.querySelectorAll(".gl-place:not([data-gl-move])")];
    const moves = [...nav.querySelectorAll("[data-gl-move]")];
    const now = () => pages.findIndex((p) => p.hasAttribute("aria-current"));
    const go = (i) => {
      pages.forEach((p, n) => (n === i ? p.setAttribute("aria-current", "page") : p.removeAttribute("aria-current")));
      moves.forEach((m) => { m.disabled = !pages[i + +m.dataset.glMove]; });
      nav.dispatchEvent(new CustomEvent("gl-page", { detail: i + 1, bubbles: true }));
    };
    pages.forEach((p, i) => p.addEventListener("click", () => go(i)));
    moves.forEach((m) => m.addEventListener("click", () => go(now() + +m.dataset.glMove)));
  }

  // Button that stays down: data-gl-toggle
  function toggle(button) { button.addEventListener("click", () => button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true")); }

  // Real refraction, in browsers that can bend a backdrop with an SVG filter (Chromium). Others keep the drawn rim only.
  // For each size of glass it makes one picture that says how far every pixel near the rim is moved, and one filter with it.
  // Not the panes: they are so big that a computer without a graphics processor would scroll slowly.
  const BENDS = ".gl-card, .gl-places, .gl-segmented, .gl-tube, .gl-btn, .gl-item, .gl-orb";
  const canBend = !!navigator.userAgentData?.brands.some((b) => b.brand === "Chromium") && CSS.supports("backdrop-filter", "url(#a)")
    && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg", made = new Set();
  let defs;
  function bendFilter(w, h, radius) {
    const id = `gl-bend-${w}-${h}-${radius}`;
    if (made.has(id)) return id;
    made.add(id);
    const deep = Math.min(radius * .5, 20), reach = deep * 1.5;     // width of the bent edge, and how far it looks inwards
    const step = Math.max(1, Math.min(4, Math.ceil(Math.max(w, h) / 500))), W = Math.ceil(w / step), H = Math.ceil(h / step);
    const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), pen = canvas.getContext("2d"), data = pen.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = (x + .5) * w / W - w / 2, Y = (y + .5) * h / H - h / 2;
      const qx = Math.abs(X) - (w / 2 - radius), qy = Math.abs(Y) - (h / 2 - radius), round = qx > 0 && qy > 0;
      const d = radius - (round ? Math.hypot(qx, qy) : Math.max(qx, qy)), o = (y * W + x) * 4;
      let nx = 0, ny = 0;
      if (round) { const l = Math.hypot(qx, qy); nx = Math.sign(X) * qx / l; ny = Math.sign(Y) * qy / l; } else if (qx > qy) nx = Math.sign(X); else ny = Math.sign(Y);
      const t = Math.min(1, Math.max(0, 1 - d / deep)), bend = t * t * (3 - 2 * t) * .5;
      data.data[o] = Math.round(127.5 - nx * bend * 255); data.data[o + 1] = Math.round(127.5 - ny * bend * 255); data.data[o + 2] = 128; data.data[o + 3] = 255;
    }
    pen.putImageData(data, 0, 0);
    if (!defs) {
      defs = document.createElementNS(NS, "svg");
      defs.setAttribute("aria-hidden", "true"); defs.setAttribute("width", 0); defs.setAttribute("height", 0); defs.style.position = "absolute";
      document.body.append(defs);
    }
    defs.insertAdjacentHTML("beforeend", `<filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feImage href="${canvas.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${(reach * 2).toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    return id;
  }
  const watcher = canBend && new ResizeObserver((list) => list.forEach(({ target }) => {
    const w = target.offsetWidth, h = target.offsetHeight;
    if (!w || !h || target.closest("[data-gl-flat]")) return;
    const corner = Math.min(parseFloat(getComputedStyle(target, "::after").borderTopLeftRadius) || 0, w / 2, h / 2);
    const radius = target.matches(".gl-orb") ? w / 2 : corner;
    target.style.setProperty("--gl-bend", `url(#${bendFilter(w, h, Math.round(radius))})`);
  }));
  function bend(el) { if (canBend) watcher.observe(el); }

  function init(root = document) {
    each(root, '[role="tablist"]', tabs);
    each(root, "[data-gl-reveal]", reveal);
    each(root, "[data-gl-step]", step);
    each(root, "[data-gl-value-of]", output);
    each(root, ".gl-range", range);
    each(root, "[data-gl-count-of]", count);
    each(root, "[data-gl-validate]", validate);
    each(root, ".gl-tags", tags);
    each(root, '[role="combobox"]', combobox);
    each(root, ".gl-drop", drop);
    each(root, '[aria-haspopup="menu"]', menu);
    each(root, "[data-gl-open]", opener);
    each(root, ".gl-table", table);
    each(root, "[data-gl-pages]", pagination);
    each(root, "[data-gl-toggle]", toggle);
    each(root, BENDS, bend);
    each(root, "[data-gl-mixed]", (box) => { box.indeterminate = true; });
  }

  window.GlassTheme = { init };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => init()) : init();
})();
