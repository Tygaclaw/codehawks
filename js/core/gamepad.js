/* =========================================================
   gamepad.js: controller support (Xbox, PlayStation, Switch).

   Three parts:
   1. Pads      - reads controllers every frame (Gamepad API).
   2. GameInput - one input object for games: keyboard + pad.
   3. PadNav    - move around the app's buttons with the D-pad.

   How the Gamepad API works: the browser does not send an
   event for every button press. Instead we ask for the
   current state ~60 times per second (this is "polling").
   ========================================================= */

const Pads = (() => {
  // Button order in the W3C "standard" mapping.
  const NAMES = ["a", "b", "x", "y", "lb", "rb", "lt", "rt", "select", "start", "ls", "rs", "up", "down", "left", "right", "home"];

  const info = new Map(); // pad index -> { id, family, mapping }
  const cur = {};
  const prev = {};
  NAMES.forEach((n) => { cur[n] = false; prev[n] = false; });
  const triggers = { lt: 0, rt: 0 };
  let left = { x: 0, y: 0 };
  let right = { x: 0, y: 0 };
  let rafId = null;
  let scanTimer = null;
  let device = "keyboard";
  let lastPadInput = 0;
  const frameFns = new Set();

  // For moving through menus: direction with auto-repeat.
  let navDir = null;
  let navNextAt = 0;
  let stickDir = null;

  function familyOf(id) {
    const s = String(id || "").toLowerCase();
    if (/054c|playstation|dualsense|dualshock|ps4|ps5|wireless controller/.test(s)) return "playstation";
    if (/057e|nintendo|pro controller|joy-con/.test(s)) return "nintendo";
    return "xbox";
  }

  function readPads() {
    try {
      return navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : [];
    } catch (err) {
      return []; // not allowed here (for example, an insecure page)
    }
  }

  function register(gp) {
    if (!gp) return;
    const known = info.get(gp.index);
    if (known && known.id === gp.id) return;
    const entry = { index: gp.index, id: gp.id, family: familyOf(gp.id), mapping: gp.mapping || "" };
    info.set(gp.index, entry);
    Bus.emit("pad:connected", entry);
    start();
  }

  window.addEventListener("gamepadconnected", (e) => register(e.gamepad));
  window.addEventListener("gamepaddisconnected", (e) => {
    const entry = info.get(e.gamepad.index);
    info.delete(e.gamepad.index);
    Bus.emit("pad:disconnected", entry);
    if (!info.size) stop();
  });

  // Some browsers only reveal a pad after a button press and may
  // not fire an event, so check now and then while none are known.
  function startScanning() {
    if (scanTimer) return;
    scanTimer = setInterval(() => {
      if (info.size) return;
      for (const gp of readPads()) if (gp && gp.connected !== false) register(gp);
    }, 1000);
  }

  function deadzone(x, y) {
    const dz = U.clamp(Settings.get("padDeadzone"), 0, 0.6);
    const m = Math.hypot(x, y);
    if (m < dz) return { x: 0, y: 0 };
    const scale = Math.min(1, (m - dz) / (1 - dz)) / m;
    return { x: U.clamp(x * scale, -1, 1), y: U.clamp(y * scale, -1, 1) };
  }

  // Old DirectInput pads report the D-pad as one "hat" axis.
  function hatToDirs(v) {
    if (v > 1.05 || v < -1.05) return {};
    const dirs = {};
    const near = (t) => Math.abs(v - t) < 0.12;
    if (near(-1) || near(-0.714) || near(1)) dirs.up = true;
    if (near(-0.714) || near(-0.428) || near(-0.143)) dirs.right = true;
    if (near(-0.143) || near(0.143) || near(0.428)) dirs.down = true;
    if (near(0.428) || near(0.714) || near(1)) dirs.left = true;
    return dirs;
  }

  function poll() {
    NAMES.forEach((n) => { prev[n] = cur[n]; cur[n] = false; });
    triggers.lt = 0;
    triggers.rt = 0;
    let lx = 0, ly = 0, rx = 0, ry = 0;

    for (const gp of readPads()) {
      if (!gp || gp.connected === false) continue;
      if (!info.has(gp.index)) register(gp);
      const buttons = gp.buttons || [];
      for (let i = 0; i < buttons.length && i < NAMES.length; i++) {
        const b = buttons[i];
        const value = typeof b === "object" ? b.value : b;
        const pressed = typeof b === "object" ? (b.pressed || value > 0.5) : value > 0.5;
        if (pressed) cur[NAMES[i]] = true;
        if (i === 6) triggers.lt = Math.max(triggers.lt, value || 0);
        if (i === 7) triggers.rt = Math.max(triggers.rt, value || 0);
      }
      const ax = gp.axes || [];
      if (Math.abs(ax[0] || 0) + Math.abs(ax[1] || 0) > Math.abs(lx) + Math.abs(ly)) { lx = ax[0] || 0; ly = ax[1] || 0; }
      if (Math.abs(ax[2] || 0) + Math.abs(ax[3] || 0) > Math.abs(rx) + Math.abs(ry)) { rx = ax[2] || 0; ry = ax[3] || 0; }
      if (gp.mapping !== "standard") {
        if (ax.length >= 10) Object.keys(hatToDirs(ax[9])).forEach((d) => { cur[d] = true; });
        else if (ax.length >= 8) {
          if (ax[7] < -0.5) cur.up = true;
          if (ax[7] > 0.5) cur.down = true;
          if (ax[6] < -0.5) cur.left = true;
          if (ax[6] > 0.5) cur.right = true;
        }
      }
    }

    left = deadzone(lx, ly);
    right = deadzone(rx, ry);

    const anyButton = NAMES.some((n) => cur[n] && !prev[n]);
    const anyStick = Math.hypot(left.x, left.y) > 0.4 || Math.hypot(right.x, right.y) > 0.4;
    if (anyButton || anyStick) {
      lastPadInput = performance.now();
      setDevice("pad");
    }

    // Emit menu navigation events (with key-repeat style timing).
    const now = performance.now();
    const m = Math.hypot(left.x, left.y);
    if (stickDir && m < 0.35) stickDir = null;
    if (m > 0.6) stickDir = Math.abs(left.x) > Math.abs(left.y) ? (left.x > 0 ? "right" : "left") : (left.y > 0 ? "down" : "up");
    const dir = cur.up ? "up" : cur.down ? "down" : cur.left ? "left" : cur.right ? "right" : stickDir;
    if (dir !== navDir) {
      navDir = dir;
      if (dir) { Bus.emit("pad:nav", dir); navNextAt = now + 380; }
    } else if (dir && now >= navNextAt) {
      Bus.emit("pad:nav", dir);
      navNextAt = now + 120;
    }
    for (const n of NAMES) {
      if (cur[n] && !prev[n] && !["up", "down", "left", "right"].includes(n)) Bus.emit("pad:button", n);
    }

    frameFns.forEach((fn) => { try { fn(); } catch (err) { console.error(err); } });
    rafId = requestAnimationFrame(poll);
  }

  function start() {
    if (rafId === null) rafId = requestAnimationFrame(poll);
  }

  function stop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
    NAMES.forEach((n) => { cur[n] = false; prev[n] = false; });
    left = { x: 0, y: 0 };
    right = { x: 0, y: 0 };
  }

  function setDevice(d) {
    if (d === device) return;
    device = d;
    document.documentElement.classList.toggle("pad-active", d === "pad");
    Bus.emit("input:device", d);
  }

  window.addEventListener("keydown", () => setDevice("keyboard"), true);
  window.addEventListener("pointerdown", () => setDevice("pointer"), true);

  function family() {
    const override = Settings.get("padLabels");
    if (override && override !== "auto") return override;
    const first = info.values().next().value;
    return first ? first.family : "xbox";
  }

  /** Short label for a face button on the current controller. */
  function label(button) {
    const fam = family();
    const tables = {
      xbox: { a: "A", b: "B", x: "X", y: "Y", lb: "LB", rb: "RB", lt: "LT", rt: "RT", start: "Menu", select: "View" },
      playstation: { a: "✕", b: "○", x: "□", y: "△", lb: "L1", rb: "R1", lt: "L2", rt: "R2", start: "Options", select: "Share" },
      nintendo: { a: "B", b: "A", x: "Y", y: "X", lb: "L", rb: "R", lt: "ZL", rt: "ZR", start: "+", select: "−" },
    };
    return (tables[fam] || tables.xbox)[button] || button.toUpperCase();
  }

  function rumble(strong = 0.5, weak = 0.5, ms = 120) {
    if (!Settings.get("padVibration")) return;
    for (const gp of readPads()) {
      if (!gp || !gp.vibrationActuator || typeof gp.vibrationActuator.playEffect !== "function") continue;
      gp.vibrationActuator.playEffect("dual-rumble", {
        startDelay: 0, duration: ms, strongMagnitude: U.clamp(strong, 0, 1), weakMagnitude: U.clamp(weak, 0, 1),
      }).catch(() => {});
    }
  }

  startScanning();

  return {
    isDown: (n) => !!cur[n],
    justPressed: (n) => !!cur[n] && !prev[n],
    stick: (which = "left") => (which === "left" ? left : right),
    trigger: (n) => triggers[n] || 0,
    connected: () => Array.from(info.values()),
    hasPad: () => info.size > 0,
    family, label, rumble,
    device: () => device,
    lastInputAt: () => lastPadInput,
    onFrame(fn) { frameFns.add(fn); return () => frameFns.delete(fn); },
    /** For automated tests: read the controllers once, right now. */
    pollOnce() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      poll();
    },
    secure: () => window.isSecureContext !== false,
    supported: () => typeof navigator.getGamepads === "function",
  };
})();

