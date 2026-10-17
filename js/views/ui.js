/* =========================================================
   ui.js: shared interface pieces used by every screen.
   ========================================================= */
const UI = (() => {
  const { h } = U;

  /* ---------- Toasts (small messages in the corner) ---------- */
  function toast(text, { icon = "check", kind = "", ms = 3400 } = {}) {
    const box = document.getElementById("toasts");
    if (!box) return;
    const el = h("div", { class: "toast " + kind, role: "status" }, Icons.el(icon, { size: 20 }), h("span", null, text));
    box.appendChild(el);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => {
      el.classList.add("leaving");
      setTimeout(() => el.remove(), 260);
    }, ms);
  }

  /* ---------- Modals (dialog boxes) ---------- */
  let modalStack = [];

  function modal({ title, body, actions = [], wide = false, onClose = null, dismissable = true, label = null }) {
    const lastFocus = document.activeElement;
    const titleId = U.uid("mt");
    const content = typeof body === "string" ? MD.el(body) : body;
    const actionEls = actions.map((a) => {
      const btn = h("button", {
        class: "btn " + (a.primary ? "btn-primary" : a.ghost ? "btn-ghost" : ""),
        type: "button",
        "data-pad-default": a.primary ? "" : null,
        "data-pad-back": a.back ? "" : null,
        onclick: () => { if (a.onClick) a.onClick(); if (a.keepOpen !== true) close(); },
      }, a.icon ? Icons.el(a.icon, { size: 18 }) : null, a.label);
      return btn;
    });
    const dialog = h("div", { class: "modal" + (wide ? " wide" : ""), role: "dialog", "aria-modal": "true", "aria-labelledby": title ? titleId : null, "aria-label": title ? null : label },
      title ? h("h2", { id: titleId }, title) : null,
      content,
      actionEls.length ? h("div", { class: "modal-actions" }, actionEls) : null);
    const backdrop = h("div", { class: "modal-backdrop" }, dialog);
    if (dismissable) backdrop.addEventListener("mousedown", (e) => { if (e.target === backdrop) close(); });
    const onKey = (e) => {
      if (e.key === "Escape" && dismissable) { e.stopPropagation(); close(); }
      if (e.key === "Tab") trapTab(e, dialog);
    };
    backdrop.addEventListener("keydown", onKey);
    document.getElementById("modal-root").appendChild(backdrop);
    const entry = { backdrop, close };
    modalStack.push(entry);
    const first = actionEls.find((b) => b.classList.contains("btn-primary")) || U.$("button, a[href], input, select, textarea", dialog);
    setTimeout(() => first && first.focus(), 30);

    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      backdrop.remove();
      modalStack = modalStack.filter((m) => m !== entry);
      if (onClose) onClose();
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }
    return close;
  }

  function closeModal() {
    const top = modalStack[modalStack.length - 1];
    if (top) top.close();
  }

  function trapTab(e, container) {
    const items = U.$$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', container)
      .filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Drawer (side panel) ---------- */
  let drawerClose = null;
  function drawer({ title, icon = "note", body, onClose }) {
    closeDrawer();
    const lastFocus = document.activeElement;
    const closeBtn = h("button", { class: "icon-btn", type: "button", "aria-label": "Close panel", "data-pad-back": "", onclick: () => closeDrawer() }, Icons.el("x"));
    const panel = h("aside", { class: "drawer", role: "dialog", "aria-label": title },
      h("div", { class: "drawer-head" }, Icons.el(icon), h("h2", null, title), h("div", { class: "grow" }), closeBtn),
      h("div", { class: "drawer-body" }, body));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); closeDrawer(); } });
    document.getElementById("drawer-root").appendChild(panel);
    drawerClose = () => {
      panel.remove();
      drawerClose = null;
      if (onClose) onClose();
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    };
    return panel;
  }
  function closeDrawer() { if (drawerClose) drawerClose(); }

  /* ---------- Controller / keyboard button prompts ---------- */
  function padGlyph(button) {
    const fam = Pads.family();
    const text = Pads.label(button);
    const face = ["a", "b", "x", "y"].includes(button);
    let cls = "pad-glyph";
    if (!face || fam === "nintendo") cls += " pill-glyph";
    else cls += " g-" + button + (fam === "playstation" ? " ps" : "");
    return h("span", { class: cls, "aria-label": `${text} button`, title: `${text} button` }, text);
  }

  /** Shows the controller button if you're using one, otherwise the key. */
  function prompt(virtualButton) {
    const span = h("span", { class: "prompt-glyph", dataset: { btn: virtualButton } });
    fillPrompt(span);
    return span;
  }
  function fillPrompt(span) {
    const b = span.dataset.btn;
    U.clear(span);
    if (Pads.device() === "pad") {
      const map = { a: "a", b: "b", x: "x", y: "y", turbo: "rt", start: "start", back: "select", lb: "lb", rb: "rb" };
      span.appendChild(padGlyph(map[b] || b));
    } else {
      span.appendChild(h("kbd", null, GameInput.KEY_LABEL[b] || b));
    }
  }
  Bus.on("input:device", () => U.$$(".prompt-glyph").forEach(fillPrompt));
  Bus.on("pad:connected", () => U.$$(".prompt-glyph").forEach(fillPrompt));

  /* ---------- Small widgets ---------- */
  function ring(pct, label, size = 64, stroke = 7) {
    const r = (100 - stroke) / 2;
    const c = 2 * Math.PI * r;
    const wrap = h("div", { class: "ring", style: { "--size": size + "px" }, role: "img", "aria-label": label });
    wrap.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="ring-track" cx="50" cy="50" r="${r}" fill="none" stroke-width="${stroke}"/>
      <circle class="ring-fill" cx="50" cy="50" r="${r}" fill="none" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - U.clamp(pct, 0, 1))}"/>
    </svg>`;
    wrap.appendChild(h("div", { class: "ring-label", "aria-hidden": "true" }, label.split(" ")[0]));
    return wrap;
  }

  function segmented(options, value, onChange, label) {
    const group = h("div", { class: "segmented", role: "radiogroup", "aria-label": label });
    const buttons = options.map((opt) => {
      const o = typeof opt === "object" ? opt : { value: opt, label: String(opt) };
      const b = h("button", {
        type: "button", role: "radio", "aria-checked": String(o.value === value),
        onclick: () => {
          buttons.forEach((x) => x.setAttribute("aria-checked", "false"));
          b.setAttribute("aria-checked", "true");
          onChange(o.value);
        },
      }, o.label);
      return b;
    });
    group.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      const i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const j = (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[j].focus();
      buttons[j].click();
    });
    group.append(...buttons);
    return group;
  }

  function toggle(checked, onChange, label) {
    const btn = h("button", {
      type: "button", class: "switch", role: "switch", "aria-checked": String(!!checked), "aria-label": label,
      onclick: () => {
        const v = btn.getAttribute("aria-checked") !== "true";
        btn.setAttribute("aria-checked", String(v));
        onChange(v);
      },
    });
    return btn;
  }

  function iconButton(icon, label, onClick, { pressed = null, id = null, cls = "" } = {}) {
    return h("button", {
      type: "button", class: "icon-btn " + cls, "aria-label": label, title: label, id,
      "aria-pressed": pressed === null ? null : String(pressed), onclick: onClick,
    }, Icons.el(icon));
  }

  /* ---------- Drive chart: a chapter as a football field ---------- */
  function driveChart(chapter, { compact = false } = {}) {
    const lessons = chapter.lessons;
    const n = lessons.length;
    const p = Curriculum.chapterProgress(chapter.id);
    const field = h("div", { class: "drive-chart", role: "img", "aria-label": `${chapter.title}: ${p.done} of ${n} lessons done.` });
    const leftEZ = 9, rightEZ = 9;
    const play = 100 - leftEZ - rightEZ;
    field.appendChild(h("div", { class: "ez left" }, compact ? "" : "START"));
    const right = h("div", { class: "ez right" + (p.done === n ? " scored" : "") }, compact ? "" : (p.done === n ? "TD!" : "GOAL"));
    field.appendChild(right);
    for (let k = 1; k < 10; k++) field.appendChild(h("div", { class: "yardline", style: { left: (leftEZ + (play * k) / 10) + "%" } }));
    lessons.forEach((l, i) => {
      const s = Curriculum.status(l.id);
      field.appendChild(h("div", {
        class: "play-tick" + (s === "done" ? " done" : s === "skipped" ? " skipped" : ""),
        style: { left: (leftEZ + (play * (i + 1)) / n) + "%" },
        title: `${i + 1}. ${l.title}`,
      }));
    });
    const pos = leftEZ + (play * p.done) / n;
    field.appendChild(h("div", { class: "los", style: { left: pos + "%" } }));
    const ball = h("div", { class: "ball", style: { left: pos + "%" } }, Icons.ball(compact ? 20 : 26));
    field.appendChild(ball);
    return field;
  }

  /* ---------- Celebrations (confetti), respecting settings ---------- */
  function celebrate(size = "small") {
    const pref = Settings.get("celebrations");
    if (pref === "off") return;
    if (Settings.reducedMotion()) return;
    const big = size === "big" && pref === "big";
    const count = big ? 90 : 28;
    const canvas = h("canvas", { class: "confetti-layer", "aria-hidden": "true" });
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const colors = ["#69BE28", "#A5ACAF", "#FFFFFF", "#4DA3FF", "#FFD166"];
    const cx = window.innerWidth / 2;
    const parts = Array.from({ length: count }, () => ({
      x: cx + (Math.random() - 0.5) * (big ? window.innerWidth * 0.6 : 240),
      y: window.innerHeight * (big ? 0.35 : 0.55),
      vx: (Math.random() - 0.5) * (big ? 9 : 5),
      vy: -Math.random() * (big ? 11 : 7) - 3,
      size: 4 + Math.random() * 5,
      color: colors[(Math.random() * colors.length) | 0],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
    }));
    const start = performance.now();
    const life = big ? 1900 : 1200;
    function frame(now) {
      const t = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.vy += 0.32;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t / life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (t < life) requestAnimationFrame(frame);
      else canvas.remove();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Glossary popovers ---------- */
  let termPop = null;
  function showTerm(btn) {
    closeTerm();
    const key = btn.dataset.term;
    const entry = typeof Glossary !== "undefined" ? Glossary.get(key) : null;
    const pop = h("div", { class: "term-pop", role: "dialog", "aria-label": `Meaning of ${key}` },
      h("div", { class: "term" }, entry ? entry.term : key,
        entry ? h("span", { class: "pill kind " + (entry.kind === "football" ? "green" : "blue") }, entry.kind === "football" ? "Football" : "Code") : null),
      h("div", null, entry ? entry.def : "No definition yet."),
      entry && entry.example ? h("div", { class: "mt-1" }, CodeEditor.block(entry.example)) : null);
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect();
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    let left = U.clamp(r.left, 8, window.innerWidth - pw - 8);
    let top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 8);
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    termPop = { pop, btn };
    btn.setAttribute("aria-expanded", "true");
  }
  function closeTerm() {
    if (!termPop) return;
    termPop.btn.setAttribute("aria-expanded", "false");
    termPop.pop.remove();
    termPop = null;
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest && e.target.closest(".term-btn");
    if (btn) {
      e.preventDefault();
      if (termPop && termPop.btn === btn) closeTerm();
      else showTerm(btn);
      return;
    }
    if (termPop && !termPop.pop.contains(e.target)) closeTerm();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTerm(); });
  window.addEventListener("resize", closeTerm);
  document.addEventListener("scroll", closeTerm, true);

  /* ---------- Read-aloud button ---------- */
  function speakButton(getText, label = "Read to me") {
    if (!Speech.supported()) return null;
    const btn = h("button", { type: "button", class: "btn btn-small btn-ghost", "aria-pressed": "false" });
    const set = (on) => {
      U.clear(btn);
      btn.append(Icons.el(on ? "stop" : "speaker", { size: 16 }), on ? "Stop reading" : label);
      btn.setAttribute("aria-pressed", String(on));
    };
    set(false);
    btn.addEventListener("click", () => {
      if (btn.getAttribute("aria-pressed") === "true") { Speech.stop(); set(false); return; }
      set(true);
      Speech.speak(getText(), { onEnd: () => set(false) });
    });
    const off = Bus.on("speech:end", () => {
      if (!document.contains(btn)) { off(); return; }
      set(false);
    });
    return btn;
  }

  function lessonTypePill(type) {
    const info = Curriculum.TYPE_INFO[type] || Curriculum.TYPE_INFO.code;
    return h("span", { class: "pill" }, Icons.el(info.icon, { size: 14 }), info.label);
  }

  return {
    toast, modal, closeModal, drawer, closeDrawer,
    padGlyph, prompt, ring, segmented, toggle, iconButton,
    driveChart, celebrate, closeTerm, speakButton, lessonTypePill,
  };
})();
