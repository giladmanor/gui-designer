// Starfleet UI Standard: behaviour that CSS cannot do. No dependencies. Load it with "defer".
// It works on the markup in the page at load; for markup added later, call ConsoleTheme.init(element).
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

  /* Motion. The state changes first; then an effect, a word in data-con-fx, shows where it came from. The CSS has the
     animations, so with --con-motion: 0 or reduced motion there is nothing to wait for and the word goes away at once */
  const turns = new WeakMap(), rested = new WeakMap(), root = document.documentElement;
  const words = (el) => new Set((el.dataset.conFx || "").split(" ").filter(Boolean));
  const put = (el, set) => { set.size ? el.dataset.conFx = [...set].join(" ") : delete el.dataset.conFx; };
  const stop = (el, ...names) => { const set = words(el); names.forEach((n) => set.delete(n)); put(el, set); };
  // Starts an effect on elements. A second start while it runs begins again from there
  function play(els, name, vars = {}) {
    els = [els].flat().filter(Boolean);
    if (els.some((el) => words(el).has(name))) { els.forEach((el) => stop(el, name)); void root.offsetWidth; }
    els.forEach((el, i) => {
      for (const [k, v] of Object.entries(typeof vars === "function" ? vars(el, i) : vars)) el.style.setProperty(k, v);
      put(el, words(el).add(name));
      turns.set(el, { ...turns.get(el), [name]: (turns.get(el)?.[name] || 0) + 1 });
    });
    els.forEach((el) => {
      const turn = turns.get(el)[name];
      const running = el.getAnimations({ subtree: true }).filter((a) => a.effect.target === el && a.animationName && a.playState !== "finished" && a.effect.getComputedTiming().iterations < 2);
      Promise.allSettled(running.map((a) => a.finished)).then(() => { if (turns.get(el)[name] === turn) { stop(el, name); if (name === "gone") el.remove(); } });
    });
  }
  // A pass of light: at most one in a second on the same thing, however fast the clicks come
  const light = (key, els, name) => { const now = performance.now(); if (now - (rested.get(key) ?? -1e4) < 1000) return; rested.set(key, now); play(els, name, (el, i) => ({ "--i": i })); };
  const sweep = (el) => light(el, el, "sweep");
  const pass = (frame) => frame && light(frame, [...frame.querySelectorAll(":scope > .con-rail > .con-block:not(.con-nav__link), :scope > .con-beam > :is(.con-seg, .con-cap, .con-elbow)")], "pass");
  // The light of the chosen one goes from the old block to the new one
  function shift(from, to, upright = false) {
    if (!from || !to || from === to) return;
    const on = to.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_PRECEDING;          // on: further right, or lower
    const start = upright ? "inset(0 0 100% 0)" : "inset(0 100% 0 0)", end = upright ? "inset(100% 0 0 0)" : "inset(0 0 0 100%)";
    stop(from, "in"); stop(to, "out");
    play(from, "out", { "--con-clip": on ? end : start });
    play(to, "in", { "--con-clip": on ? start : end });
  }
  // Things that change places glide there
  function glide(els, change) {
    const was = els.map((el) => el.getBoundingClientRect());
    change();
    els.forEach((el) => stop(el, "move"));
    const moved = els.flatMap((el, i) => { const r = el.getBoundingClientRect(), x = was[i].x - r.x, y = was[i].y - r.y; return r.width && !(el.matches("input") && Math.abs(y) > 1) && (Math.abs(x) > .5 || Math.abs(y) > .5) ? [[el, x, y]] : []; });
    play(moved.map(([el]) => el), "move", (el, i) => ({ "--dx": `${moved[i][1]}px`, "--dy": `${moved[i][2]}px` }));
  }
  const come = (panel) => {
    const all = [...panel.querySelectorAll(".con-bar, .con-field, fieldset, .con-choices, .con-alert")].filter((e) => !e.parentElement.closest(".con-field, fieldset, .con-choices"));
    play(all.length ? all : panel, "come", (el, i) => ({ "--i": Math.min(i, 8) }));
  };

  // Tabs: click or arrow keys, up and down if aria-orientation is vertical. The panel is the element named by aria-controls.
  function tabs(list) {
    const all = [...list.querySelectorAll('[role="tab"]')].filter((t) => t.getAttribute("aria-disabled") !== "true");
    const upright = list.getAttribute("aria-orientation") === "vertical";
    const across = upright ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const select = (tab) => {
      const old = all.find((t) => t.getAttribute("aria-selected") === "true");
      all.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        const panel = byId(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (old === tab) return;
      shift(old, tab, upright);
      const panel = byId(tab.getAttribute("aria-controls"));
      if (panel) come(panel);
      pass(list.closest(".con-frame"));
    };
    all.forEach((t) => t.addEventListener("click", () => select(t)));
    list.addEventListener("keydown", (e) => {
      const to = all[across.includes(e.key) ? -1 : move(all, all.indexOf(document.activeElement), e.key)];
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
      button.querySelector(".con-icon").className = `con-icon con-icon--${show ? "eye-off" : "eye"}`;
      play(input, "write");
    });
  }

  // Number with step buttons: data-con-step="-1" or "1"
  function step(button) {
    const input = button.parentElement.querySelector("input");
    button.addEventListener("click", () => {
      const was = input.value;
      button.dataset.conStep < 0 ? input.stepDown() : input.stepUp();
      if (input.value !== was) play(input, "roll", { "--dy": button.dataset.conStep < 0 ? "-6px" : "6px" });
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  // <output data-con-value-of="id"> shows the value of a control; the slider also gets its fill
  function output(out) {
    const input = byId(out.dataset.conValueOf);
    const show = () => { out.textContent = input.value + (out.dataset.conUnit || ""); };
    input.addEventListener("input", show);
    show();
  }
  function range(input) {
    const fill = () => {
      const min = +input.min || 0, max = +(input.max || 100);
      const part = (input.value - min) / (max - min);
      input.style.setProperty("--con-value", `calc(11px + ${part} * (100% - 22px))`);
    };
    input.addEventListener("input", fill);
    fill();
  }

  // Gauge: set aria-valuenow, and the cells light up or go out one after another. The last lit one is .con-c7.
  // data-con-gauge-of="id" makes it follow a slider or number field
  function gauge(el) {
    const cells = [...el.querySelectorAll(".con-gauge__cell")];
    const show = () => {
      const min = +el.getAttribute("aria-valuemin") || 0, max = +(el.getAttribute("aria-valuemax") || 100);
      const lit = Math.round((el.getAttribute("aria-valuenow") - min) / (max - min) * cells.length), was = cells.filter((c) => c.classList.contains("is-on")).length;
      cells.forEach((c, i) => {
        c.style.setProperty("--i", Math.max(0, lit >= was ? i - was : was - 1 - i));
        c.classList.toggle("is-on", i < lit);
        c.classList.toggle("con-c7", i === lit - 1);
      });
    };
    new MutationObserver(show).observe(el, { attributeFilter: ["aria-valuenow"] });
    const input = byId(el.dataset.conGaugeOf);
    if (input) input.addEventListener("input", () => el.setAttribute("aria-valuenow", Math.round(100 * (input.value - (+input.min || 0)) / ((+input.max || 100) - (+input.min || 0)))));
  }

  // <span data-con-count-of="id">: characters used, out of maxlength
  function count(out) {
    const input = byId(out.dataset.conCountOf);
    const show = () => { out.textContent = `${input.value.length} / ${input.maxLength}`; };
    input.addEventListener("input", show);
    show();
  }

  // data-con-validate: turns the error state off when the value becomes valid, and on when the field is left
  function validate(input) {
    const message = byId(input.getAttribute("aria-errormessage"));
    const show = (bad) => {
      const was = input.getAttribute("aria-invalid") === "true";
      input.setAttribute("aria-invalid", bad);
      if (message) message.hidden = !bad;
      if (bad && !was) { play(input.closest(".con-box"), "wrong"); play(message, "write"); }
    };
    input.addEventListener("input", () => { if (input.validity.valid) show(false); });
    input.addEventListener("change", () => show(!input.validity.valid));
  }

  // Tags: the cross or Backspace removes one, Enter adds one
  function tags(box) {
    const input = box.querySelector(":scope > input");
    const add = (text) => {
      const tag = document.createElement("span");
      tag.className = "con-tag";
      const words = document.createElement("span");
      words.textContent = text;
      tag.append(words);
      const cross = document.createElement("button");
      cross.type = "button"; cross.className = "con-inset"; cross.setAttribute("aria-label", `Remove ${text}`);
      cross.innerHTML = '<span class="con-icon con-icon--close"></span>';
      tag.append(cross);
      glide([...box.querySelectorAll(":scope > .con-tag"), input], () => input.before(tag));
      play(tag, "write");
    };
    // The tag is gone at once. A copy of it, which nobody can reach, goes out in its place
    const remove = (tag) => {
      const copy = tag.cloneNode(true);
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      delete copy.dataset.conFx;
      copy.style.left = `${tag.offsetLeft}px`;
      copy.style.top = `${tag.offsetTop}px`;
      copy.classList.replace("con-tag", "con-tag-copy");
      glide([...box.querySelectorAll(":scope > .con-tag"), input].filter((t) => t !== tag), () => tag.remove());
      box.append(copy);
      play(copy, "gone");
    };
    box.addEventListener("click", (e) => {
      const cross = e.target.closest(".con-tag button");
      if (cross && !cross.closest("[inert]")) remove(cross.parentElement);
      if (cross || e.target === box) input.focus();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (input.value.trim()) add(input.value.trim());
        input.value = "";
      } else if (e.key === "Backspace" && !input.value) {
        const last = [...box.querySelectorAll(":scope > .con-tag")].pop();
        if (last) remove(last);
      }
    });
  }

  // Text field with suggestions: an input with role="combobox" and its list in the same .con-box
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
    const pick = (o) => { input.value = o.textContent.trim(); close(); play(input, "write"); input.dispatchEvent(new Event("change", { bubbles: true })); };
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
    input.parentElement.querySelector(":scope > .con-inset")?.addEventListener("click", () => {
      const was = !list.hidden;
      input.focus();
      was ? close() : open(false);
    });
  }

  // File picker with a drop area
  function drop(label) {
    const input = label.querySelector("input"), name = label.querySelector("[data-con-file]");
    const show = () => { if (name && input.files.length) { name.textContent = [...input.files].map((f) => f.name).join(", "); play(name, "write"); play(label, "lit"); } };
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
  // data-con-keep-open leaves the menu open after a choice or a click elsewhere (for a specimen in the page).
  function menu(button) {
    const box = byId(button.getAttribute("aria-controls"));
    const items = [...box.querySelectorAll('[role="menuitem"]')];
    const keep = "conKeepOpen" in button.dataset;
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

  // Dialog: data-con-open="id" on a button opens a <dialog>. Close it with <form method="dialog">.
  function opener(button) { button.addEventListener("click", () => byId(button.dataset.conOpen).showModal()); }

  // Table: a click on .con-sort sorts by that column. data-value on a cell overrides its text.
  // .con-check[data-con-all] in the header checks every row.
  function table(el) {
    const body = el.tBodies[0];
    const value = (row, i) => row.cells[i].dataset.value ?? row.cells[i].textContent.trim();
    el.querySelectorAll(".con-sort").forEach((button) => button.addEventListener("click", () => {
      const old = el.querySelector("[aria-sort] > .con-sort");
      const th = button.closest("th"), down = th.getAttribute("aria-sort") === "ascending";
      el.querySelectorAll("[aria-sort]").forEach((t) => t.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", down ? "descending" : "ascending");
      shift(old, button);
      const order = [...body.rows].sort((a, b) => value(a, th.cellIndex).localeCompare(value(b, th.cellIndex), undefined, { numeric: true }));
      glide([...body.rows], () => body.append(...(down ? order.reverse() : order)));
    }));
    const all = el.querySelector("[data-con-all]");
    if (!all) return;
    const rows = [...body.querySelectorAll(".con-check")];
    const sync = () => {
      const on = rows.filter((r) => r.checked).length;
      all.checked = on === rows.length;
      all.indeterminate = on > 0 && on < rows.length;
    };
    all.addEventListener("change", () => { rows.forEach((r) => { r.checked = all.checked; }); });
    body.addEventListener("change", sync);
    sync();
  }

  // Pagination: moves the current page and sends a "con-page" event with its number
  function pagination(nav) {
    const pages = [...nav.querySelectorAll(".con-page-btn:not([data-con-move])")];
    const moves = [...nav.querySelectorAll("[data-con-move]")];
    const now = () => pages.findIndex((p) => p.hasAttribute("aria-current"));
    const go = (i) => {
      const old = pages[now()];
      glide([...pages, ...moves], () => {
        pages.forEach((p, n) => (n === i ? p.setAttribute("aria-current", "page") : p.removeAttribute("aria-current")));
        moves.forEach((m) => { m.disabled = !pages[i + +m.dataset.conMove]; });
      });
      if (old !== pages[i]) { shift(old, pages[i]); pass(nav.closest(".con-frame")); }
      nav.dispatchEvent(new CustomEvent("con-page", { detail: i + 1, bubbles: true }));
    };
    pages.forEach((p, i) => p.addEventListener("click", () => go(i)));
    moves.forEach((m) => m.addEventListener("click", () => go(now() + +m.dataset.conMove)));
  }

  // Colour mode: a radio input or button with data-con-mode="warm", "blue", "gray", "amber" or "red" sets data-mode on <html>
  function mode(control) {
    control.addEventListener(control.matches("input") ? "change" : "click", () => {
      if (root.dataset.mode === control.dataset.conMode) return;
      root.dataset.mode = control.dataset.conMode;
      root.dataset.conFading = "";
      const fades = root.getAnimations();
      Promise.allSettled(fades.map((a) => a.finished)).then(() => { if (!root.getAnimations().length) delete root.dataset.conFading; });
    });
  }

  // Segmented control: the browser changes the choice, and the light follows
  function segmented(box) {
    let old = box.querySelector("label:has(:checked)");
    box.addEventListener("change", (e) => { const now = e.target.closest("label"); shift(old, now); old = now; });
  }

  // <nav data-con-nav>: for a page that changes without loading. A click makes that link the current one
  function nav(box) {
    box.addEventListener("click", (e) => {
      const to = e.target.closest(".con-nav__link"), old = box.querySelector("[aria-current]");
      if (!to || to === old) return;
      old?.removeAttribute("aria-current");
      to.setAttribute("aria-current", "page");
      shift(old, to, true);
      pass(box.closest(".con-frame"));
    });
    box.addEventListener("click", (e) => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });
  }

  // A button that works: ConsoleTheme.busy(button, "Saving"), and busy(button, false) when the work is done.
  // data-con-busy="Saving" starts it with a click; with data-con-done="1400" it ends by itself after that many ms
  const labels = new WeakMap();
  function busy(button, text) {
    const label = [...button.childNodes].find((n) => n.nodeType === 3 && n.data.trim());
    if (text === false) {
      if (!labels.has(button)) return;
      label.data = labels.get(button);
      labels.delete(button);
      button.removeAttribute("aria-busy");
      button.classList.remove("con-btn--wait");
      button.style.minWidth = "";
      rested.delete(button);
      sweep(button);
    } else if (!labels.has(button)) {
      button.style.minWidth = `${button.offsetWidth}px`;
      labels.set(button, label.data);
      label.data = text || label.data;
      button.setAttribute("aria-busy", "true");
      button.classList.add("con-btn--wait");
    }
  }
  function worker(button) {
    button.addEventListener("click", () => {
      if (labels.has(button)) return;
      busy(button, button.dataset.conBusy);
      if (button.dataset.conDone) setTimeout(() => busy(button, false), +button.dataset.conDone);
    });
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest?.('.con-btn, .con-inset, .con-accordion__head, .con-menu [role="menuitem"]');
    if (el && !el.matches('[aria-busy="true"]') && el.closest(".con")) sweep(el);
  });

  function init(root = document) {
    // From now on, what is added or opened comes in with a motion. What the page starts with does not
    requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.conLive = ""; }));
    each(root, '[role="tablist"]', tabs);
    each(root, "[data-con-reveal]", reveal);
    each(root, "[data-con-step]", step);
    each(root, "[data-con-value-of]", output);
    each(root, ".con-range", range);
    each(root, "[data-con-count-of]", count);
    each(root, "[data-con-validate]", validate);
    each(root, ".con-tags", tags);
    each(root, '[role="combobox"]', combobox);
    each(root, ".con-drop", drop);
    each(root, '[aria-haspopup="menu"]', menu);
    each(root, "[data-con-open]", opener);
    each(root, "[data-con-mode]", mode);
    each(root, ".con-table", table);
    each(root, ".con-pagination", pagination);
    each(root, ".con-segmented", segmented);
    each(root, "[data-con-nav]", nav);
    each(root, "[data-con-busy]", worker);
    each(root, ".con-gauge", gauge);
    each(root, "[data-con-mixed]", (box) => { box.indeterminate = true; });
  }

  window.ConsoleTheme = { init, busy };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => init()) : init();
})();