/* ---------------------------------------------------------
   GameInput: what a game asks for. Keyboard and controller
   both turn into the same "virtual buttons":
     up down left right  a b x y  turbo  start  back  lb rb
   --------------------------------------------------------- */
const GameInput = (() => {
  const KEYS = {
    ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
    ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
    Space: "a", KeyK: "a", Enter: "a",
    KeyL: "b", KeyJ: "x", KeyI: "y",
    ShiftLeft: "turbo", ShiftRight: "turbo",
    Escape: "start", KeyP: "start",
    Backspace: "back", KeyQ: "lb", KeyE: "rb",
  };
  // Keyboard key shown in on-screen prompts for each virtual button.
  const KEY_LABEL = { a: "Space", b: "L", x: "J", y: "I", turbo: "Shift", start: "Esc", back: "Bksp", lb: "Q", rb: "E", up: "↑", down: "↓", left: "←", right: "→" };
  // One physical button can count as more than one virtual button:
  // RB is turbo while running AND "field goal" on the 4th-down menu.
  const PAD_FOR = { a: ["a"], b: ["b"], x: ["x"], y: ["y"], turbo: ["rt", "rb"], start: ["start"], back: ["select"], lb: ["lb", "lt"], rb: ["rb"], up: ["up"], down: ["down"], left: ["left"], right: ["right"] };
  const BUTTONS = Object.keys(PAD_FOR);

  function create({ element = window } = {}) {
    const keyHeld = {};
    const latched = {};
    let enabled = true;

    function onKeyDown(e) {
      if (!enabled || U.isTypingTarget(e.target)) return;
      // Let Enter/Space work normally on buttons and links (menus over the game).
      if (e.target && e.target.closest && e.target.closest("button, a, select, [data-pad-scope]")) return;
      const b = KEYS[e.code];
      if (!b) return;
      e.preventDefault();
      if (!e.repeat) latched[b] = true;
      keyHeld[b] = true;
    }
    function onKeyUp(e) {
      const b = KEYS[e.code];
      if (b) keyHeld[b] = false;
    }
    function onBlur() { for (const k in keyHeld) keyHeld[k] = false; }

    element.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    const offFrame = Pads.onFrame(() => {
      if (!enabled) return;
      for (const b of BUTTONS) {
        if (PAD_FOR[b].some((n) => Pads.justPressed(n))) latched[b] = true;
      }
      const s = Pads.stick("left");
      // Stick flicks count as presses for menus inside games.
      for (const [b, test] of [["up", s.y < -0.6], ["down", s.y > 0.6], ["left", s.x < -0.6], ["right", s.x > 0.6]]) {
        const key = "_stick_" + b;
        if (test && !latched[key + "_held"]) latched[b] = true;
        latched[key + "_held"] = test;
      }
    });

    function down(b) {
      if (!enabled) return false;
      if (keyHeld[b]) return true;
      if ((PAD_FOR[b] || []).some((n) => Pads.isDown(n))) return true;
      if (b === "turbo" && Pads.trigger("rt") > 0.35) return true;
      const s = Pads.stick("left");
      if (b === "up") return s.y < -0.5;
      if (b === "down") return s.y > 0.5;
      if (b === "left") return s.x < -0.5;
      if (b === "right") return s.x > 0.5;
      return false;
    }

    function pressed(b) { return enabled && !!latched[b]; }

    /** Movement as a vector. Analog stick gives partial values. */
    function axis() {
      let x = (down("right") ? 1 : 0) - (down("left") ? 1 : 0);
      let y = (down("down") ? 1 : 0) - (down("up") ? 1 : 0);
      const s = Pads.stick("left");
      if (Math.hypot(s.x, s.y) > Math.hypot(x, y) * 0.99 && (s.x || s.y)) { x = s.x; y = s.y; }
      const m = Math.hypot(x, y);
      if (m > 1) { x /= m; y /= m; }
      return { x, y };
    }

    function endFrame() {
      for (const k of Object.keys(latched)) if (!k.endsWith("_held")) latched[k] = false;
    }

    function clear() {
      for (const k of Object.keys(latched)) latched[k] = false;
      onBlur();
    }

    return {
      down, pressed, axis, endFrame, clear,
      setEnabled(v) { enabled = v; if (!v) clear(); },
      destroy() {
        element.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", onBlur);
        offFrame();
      },
    };
  }

  /** Text for prompts: shows a controller button or a keyboard key. */
  function promptLabel(b) {
    if (Pads.device() === "pad") {
      const padName = (PAD_FOR[b] || [b])[0] || b;
      return Pads.label(padName);
    }
    return KEY_LABEL[b] || b;
  }

  return { create, promptLabel, KEY_LABEL };
})();

