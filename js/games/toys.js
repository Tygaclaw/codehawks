/* =========================================================
   toys.js: small live previews inside lessons.
   Each toy runs YOUR function from the editor (after you
   press Run) and shows what it does. Anything you haven't
   written yet uses the coach's version, and the toy says so.
   ========================================================= */
const Toys = (() => {
  const { h } = U;

  /** Compile the named functions from your code. Missing ones use the coach's. */
  function compile(code, lesson, names) {
    const fns = {};
    const mine = new Set();
    for (const name of names) {
      try {
        fns[name] = Runner.compileFunction(code || "", name, { prefix: lesson.given || "" }).fn;
        mine.add(name);
      } catch (e) {
        fns[name] = Slots.coach[name] || null;
      }
    }
    return { fns, mine };
  }

  function usingLine(el, mine, names) {
    U.clear(el);
    const yours = names.filter((n) => mine.has(n));
    const coach = names.filter((n) => !mine.has(n));
    el.append(
      yours.length ? h("span", { class: "pill purple" }, Icons.el("code", { size: 13 }), "Yours: " + yours.map((n) => n + "()").join(", ")) : null,
      coach.length ? h("span", { class: "pill" }, "Coach: " + coach.map((n) => n + "()").join(", ")) : null);
  }

  /** Call one of your functions safely. */
  function safeCall(state, name, fallback, ...args) {
    const fn = state.fns[name];
    if (!fn) return fallback ? fallback(...args) : undefined;
    try {
      return fn(...args.map((a) => (a && typeof a === "object" ? Object.assign({}, a) : a)));
    } catch (err) {
      state.error = `Your ${name}() threw an error: ${err.message}`;
      if (state.onError) state.onError(state.error);
      return fallback ? fallback(...args) : undefined;
    }
  }

  /** A focusable canvas for toys you can play. */
  function canvasFrame(host, w, hgt, label) {
    const canvas = h("canvas", { width: w, height: hgt, "aria-hidden": "true" });
    const frame = h("div", { class: "game-frame toy-frame", tabindex: "0", role: "application", "aria-label": label, style: { aspectRatio: `${w} / ${hgt}` } }, canvas);
    host.append(frame);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    let release = null;
    frame.addEventListener("focus", () => { if (!release) release = PadNav.capture(); });
    frame.addEventListener("blur", () => { if (release) { release(); release = null; } });
    frame.addEventListener("mousedown", () => frame.focus());
    return {
      frame, canvas, ctx,
      active: () => frame.contains(document.activeElement),
      destroy() { if (release) release(); release = null; },
    };
  }

  function loop(fn) {
    let raf = 0;
    let last = performance.now();
    let stopped = false;
    const step = (now) => {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      fn(dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { stopped = true; cancelAnimationFrame(raf); };
  }

  /* ---------- Scoreboard (Chapters 1 to 3) ---------- */
  function scoreboard(host, { lesson, code }) {
    const names = ["scoreLine", "pointsFor", "touchdown", "fieldGoal"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    const me = Teams.mine();
    let home = 0;
    let away = 0;
    const board = h("div", { class: "toy-scoreboard", role: "status", "aria-live": "polite" });
    const using = h("div", { class: "row small" });
    const err = h("div", { class: "small", style: { color: "var(--warn)" } });
    const coach = Slots.coach;
    function paint() {
      const line = safeCall(st, "scoreLine", coach.scoreLine, me.abbr, home, "OPP", away);
      U.clear(board);
      board.append(h("div", { class: "sb-line" }, String(line)));
      err.textContent = st.error || "";
    }
    function add(play) {
      st.error = null;
      const before = home;
      let next;
      if (play === "TD" && st.mine.has("touchdown")) {
        next = safeCall(st, "touchdown", (s) => s + 6, home);
        if (!Number.isFinite(next)) { st.error = `Your touchdown(${before}) returned ${Harness.show(next)}. It should return a number (did you forget return?).`; next = before + 6; }
      } else if (play === "FG" && st.mine.has("fieldGoal")) {
        next = safeCall(st, "fieldGoal", (s) => s + 3, home);
        if (!Number.isFinite(next)) { st.error = `Your fieldGoal(${before}) returned ${Harness.show(next)}. It should return a number.`; next = before + 3; }
      } else {
        let pts = safeCall(st, "pointsFor", coach.pointsFor, play);
        if (!Number.isFinite(pts)) { st.error = `Your pointsFor("${play}") returned ${Harness.show(pts)}. It should return a number. Using the coach's value.`; pts = coach.pointsFor(play); }
        next = before + pts;
      }
      home = next;
      Sfx.play(play === "TD" ? "good" : "blip");
      paint();
    }
    const btn = (label, play) => h("button", { class: "btn btn-small", type: "button", onclick: () => add(play) }, label);
    host.append(h("div", { class: "stack" },
      board,
      h("div", { class: "row" }, btn("Touchdown", "TD"), btn("Field goal", "FG"), btn("Extra point", "XP"), btn("2-point try", "2PT"), btn("Safety", "SAFETY"),
        h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => { home = 0; away = 0; paint(); } }, "Reset")),
      using, err,
      h("p", { class: "toy-help mb-0" }, "The buttons call your functions. Run your code again after you change it.")));
    usingLine(using, st.mine, names);
    paint();
    return {
      refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); usingLine(using, st.mine, names); paint(); },
      destroy() {},
    };
  }

  /* ---------- Downs and distance (Chapters 3 and 4) ---------- */
  function downs(host, { lesson, code }) {
    const names = ["isFirstDown", "nextDown", "downName", "yardLineLabel"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    const coach = Slots.coach;
    let s = { los: 25, down: 1, toGo: 10, msg: "1st and 10. Pick a play." };
    const canvas = h("canvas", { width: 384, height: 96, "aria-hidden": "true" });
    const frame = h("div", { class: "game-frame", style: { aspectRatio: "384 / 96" } }, canvas);
    const ctx = canvas.getContext("2d");
    const status = h("div", { class: "toy-scoreboard", role: "status", "aria-live": "polite" });
    const using = h("div", { class: "row small" });
    const err = h("div", { class: "small", style: { color: "var(--warn)" } });

    function draw() {
      ctx.fillStyle = "#2f7a3b";
      ctx.fillRect(0, 0, 384, 96);
      const ppy = 384 / 60;
      const left = Math.max(-10, Math.min(s.los - 20, 50));
      for (let x = Math.ceil(left / 5) * 5; x < left + 60; x += 5) {
        const px = Math.round((x - left) * ppy);
        ctx.fillStyle = x <= 0 || x >= 100 ? "#0d2b4f" : "rgba(255,255,255,0.7)";
        if (x <= 0 || x >= 100) ctx.fillRect(px, 0, Math.ceil(5 * ppy), 96);
        else ctx.fillRect(px, 0, 1, 96);
        if (x % 10 === 0 && x > 0 && x < 100) PixelFont.draw(ctx, String(x <= 50 ? x : 100 - x), px, 84, { align: "center", color: "rgba(255,255,255,0.8)" });
      }
      ctx.fillStyle = "#4da3ff";
      ctx.fillRect(Math.round((s.los - left) * ppy) - 1, 0, 3, 96);
      if (s.los + s.toGo < 100) {
        ctx.fillStyle = "#ffd400";
        ctx.fillRect(Math.round((s.los + s.toGo - left) * ppy) - 1, 0, 3, 96);
      }
      Sprites.ball(ctx, (s.los - left) * ppy, 52, 0, 0);
    }

    function paint() {
      let dn = safeCall(st, "downName", coach.downName, s.down);
      if (typeof dn !== "string") { st.error = `Your downName() returned ${Harness.show(dn)}, not text. Using the coach's version.`; dn = coach.downName(s.down); }
      let spot = safeCall(st, "yardLineLabel", coach.yardLineLabel, Math.round(s.los));
      if (typeof spot !== "string") { st.error = `Your yardLineLabel() returned ${Harness.show(spot)}, not text. Using the coach's version.`; spot = coach.yardLineLabel(Math.round(s.los)); }
      U.clear(status);
      status.append(h("div", { class: "sb-line" }, `${dn} & ${s.los + s.toGo >= 100 ? "Goal" : s.toGo} at ${spot}`), h("div", { class: "small muted" }, s.msg));
      err.textContent = st.error || "";
      draw();
    }

    function play(gain, label) {
      st.error = null;
      const target = U.clamp(s.los + gain, 1, 100);
      if (target >= 100) { s = { los: 25, down: 1, toGo: 10, msg: "TOUCHDOWN! New drive from the 25." }; Sfx.play("good"); paint(); return; }
      gain = target - s.los;
      let fd = safeCall(st, "isFirstDown", coach.isFirstDown, gain, s.toGo);
      if (typeof fd !== "boolean") {
        st.error = `Your isFirstDown() returned ${Harness.show(fd)} (it should be true or false). Using the coach's version for this play.`;
        fd = coach.isFirstDown(gain, s.toGo);
      }
      let nd = safeCall(st, "nextDown", coach.nextDown, s.down, gain, s.toGo);
      const validDown = nd && typeof nd === "object" && (nd.turnover === true || (Number.isInteger(nd.down) && nd.down >= 1 && nd.down <= 4 && Number.isFinite(nd.toGo)));
      if (!validDown) {
        st.error = `Your nextDown() returned ${Harness.show(nd)}. It should return an object like { down: 2, toGo: 7 } or { turnover: true }. Using the coach's version for this play.`;
        nd = coach.nextDown(s.down, gain, s.toGo);
      }
      s.los = target;
      if (nd.turnover) {
        s.msg = `${label}. Turnover on downs! New drive from the 25.`;
        Object.assign(s, { los: 25, down: 1, toGo: 10 });
        Sfx.play("miss");
      } else {
        s.down = nd.down;
        s.toGo = Math.max(1, Math.round(nd.toGo));
        if (s.los + s.toGo > 100) s.toGo = 100 - s.los;
        s.msg = `${label}. ${fd ? "First down!" : "Next down."}`;
        Sfx.play(fd ? "firstdown" : "blip");
      }
      paint();
    }
    const btn = (label, gain) => h("button", { class: "btn btn-small", type: "button", onclick: () => play(gain, label) }, label);
    host.append(h("div", { class: "stack" }, frame, status,
      h("div", { class: "row" }, btn("Run for 3", 3), btn("Pass for 12", 12), btn("Sack for -6", -6), btn("Incomplete", 0), btn("Big play: 25", 25)),
      using, err));
    usingLine(using, st.mine, names);
    paint();
    return {
      refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); usingLine(using, st.mine, names); paint(); },
      destroy() {},
    };
  }

  /* ---------- Movement (Chapter 6) ---------- */
  function move(host, { lesson, code }) {
    const names = ["movePlayer", "normalize", "clamp"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    const coach = Slots.coach;
    const f = canvasFrame(host, 384, 192, "Movement preview. Click here, then use the arrow keys, WASD, or a controller to run.");
    const info = h("div", { class: "row small" });
    const err = h("div", { class: "small", style: { color: "var(--warn)" } });
    host.append(info, err, h("p", { class: "toy-help mb-0" }, "Click the field (or move to it with the controller), then run around. Hold two keys at once to run diagonally. Press Esc or B to leave."));
    const input = GameInput.create();
    const ppy = 8;
    const p = { x: 24, y: 12, speed: 8 };
    const trail = [];
    let measured = 0;
    usingLine(info, st.mine, names);
    const stop = loop((dt) => {
      const active = f.active();
      if (active && (input.pressed("start") || input.pressed("b"))) f.frame.blur();
      let dir = { x: 0, y: 0 };
      if (active) {
        dir = {
          x: (input.down("right") ? 1 : 0) - (input.down("left") ? 1 : 0),
          y: (input.down("down") ? 1 : 0) - (input.down("up") ? 1 : 0),
        };
        const s = Pads.stick("left");
        if (Math.hypot(s.x, s.y) > 0.1) dir = { x: s.x, y: s.y };
      }
      if (st.mine.has("normalize") && (dir.x || dir.y) && Math.hypot(dir.x, dir.y) > 1.0001) {
        const n = safeCall(st, "normalize", coach.normalize, dir.x, dir.y);
        if (n && typeof n.x === "number") dir = n;
      }
      const before = { x: p.x, y: p.y };
      const next = safeCall(st, "movePlayer", coach.movePlayer, { x: p.x, y: p.y, speed: p.speed }, dir, dt);
      if (next && Number.isFinite(next.x) && Number.isFinite(next.y)) { p.x = next.x; p.y = next.y; }
      if (st.mine.has("clamp")) {
        p.x = Number(safeCall(st, "clamp", coach.clamp, p.x, 0.5, 47.5));
        p.y = Number(safeCall(st, "clamp", coach.clamp, p.y, 0.5, 23.5));
      } else {
        p.x = ((p.x % 48) + 48) % 48;
        p.y = ((p.y % 24) + 24) % 24;
      }
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { p.x = 24; p.y = 12; }
      const moved = Math.hypot(p.x - before.x, p.y - before.y) / dt;
      if (moved > 0.1 && moved < 100) measured = measured * 0.85 + moved * 0.15; else measured *= 0.9;
      if (moved > 0.1) { trail.push({ x: p.x, y: p.y }); if (trail.length > 40) trail.shift(); }
      input.endFrame();
      // draw
      const ctx = f.ctx;
      ctx.fillStyle = "#2f7a3b";
      ctx.fillRect(0, 0, 384, 192);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      for (let x = 0; x <= 48; x += 5) ctx.fillRect(x * ppy, 0, 1, 192);
      if (st.mine.has("clamp")) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 384, 2); ctx.fillRect(0, 190, 384, 2); }
      ctx.fillStyle = "rgba(255,209,102,0.5)";
      for (const t of trail) ctx.fillRect(Math.round(t.x * ppy), Math.round(t.y * ppy), 2, 2);
      Sprites.player(ctx, p.x * ppy, p.y * ppy + 6, Object.assign({ facing: dir.x >= 0 ? 1 : -1, frame: Math.floor(performance.now() / 120) % 2, moving: moved > 0.5, state: "stand", hasBall: true }, Teams.homeLook(Teams.mine())));
      Engine.panel(ctx, 0, 0, 384, 14, "rgba(4,10,20,0.8)", null);
      PixelFont.draw(ctx, `SPEED ${measured.toFixed(1)} YD/S`, 4, 4, { color: measured > 8.6 ? "#ffd166" : "#ffffff" });
      PixelFont.draw(ctx, active ? "RUNNING" : "CLICK TO PLAY", 380, 4, { color: active ? "#69BE28" : "#a9b8c9", align: "right" });
      if (measured > 8.6) PixelFont.draw(ctx, "FASTER THAN 8! (DIAGONAL?)", 192, 180, { color: "#ffd166", align: "center", shadow: "#000" });
      err.textContent = st.error || "";
    });
    return {
      refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); usingLine(info, st.mine, names); },
      destroy() { stop(); input.destroy(); f.destroy(); },
    };
  }

  /* ---------- Passing (Chapter 7) ---------- */
  function throwToy(host, { lesson, code }) {
    const names = ["updateBall", "leadTarget", "isCatchable", "distance"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    const coach = Slots.coach;
    const f = canvasFrame(host, 384, 192, "Passing preview. Press Space or A to throw to the moving receiver.");
    const info = h("div", { class: "row small" });
    const err = h("div", { class: "small", style: { color: "var(--warn)" } });
    const throwBtn = h("button", { class: "btn btn-small btn-primary", type: "button", onclick: () => doThrow() }, Icons.el("football", { size: 14 }), "Throw");
    host.append(h("div", { class: "row" }, throwBtn, info), err, h("p", { class: "toy-help mb-0" }, "Top: the field from above. Bottom strip: the ball's height (z). Your updateBall() moves it every frame."));
    const input = GameInput.create();
    const ppy = 6;
    let wr = { x: 18, y: 4, vx: 0, vy: 7 };
    let ball = null;
    let result = "Press Throw (or click the field and press Space/A).";
    const arc = [];
    usingLine(info, st.mine, names);
    function doThrow() {
      if (ball) return;
      st.error = null;
      const qb = { x: 4, y: 14 };
      const v = 20;
      let t = Math.hypot(wr.x - qb.x, wr.y - qb.y) / v;
      let lead = st.mine.has("leadTarget") ? safeCall(st, "leadTarget", coach.leadTarget, { x: wr.x, y: wr.y, vx: wr.vx, vy: wr.vy }, t) : { x: wr.x, y: wr.y };
      if (!lead || !Number.isFinite(lead.x)) lead = { x: wr.x, y: wr.y };
      t = Math.hypot(lead.x - qb.x, lead.y - qb.y) / v;
      if (st.mine.has("leadTarget")) {
        const l2 = safeCall(st, "leadTarget", coach.leadTarget, { x: wr.x, y: wr.y, vx: wr.vx, vy: wr.vy }, t);
        if (l2 && Number.isFinite(l2.x)) lead = l2;
      }
      ball = { x: qb.x, y: qb.y, z: 2, vx: (lead.x - qb.x) / t, vy: (lead.y - qb.y) / t, vz: (12 * t) / 2 - 0.7 / t, g: 12, t: 0, flight: t };
      arc.length = 0;
      result = st.mine.has("leadTarget") ? "Thrown to where he's going (your leadTarget)." : "Thrown right at him (no lead yet).";
      Sfx.play("throw");
    }
    const stop = loop((dt) => {
      if (f.active()) {
        if (input.pressed("a")) doThrow();
        if (input.pressed("start") || input.pressed("b")) f.frame.blur();
      }
      input.endFrame();
      wr.y += wr.vy * dt;
      if (wr.y > 28 || wr.y < 2) wr.vy *= -1;
      if (ball) {
        const nb = safeCall(st, "updateBall", coach.updateBall, ball, dt);
        if (nb && ["x", "y", "z", "vx", "vy", "vz"].every((k) => Number.isFinite(nb[k]))) Object.assign(ball, nb);
        else { ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.vz -= 12 * dt; ball.z += ball.vz * dt; }
        ball.t += dt;
        arc.push({ x: ball.x, y: ball.y, z: ball.z });
        if (ball.z <= 2.5 && ball.vz < 0) {
          const ok = safeCall(st, "isCatchable", coach.isCatchable, { x: ball.x, y: ball.y, z: ball.z }, { x: wr.x, y: wr.y, reach: 1.25 });
          if (ok) { result = "Caught! Nice throw."; Sfx.play("catch"); ball = null; }
        }
        if (ball && (ball.z <= 0 || ball.t > 4)) {
          const d = safeCall(st, "distance", coach.distance, { x: ball.x, y: ball.y }, { x: wr.x, y: wr.y });
          result = `Incomplete. Missed by ${Number(d).toFixed(1)} yards.`;
          Sfx.play("miss");
          ball = null;
        }
      }
      const ctx = f.ctx;
      ctx.fillStyle = "#2f7a3b";
      ctx.fillRect(0, 0, 384, 192);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      for (let x = 0; x <= 64; x += 5) ctx.fillRect(x * ppy, 0, 1, 150);
      ctx.fillStyle = "#0b1628";
      ctx.fillRect(0, 150, 384, 42);
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(0, 186, 384, 1);
      for (const a of arc) {
        ctx.fillStyle = "rgba(255,209,102,0.6)";
        ctx.fillRect(Math.round(a.x * ppy), Math.round(a.y * 5), 1, 1);
        ctx.fillRect(Math.round(a.x * ppy), Math.round(186 - a.z * 6), 1, 1);
      }
      const look = Teams.homeLook(Teams.mine());
      Sprites.player(ctx, 4 * ppy, 14 * 5 + 6, Object.assign({ facing: 1, frame: 0, state: "stand", hasBall: !ball }, look));
      Sprites.player(ctx, wr.x * ppy, wr.y * 5 + 6, Object.assign({ facing: 1, frame: Math.floor(performance.now() / 120) % 2, moving: true, state: "stand" }, look));
      if (ball) {
        Sprites.ball(ctx, ball.x * ppy, ball.y * 5, ball.z * 4, ball.t * 3);
        ctx.fillStyle = "#7a3e14";
        ctx.fillRect(Math.round(ball.x * ppy) - 1, Math.round(186 - ball.z * 6) - 1, 3, 3);
      }
      PixelFont.draw(ctx, "HEIGHT (Z)", 4, 154, { color: "#7f93ab" });
      PixelFont.draw(ctx, result, 380, 154, { color: "#ffffff", align: "right" });
      err.textContent = st.error || "";
    });
    return {
      refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); usingLine(info, st.mine, names); },
      destroy() { stop(); input.destroy(); f.destroy(); },
    };
  }

  /* ---------- Defense AI (Chapter 8) ---------- */
  function chase(host, { lesson, code }) {
    const names = ["chase", "circlesTouch", "distance"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    const coach = Slots.coach;
    const f = canvasFrame(host, 384, 192, "Defense preview. Click here, then run away from the defenders with the arrow keys or a controller.");
    const info = h("div", { class: "row small" });
    const err = h("div", { class: "small", style: { color: "var(--warn)" } });
    host.append(info, err, h("p", { class: "toy-help mb-0" }, "The defenders use your chase() to run at you. Click the field, then try to escape. Press Esc or B to leave."));
    const input = GameInput.create();
    const ppy = 8;
    let me = { x: 8, y: 12 };
    let defs = [{ x: 40, y: 4, speed: 6.5 }, { x: 40, y: 20, speed: 5.5 }];
    let tackled = 0;
    let tackles = 0;
    usingLine(info, st.mine, names);
    const stop = loop((dt) => {
      const active = f.active();
      if (active && (input.pressed("start") || input.pressed("b"))) f.frame.blur();
      if (tackled > 0) {
        tackled -= dt;
        if (tackled <= 0) { me = { x: 8, y: 12 }; defs = [{ x: 40, y: 4, speed: 6.5 }, { x: 40, y: 20, speed: 5.5 }]; }
      } else {
        const a = active ? input.axis() : { x: 0, y: 0 };
        me.x = U.clamp(me.x + a.x * 8 * dt, 0.5, 47.5);
        me.y = U.clamp(me.y + a.y * 8 * dt, 0.5, 23.5);
        for (const d of defs) {
          if (!active) continue;
          const n = safeCall(st, "chase", coach.chase, { x: d.x, y: d.y, speed: d.speed }, { x: me.x, y: me.y }, dt);
          if (n && Number.isFinite(n.x) && Number.isFinite(n.y)) { d.x = n.x; d.y = n.y; }
          const hit = safeCall(st, "circlesTouch", coach.circlesTouch, { x: d.x, y: d.y, r: 0.5 }, { x: me.x, y: me.y, r: 0.5 });
          if (hit) { tackled = 1; tackles++; Sfx.play("tackle"); break; }
        }
      }
      input.endFrame();
      const ctx = f.ctx;
      ctx.fillStyle = "#2f7a3b";
      ctx.fillRect(0, 0, 384, 192);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      for (let x = 0; x <= 48; x += 5) ctx.fillRect(x * ppy, 0, 1, 192);
      Sprites.player(ctx, me.x * ppy, me.y * ppy + 6, Object.assign({ facing: 1, frame: Math.floor(performance.now() / 120) % 2, moving: true, state: tackled > 0 ? "down" : "stand", hasBall: true }, Teams.homeLook(Teams.mine())));
      for (const d of defs) Sprites.player(ctx, d.x * ppy, d.y * ppy + 6, Object.assign({ facing: d.x > me.x ? -1 : 1, frame: Math.floor(performance.now() / 140) % 2, moving: active, state: "stand" }, Teams.awayLook(Teams.OPPONENTS[1])));
      Engine.panel(ctx, 0, 0, 384, 14, "rgba(4,10,20,0.8)", null);
      PixelFont.draw(ctx, `TACKLES ${tackles}`, 4, 4, { color: "#ffffff" });
      PixelFont.draw(ctx, active ? (tackled > 0 ? "TACKLED!" : "RUN!") : "CLICK TO PLAY", 380, 4, { color: active ? "#ffd166" : "#a9b8c9", align: "right" });
      err.textContent = st.error || "";
    });
    return {
      refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); usingLine(info, st.mine, names); },
      destroy() { stop(); input.destroy(); f.destroy(); },
    };
  }

  /* ---------- 2D arrays: the LED board (Chapter 5) ---------- */
  function grid(host, { lesson, code }) {
    const names = ["makeBoard"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    const canvas = h("canvas", { width: 300, height: 110, "aria-hidden": "true" });
    const frame = h("div", { class: "game-frame", style: { aspectRatio: "300 / 110", maxWidth: "520px" } }, canvas);
    const ctx = canvas.getContext("2d");
    const out = h("div", { class: "small muted" });
    host.append(frame, out);
    function paint() {
      ctx.fillStyle = "#050101";
      ctx.fillRect(0, 0, 300, 110);
      let board = null;
      if (st.mine.has("makeBoard")) board = safeCall(st, "makeBoard", null);
      if (!Array.isArray(board)) {
        out.textContent = st.mine.has("makeBoard") ? "makeBoard() should return an array of rows." : "Write makeBoard() and press Run to see your board.";
        board = [["", "", "", "", "", "", "", "", ""], ["", "", "", "", "", "", "", "", ""], ["", "", "", "", "", "", "", "", ""]];
      } else {
        out.textContent = `Your board has ${board.length} rows and ${Array.isArray(board[0]) ? board[0].length : 0} columns. "P" is you, "D" is a defender.`;
      }
      board.slice(0, 5).forEach((row, r) => {
        (Array.isArray(row) ? row : []).slice(0, 12).forEach((cell, c) => {
          const x = 14 + c * 31;
          const y = 22 + r * 26;
          const color = cell === "P" ? "#ff3b2f" : cell === "D" ? "#a3150f" : "#2a0606";
          if (cell === "P" || cell === "D") { ctx.fillStyle = "rgba(255,50,40,0.18)"; ctx.fillRect(x - 3, y - 3, 24, 11); }
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 18, 5);
        });
      });
    }
    paint();
    return { refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); paint(); }, destroy() {} };
  }

  /* ---------- Game clock (Chapter 5) ---------- */
  function clock(host, { lesson, code }) {
    const names = ["formatClock"];
    let st = Object.assign(compile(code, lesson, names), { error: null });
    let seconds = 125;
    let running = false;
    const face = h("div", { class: "toy-scoreboard", role: "timer", "aria-live": "off" });
    const using = h("div", { class: "row small" });
    const err = h("div", { class: "small", style: { color: "var(--warn)" } });
    const toggle = h("button", { class: "btn btn-small btn-primary", type: "button", onclick: () => { running = !running; toggle.textContent = running ? "Pause" : "Start clock"; } }, "Start clock");
    host.append(face, h("div", { class: "row" }, toggle, h("button", { class: "btn btn-small", type: "button", onclick: () => { seconds = 125; paint(); } }, "Reset to 2:05"),
      h("button", { class: "btn btn-small", type: "button", onclick: () => { seconds = 9; paint(); } }, "Set to 0:09")), using, err,
      h("p", { class: "toy-help mb-0" }, "The clock runs 10 times faster than real time."));
    function paint() {
      st.error = null;
      const text = safeCall(st, "formatClock", Slots.coach.formatClock, Math.max(0, Math.ceil(seconds)));
      U.clear(face);
      face.append(h("div", { class: "sb-line" }, String(text)), h("div", { class: "small muted" }, `${Math.max(0, Math.ceil(seconds))} seconds left`));
      err.textContent = st.error || "";
    }
    usingLine(using, st.mine, names);
    paint();
    const stop = loop((dt) => {
      if (!running) return;
      const before = Math.ceil(seconds);
      seconds = Math.max(0, seconds - dt * 10);
      if (Math.ceil(seconds) !== before) paint();
      if (seconds <= 0) { running = false; toggle.textContent = "Start clock"; Sfx.play("whistle"); }
    });
    return {
      refresh(newCode) { st = Object.assign(compile(newCode, lesson, names), { error: null }); usingLine(using, st.mine, names); paint(); },
      destroy() { stop(); },
    };
  }

  const REGISTRY = { scoreboard, downs, move, throw: throwToy, chase, grid, clock };

  return {
    has: (name) => !!REGISTRY[name],
    mount: (name, host, opts) => REGISTRY[name](host, opts),
  };
})();
