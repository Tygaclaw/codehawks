/* =========================================================
   engine.js: the shared game engine for the arcade.

   The game loop: about 60 times per second we
     1. read input (keyboard + controller)
     2. update the game by a fixed time step (1/60 s)
     3. draw everything
   A fixed step means the game runs the same speed on a fast
   computer and a slow one.

   The canvas is small (384 x 216 pixels) and stretched up
   with sharp pixels, for that old-school arcade look.
   Menus over the game are real HTML buttons, so the
   controller and screen readers can use them.
   ========================================================= */
const Engine = (() => {
  const STEP = 1 / 60;
  const W = 384;
  const H = 216;

  const COMPACT_KEY = { a: "K", b: "L", x: "J", y: "I", turbo: "SHIFT", start: "ESC", lb: "Q", rb: "E" };
  const PAD_COLORS = {
    xbox: { a: "#3d9a1e", b: "#c8352e", x: "#2f6fd6", y: "#c99a06" },
    playstation: { a: "#2b2f3a", b: "#2b2f3a", x: "#2b2f3a", y: "#2b2f3a" },
    nintendo: { a: "#3a414d", b: "#3a414d", x: "#3a414d", y: "#3a414d" },
  };
  const PS_SYMBOL_COLORS = { a: "#7fb2ff", b: "#ff7a7a", x: "#f49ad1", y: "#4fd1b5" };

  function create(host, { width = W, height = H, update, render, onAutoPause = null }) {
    const canvas = U.h("canvas", { width, height, "aria-hidden": "true" });
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const overlay = U.h("div", { class: "game-overlay", hidden: true, "data-pad-scope": "" });
    host.append(canvas, overlay);

    const input = GameInput.create();
    let release = PadNav.capture();
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let paused = false;
    let destroyed = false;
    let shakeT = 0;
    let shakeAmt = 0;
    const particles = [];

    const api = {
      canvas, ctx, input, width, height, host, time: 0,
      get paused() { return paused; },
      get overlayOpen() { return !overlay.hidden; },
      pause() { paused = true; },
      resume() { paused = false; last = performance.now(); acc = 0; },
      shake(amount = 3, time = 0.25) {
        if (Settings.reducedMotion()) return;
        shakeAmt = amount;
        shakeT = time;
      },
      rumble(strong = 0.6, weak = 0.4, ms = 150) { Pads.rumble(strong, weak, ms); },
      sfx(name) { Sfx.play(name); },
      burst(x, y, { count = 16, colors = ["#ffffff", "#69BE28", "#A5ACAF"], speed = 60, life = 0.8, gravity = 80, size = 2 } = {}) {
        if (Settings.reducedMotion() || Settings.get("celebrations") === "off") return;
        const n = Settings.get("celebrations") === "small" ? Math.ceil(count / 3) : count;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = speed * (0.4 + Math.random() * 0.8);
          particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.5, life, max: life, gravity, size, color: colors[(Math.random() * colors.length) | 0] });
        }
      },
      drawParticles(g, offX = 0, offY = 0) {
        for (const p of particles) {
          g.globalAlpha = Math.max(0, p.life / p.max);
          g.fillStyle = p.color;
          g.fillRect(Math.round(p.x - offX), Math.round(p.y - offY), p.size, p.size);
        }
        g.globalAlpha = 1;
      },
      text(str, x, y, opts) { return PixelFont.draw(ctx, str, x, y, opts); },
      showOverlay, hideOverlay, destroy,
      /** For testing: run the game forward by n fixed steps, then draw. */
      step(n = 1) {
        for (let i = 0; i < n; i++) {
          update(STEP, api);
          input.endFrame();
          stepParticles(STEP);
          api.time += STEP;
        }
        render(ctx, api);
      },
    };
    host.__engine = api; // lets automated tests (and curious coders) step the game

    function stepParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    function frame(now) {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 0.25) dt = 0.25;
      if (!paused) {
        acc += dt;
        let n = 0;
        while (acc >= STEP && n < 6) {
          update(STEP, api);
          input.endFrame();
          stepParticles(STEP);
          api.time += STEP;
          acc -= STEP;
          n++;
        }
        if (n === 6) acc = 0;
        if (shakeT > 0) shakeT -= dt;
      } else {
        input.endFrame();
      }
      ctx.save();
      if (shakeT > 0) ctx.translate(Math.round((Math.random() - 0.5) * shakeAmt * 2), Math.round((Math.random() - 0.5) * shakeAmt * 2));
      render(ctx, api);
      ctx.restore();
    }

    /** A menu over the game, made of real buttons. */
    function showOverlay({ title, body, buttons = [] }) {
      U.clear(overlay);
      const card = U.h("div", { class: "overlay-card", role: "dialog", "aria-modal": "true", "aria-label": title || "Game menu" });
      if (title) card.append(U.h("h2", null, title));
      if (body) card.append(typeof body === "string" ? MD.el(body) : body);
      if (buttons.length) {
        card.append(U.h("div", { class: "overlay-actions" }, buttons.map((b) => U.h("button", {
          class: "btn " + (b.primary ? "btn-primary" : ""),
          type: "button",
          "data-pad-default": b.primary ? "" : null,
          "data-pad-back": b.back ? "" : null,
          onclick: () => { Sfx.play("click"); if (b.onClick) b.onClick(); },
        }, b.icon ? Icons.el(b.icon, { size: 18 }) : null, b.label))));
      }
      overlay.append(card);
      overlay.hidden = false;
      input.setEnabled(false);
      if (release) { release(); release = null; }
      const first = U.$("[data-pad-default]", card) || U.$("button", card);
      setTimeout(() => { if (first && document.contains(first)) first.focus({ preventScroll: true }); }, 30);
    }

    function hideOverlay() {
      overlay.hidden = true;
      U.clear(overlay);
      if (!release) release = PadNav.capture();
      host.focus({ preventScroll: true });
      // A short delay so the button press that closed the menu
      // doesn't also count as a press inside the game.
      setTimeout(() => { if (!destroyed) { input.clear(); input.setEnabled(true); } }, 150);
    }

    overlay.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const back = U.$("[data-pad-back]", overlay);
        if (back) { e.preventDefault(); e.stopPropagation(); back.click(); }
      }
    });

    const onVis = () => { if (document.hidden && onAutoPause && overlay.hidden) onAutoPause(); };
    document.addEventListener("visibilitychange", onVis);

    function destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      input.destroy();
      if (release) release();
      release = null;
      document.removeEventListener("visibilitychange", onVis);
      canvas.remove();
      overlay.remove();
    }

    raf = requestAnimationFrame(frame);
    return api;
  }

  /** Draw a button prompt (controller button or keyboard key) on a canvas. */
  function promptGlyph(ctx, vbutton, x, y) {
    const isPad = Pads.device() === "pad";
    if (isPad && ["a", "b", "x", "y"].includes(vbutton)) {
      const fam = Pads.family();
      const label = Pads.label(vbutton);
      ctx.fillStyle = (PAD_COLORS[fam] || PAD_COLORS.xbox)[vbutton];
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1;
      ctx.stroke();
      PixelFont.draw(ctx, label, x + 0.5, y - 3, { color: fam === "playstation" ? PS_SYMBOL_COLORS[vbutton] : "#ffffff", align: "center" });
      return;
    }
    const label = isPad ? Pads.label({ turbo: "rt", start: "start", lb: "lb", rb: "rb" }[vbutton] || vbutton) : (COMPACT_KEY[vbutton] || vbutton.toUpperCase());
    const w = PixelFont.measure(label) + 5;
    ctx.fillStyle = "#1b2b44";
    ctx.fillRect(Math.round(x - w / 2), Math.round(y - 5), w, 11);
    ctx.strokeStyle = "#cfd8e3";
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x - w / 2) + 0.5, Math.round(y - 5) + 0.5, w - 1, 10);
    PixelFont.draw(ctx, label, x + 0.5, y - 3, { color: "#ffffff", align: "center" });
  }

  /** A box for HUD panels. */
  function panel(ctx, x, y, w, h, fill = "rgba(5, 12, 24, 0.82)", stroke = "rgba(255,255,255,0.18)") {
    ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
    }
  }

  /** A controls table for "How to play" menus. */
  function controlsTable(rows) {
    return U.h("table", { class: "controls-table" }, U.h("tbody", null, rows.map(([label, vb]) =>
      U.h("tr", null, U.h("td", null, label), U.h("td", null, Array.isArray(vb) ? vb.map((b) => UI.prompt(b)) : (typeof vb === "string" && GameInput.KEY_LABEL[vb] ? UI.prompt(vb) : vb))))));
  }

  return { create, promptGlyph, panel, controlsTable, W, H, STEP };
})();