/* ---------------------------------------------------------
   PadNav: use the controller to move around the app.
     D-pad / left stick : move between buttons
     A : select      B : back      LB / RB : switch section
     Start : jump to the main menu    Right stick : scroll
   Games "capture" the controller while you are playing.
   --------------------------------------------------------- */
const PadNav = (() => {
  let captures = 0;
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

  function capture() {
    captures++;
    updateHint();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      captures = Math.max(0, captures - 1);
      updateHint();
    };
  }

  const isCaptured = () => captures > 0;

  function scope() {
    const modals = U.$$(".modal-backdrop");
    if (modals.length) return modals[modals.length - 1];
    const drawer = U.$(".drawer");
    if (drawer) return drawer;
    const overlays = U.$$("[data-pad-scope]").filter((el) => !el.hidden && el.offsetParent !== null);
    if (overlays.length) return overlays[overlays.length - 1];
    return document.getElementById("app");
  }

  function visible(el) {
    if (el.closest("[hidden], [inert], [aria-hidden='true']")) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const style = getComputedStyle(el);
    return style.visibility !== "hidden" && style.display !== "none";
  }

  function candidates(root) {
    return U.$$(FOCUSABLE, root).filter((el) => visible(el) && !el.classList.contains("editor-input-skip"));
  }

  function focusEl(el) {
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: Settings.reducedMotion() ? "auto" : "smooth" });
    Sfx.play("nav");
  }

  function defaultTarget(root) {
    return U.$("[data-pad-default]", root) && visible(U.$("[data-pad-default]", root))
      ? U.$("[data-pad-default]", root)
      : candidates(U.$("#main", root) || root)[0] || candidates(root)[0];
  }

  function move(dir) {
    const root = scope();
    const items = candidates(root);
    const cur = document.activeElement;
    if (!cur || cur === document.body || !root.contains(cur) || !items.includes(cur)) {
      focusEl(defaultTarget(root));
      return;
    }
    const a = cur.getBoundingClientRect();
    const ac = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
    let best = null;
    let bestScore = Infinity;
    for (const el of items) {
      if (el === cur || el.contains(cur) || cur.contains(el)) continue;
      const b = el.getBoundingClientRect();
      const bc = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
      let gap, off;
      if (dir === "right") { if (bc.x <= ac.x + 1 || b.left < a.left + 1) continue; gap = Math.max(0, b.left - a.right); off = overlap(a.top, a.bottom, b.top, b.bottom) ? 0 : Math.abs(bc.y - ac.y); }
      else if (dir === "left") { if (bc.x >= ac.x - 1 || b.right > a.right - 1) continue; gap = Math.max(0, a.left - b.right); off = overlap(a.top, a.bottom, b.top, b.bottom) ? 0 : Math.abs(bc.y - ac.y); }
      else if (dir === "down") { if (bc.y <= ac.y + 1 || b.top < a.top + 1) continue; gap = Math.max(0, b.top - a.bottom); off = overlap(a.left, a.right, b.left, b.right) ? 0 : Math.abs(bc.x - ac.x); }
      else { if (bc.y >= ac.y - 1 || b.bottom > a.bottom - 1) continue; gap = Math.max(0, a.top - b.bottom); off = overlap(a.left, a.right, b.left, b.right) ? 0 : Math.abs(bc.x - ac.x); }
      const score = gap + off * 2.2 + Math.hypot(bc.x - ac.x, bc.y - ac.y) * 0.05;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) {
      focusEl(best);
    } else if (dir === "down" || dir === "up") {
      const sc = scrollParent(cur);
      if (sc) sc.scrollBy({ top: (dir === "down" ? 1 : -1) * sc.clientHeight * 0.5, behavior: Settings.reducedMotion() ? "auto" : "smooth" });
    }
  }

  function overlap(a1, a2, b1, b2) { return Math.min(a2, b2) - Math.max(a1, b1) > 4; }

  function scrollParent(el) {
    let node = el && el.parentElement;
    while (node && node !== document.body) {
      const s = getComputedStyle(node);
      if (/(auto|scroll)/.test(s.overflowY) && node.scrollHeight > node.clientHeight + 4) return node;
      node = node.parentElement;
    }
    return document.getElementById("main");
  }

  function back() {
    const root = scope();
    const backBtn = U.$("[data-pad-back]", root);
    if (backBtn && visible(backBtn)) { backBtn.click(); return; }
    if (root.classList && root.classList.contains("modal-backdrop")) { UI.closeModal(); return; }
    if (root.classList && root.classList.contains("drawer")) { UI.closeDrawer(); return; }
    if (U.$(".term-pop")) { UI.closeTerm(); return; }
    if (location.hash && location.hash !== "#/home") history.back();
  }

  function cycleSection(step) {
    const links = U.$$(".sidenav .nav-link");
    if (!links.length) return;
    let i = links.findIndex((l) => l.getAttribute("aria-current") === "page");
    i = (i + step + links.length) % links.length;
    location.hash = links[i].getAttribute("href");
  }

  Bus.on("pad:nav", (dir) => {
    if (isCaptured() || !Settings.get("padNav")) return;
    move(dir);
    showHint();
  });

  Bus.on("pad:button", (name) => {
    if (isCaptured() || !Settings.get("padNav")) return;
    showHint();
    const active = document.activeElement;
    if (name === "a") {
      if (!active || active === document.body || !scope().contains(active)) { focusEl(defaultTarget(scope())); return; }
      if (active.tagName === "TEXTAREA" || (active.tagName === "INPUT" && active.type === "text")) return;
      Sfx.play("click");
      active.click();
    } else if (name === "b") {
      back();
    } else if (name === "lb") {
      cycleSection(-1);
    } else if (name === "rb") {
      cycleSection(1);
    } else if (name === "start") {
      // On a game menu, Start means "resume" (the menu's back button).
      const root = scope();
      if (root.hasAttribute && root.hasAttribute("data-pad-scope")) { back(); return; }
      const cur = U.$('.sidenav .nav-link[aria-current="page"]') || U.$(".sidenav .nav-link");
      if (cur) focusEl(cur);
    }
  });

  // Right stick scrolls the page.
  Pads.onFrame(() => {
    if (isCaptured()) return;
    const r = Pads.stick("right");
    if (Math.abs(r.y) > 0.05) {
      const sc = scrollParent(document.activeElement) || document.getElementById("main");
      if (sc) sc.scrollTop += r.y * 16;
    }
  });

  // Small reminder bar at the bottom while you use a controller.
  let hintTimer = null;
  function showHint() {
    const bar = document.getElementById("pad-hint");
    if (!bar || isCaptured()) return;
    U.clear(bar);
    bar.append(
      U.h("span", null, UI.padGlyph("a"), "Select"),
      U.h("span", null, UI.padGlyph("b"), "Back"),
      U.h("span", null, UI.padGlyph("lb"), UI.padGlyph("rb"), "Sections"),
      U.h("span", null, UI.padGlyph("start"), "Main menu"),
    );
    bar.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { bar.hidden = true; }, 5000);
  }
  function updateHint() {
    const bar = document.getElementById("pad-hint");
    if (bar && isCaptured()) bar.hidden = true;
  }

  return { capture, isCaptured, move, focusDefault: () => focusEl(defaultTarget(scope())) };
})();
