// Vanille: behaviour that CSS cannot do. No dependencies. Load it with "defer".
// It works on the markup in the page at load; for markup added later, call Vanille.init(element).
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
      button.querySelector(".va-icon").className = `va-icon va-icon--${show ? "eye-off" : "eye"}`;
    });
  }

  // Number with step buttons: data-va-step="-1" or "1"
  function step(button) {
    const input = button.parentElement.querySelector("input");
    button.addEventListener("click", () => {
      button.dataset.vaStep < 0 ? input.stepDown() : input.stepUp();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  // <output data-va-value-of="id"> shows the value of a control; the slider also gets its fill
  function output(out) {
    const input = byId(out.dataset.vaValueOf);
    const show = () => { out.textContent = input.value + (out.dataset.vaUnit || ""); };
    input.addEventListener("input", show);
    show();
  }
  function range(input) {
    const fill = () => {
      const min = +input.min || 0, max = +(input.max || 100);
      const part = (input.value - min) / (max - min);
      input.style.setProperty("--va-value", `calc(19px + ${part} * (100% - 38px))`);
    };
    input.addEventListener("input", fill);
    fill();
  }

  // <span data-va-count-of="id">: characters used, out of maxlength
  function count(out) {
    const input = byId(out.dataset.vaCountOf);
    const show = () => { out.textContent = `${input.value.length} / ${input.maxLength}`; };
    input.addEventListener("input", show);
    show();
  }

  // data-va-validate: turns the error state off when the value becomes valid, and on when the field is left
  function validate(input) {
    const message = byId(input.getAttribute("aria-errormessage"));
    const show = (bad) => { input.setAttribute("aria-invalid", bad); if (message) message.hidden = !bad; };
    input.addEventListener("input", () => { if (input.validity.valid) show(false); });
    input.addEventListener("change", () => show(!input.validity.valid));
  }

  // Tags: the cross or Backspace removes one, Enter adds one
  function tags(box) {
    const input = box.querySelector(":scope > input");
    const add = (text) => {
      const tag = document.createElement("span");
      tag.className = "va-tag";
      tag.append(text);
      const cross = document.createElement("button");
      cross.type = "button"; cross.className = "va-end"; cross.setAttribute("aria-label", `Remove ${text}`);
      cross.innerHTML = '<span class="va-icon va-icon--close"></span>';
      tag.append(cross);
      input.before(tag);
    };
    box.addEventListener("click", (e) => {
      const cross = e.target.closest(".va-tag button");
      if (cross) cross.parentElement.remove();
      if (cross || e.target === box) input.focus();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (input.value.trim()) add(input.value.trim());
        input.value = "";
      } else if (e.key === "Backspace" && !input.value) {
        [...box.querySelectorAll(".va-tag")].pop()?.remove();
      }
    });
  }

  // Text field with suggestions: an input with role="combobox" and its list in the same .va-box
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
    input.parentElement.querySelector(":scope > .va-end")?.addEventListener("click", () => {
      const was = !list.hidden;
      input.focus();
      was ? close() : open(false);
    });
  }

  // File picker with a drop area
  function drop(label) {
    const input = label.querySelector("input"), name = label.querySelector("[data-va-file]");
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
  // data-va-keep-open leaves the menu open after a choice or a click elsewhere (for a specimen in the page).
  function menu(button) {
    const box = byId(button.getAttribute("aria-controls"));
    const items = [...box.querySelectorAll('[role="menuitem"]')];
    const keep = "vaKeepOpen" in button.dataset;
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

  // Dialog: data-va-open="id" on a button opens a <dialog>. Close it with <form method="dialog">.
  function opener(button) { button.addEventListener("click", () => byId(button.dataset.vaOpen).showModal()); }

  // Table: a click on .va-sort sorts by that column. data-value on a cell overrides its text.
  // .va-check[data-va-all] in the header checks every row.
  function table(el) {
    const body = el.tBodies[0];
    const value = (row, i) => row.cells[i].dataset.value ?? row.cells[i].textContent.trim();
    el.querySelectorAll(".va-sort").forEach((button) => button.addEventListener("click", () => {
      const th = button.closest("th"), down = th.getAttribute("aria-sort") === "ascending";
      el.querySelectorAll("[aria-sort]").forEach((t) => t.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", down ? "descending" : "ascending");
      const order = [...body.rows].sort((a, b) => value(a, th.cellIndex).localeCompare(value(b, th.cellIndex), undefined, { numeric: true }));
      body.append(...(down ? order.reverse() : order));
    }));
    const all = el.querySelector("[data-va-all]");
    if (!all) return;
    const rows = [...body.querySelectorAll(".va-check")];
    const sync = () => {
      const on = rows.filter((r) => r.checked).length;
      all.checked = on === rows.length;
      all.indeterminate = on > 0 && on < rows.length;
    };
    all.addEventListener("change", () => { rows.forEach((r) => { r.checked = all.checked; }); });
    body.addEventListener("change", sync);
    sync();
  }

  // Pagination: moves the current page and sends a "va-page" event with its number
  function pagination(nav) {
    const pages = [...nav.querySelectorAll(".va-place:not([data-va-move])")];
    const moves = [...nav.querySelectorAll("[data-va-move]")];
    const now = () => pages.findIndex((p) => p.hasAttribute("aria-current"));
    const go = (i) => {
      pages.forEach((p, n) => (n === i ? p.setAttribute("aria-current", "page") : p.removeAttribute("aria-current")));
      moves.forEach((m) => { m.disabled = !pages[i + +m.dataset.vaMove]; });
      nav.dispatchEvent(new CustomEvent("va-page", { detail: i + 1, bubbles: true }));
    };
    pages.forEach((p, i) => p.addEventListener("click", () => go(i)));
    moves.forEach((m) => m.addEventListener("click", () => go(now() + +m.dataset.vaMove)));
  }

  function init(root = document) {
    each(root, '[role="tablist"]', tabs);
    each(root, "[data-va-reveal]", reveal);
    each(root, "[data-va-step]", step);
    each(root, "[data-va-value-of]", output);
    each(root, ".va-range", range);
    each(root, "[data-va-count-of]", count);
    each(root, "[data-va-validate]", validate);
    each(root, ".va-tags", tags);
    each(root, '[role="combobox"]', combobox);
    each(root, ".va-drop", drop);
    each(root, '[aria-haspopup="menu"]', menu);
    each(root, "[data-va-open]", opener);
    each(root, ".va-table", table);
    each(root, "[data-va-pages]", pagination);
    each(root, "[data-va-mixed]", (box) => { box.indeterminate = true; });
  }

  window.Vanille = { init };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => init()) : init();
})();
