/* =========================================================
   qbchallenge.js: QB CHALLENGE.
   Like a skills competition: receivers run across the field
   at different depths. Aim the target and throw. The ball
   takes time to get there, so aim where the receiver WILL be.
   (lead = receiver speed x flight time, the same idea you'll
   code in Chapter 7.)
   ========================================================= */
const QBChallengeGame = (() => {
  const PPY = 6;
  const FIELD_W = 160 / 3;
  const LEFT = (384 - FIELD_W * PPY) / 2;
  const sx = (x) => LEFT + x * PPY;
  const sy = (depth) => 196 - depth * PPY;
  const LANES = [{ depth: 6, pts: 1 }, { depth: 12, pts: 2 }, { depth: 19, pts: 3 }, { depth: 26, pts: 5 }];
  const BALL_SPEED = 24;

  function mount(host, { below, onExit } = {}) {
    const g = { phase: "title", time: 60, score: 0, streak: 0, hits: 0, throws: 0, receivers: [], ball: null, aim: { x: FIELD_W / 2, d: 12 }, popups: [], spawnT: 0, hoop: null, hoopT: 0 };
    const eng = Engine.create(host, { update, render, onAutoPause: () => pause() });
    host.__game = g; // game state, for automated tests

    function title() {
      g.phase = "title";
      eng.showOverlay({
        title: "QB Challenge",
        body: U.h("div", null,
          MD.el("Receivers run across the field. Move the **target** and throw. Deeper receivers are worth more. Hit **3 in a row** for a bonus. You have **60 seconds**."),
          U.h("p", null, "Move the target: ", UI.prompt("up"), UI.prompt("down"), UI.prompt("left"), UI.prompt("right"), ". Throw: ", UI.prompt("a"), "."),
          MD.el("**Tip:** the screen shows the ball's flight time. A receiver running 8 yards per second moves 8 yards in 1 second, so aim that far ahead of him.")),
        buttons: [
          { label: "Start the clock", primary: true, icon: "target", onClick: start },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    function pause() {
      if (eng.overlayOpen || g.phase !== "play") return;
      eng.pause();
      eng.showOverlay({
        title: "Paused",
        body: `Score **${g.score}** · Time **${Math.ceil(g.time)}s**`,
        buttons: [
          { label: "Resume", primary: true, back: true, onClick: () => { eng.hideOverlay(); eng.resume(); } },
          { label: "Restart", onClick: () => { eng.resume(); start(); } },
          { label: "Quit to Arcade", onClick: () => onExit && onExit() },
        ],
      });
    }

    function start() {
      Object.assign(g, { phase: "play", time: 60, score: 0, streak: 0, hits: 0, throws: 0, receivers: [], ball: null, popups: [], spawnT: 0, hoop: null, hoopT: 3 });
      g.aim = { x: FIELD_W / 2, d: 12 };
      for (let i = 0; i < 3; i++) spawn(i * 0.9);
      eng.hideOverlay();
      eng.resume();
      Sfx.play("whistle");
    }

    function spawn(delay = 0) {
      const lane = LANES[(Math.random() * LANES.length) | 0];
      const dir = Math.random() < 0.5 ? 1 : -1;
      const speed = 4.5 + lane.depth * 0.14 + Math.random() * 2.2;
      g.receivers.push({ x: dir > 0 ? -2 - delay * speed : FIELD_W + 2 + delay * speed, depth: lane.depth + (Math.random() - 0.5) * 2, vx: dir * speed, pts: lane.pts, frame: 0, animT: 0, caught: 0 });
    }

    function update(dt, api) {
      const input = api.input;
      for (const p of g.popups) p.t -= dt;
      g.popups = g.popups.filter((p) => p.t > 0);
      if (g.phase !== "play") return;
      if (input.pressed("start")) { pause(); return; }
      g.time -= dt;
      if (g.time <= 0) { end(); return; }

      // Move the aiming target
      const a = input.axis();
      g.aim.x = U.clamp(g.aim.x + a.x * 24 * dt, 1, FIELD_W - 1);
      g.aim.d = U.clamp(g.aim.d - a.y * 24 * dt, 3, 29);

      // Receivers
      for (const r of g.receivers) {
        if (r.caught > 0) {
          r.caught -= dt;
          if (r.caught <= 0) r.remove = true; // he jogs off after the catch
          continue;
        }
        r.x += r.vx * dt;
        r.animT += dt * 7;
        r.frame = Math.floor(r.animT) % 2;
      }
      g.receivers = g.receivers.filter((r) => r.x > -6 && r.x < FIELD_W + 6 && !r.remove);
      g.spawnT -= dt;
      if (g.receivers.length < 3 && g.spawnT <= 0) { spawn(); g.spawnT = 0.5; }

      // A hoop target that moves around (bonus)
      g.hoopT -= dt;
      if (g.hoopT <= 0) {
        g.hoop = { x: 6 + Math.random() * (FIELD_W - 12), d: 15 + Math.random() * 12, pts: 4 };
        g.hoopT = 8;
      }

      // Throw
      if (!g.ball && input.pressed("a")) {
        const dx = g.aim.x - FIELD_W / 2;
        const dd = g.aim.d;
        const dist = Math.hypot(dx, dd);
        const t = 0.25 + dist / BALL_SPEED;
        g.ball = { fromX: FIELD_W / 2, fromD: 0, toX: g.aim.x, toD: g.aim.d, t: 0, flight: t, peak: 1.5 + dist * 0.16 };
        g.throws++;
        Sfx.play("throw");
      }
      if (g.ball) {
        const b = g.ball;
        b.t += dt;
        if (b.t >= b.flight) land(api);
      }
    }

    function land(api) {
      const b = g.ball;
      g.ball = null;
      let best = null;
      let bd = Infinity;
      for (const r of g.receivers) {
        if (r.caught) continue;
        const d = Math.hypot(r.x - b.toX, r.depth - b.toD);
        if (d < bd) { bd = d; best = r; }
      }
      let pts = 0;
      let label = null;
      if (best && bd <= 1.1) {
        pts = best.pts + (bd <= 0.45 ? 1 : 0);
        label = bd <= 0.45 ? "DIME! +" + pts : "+" + pts;
        best.caught = 0.5;
        best.vx = 0;
        Sfx.play("catch");
      } else if (g.hoop && Math.hypot(g.hoop.x - b.toX, g.hoop.d - b.toD) <= 1.0) {
        pts = g.hoop.pts;
        label = "HOOP! +" + pts;
        g.hoop = null;
        g.hoopT = 2;
        Sfx.play("good");
      }
      if (pts) {
        g.hits++;
        g.streak++;
        if (g.streak % 3 === 0) { pts += 1; label += " STREAK +1"; Sfx.play("firstdown"); }
        g.score += pts;
        g.popups.push({ x: b.toX, d: b.toD, text: label, t: 1, color: "#69BE28" });
        api.burst(sx(b.toX), sy(b.toD), { count: 10, speed: 40 });
      } else {
        g.streak = 0;
        g.popups.push({ x: b.toX, d: b.toD, text: "MISS", t: 0.8, color: "#cfd8e3" });
        Sfx.play("blip");
      }
    }

    function end() {
      g.phase = "over";
      Sfx.play("whistle");
      if (g.score >= 15) Progress.award("dime");
      Progress.gameResult("qb", { score: g.score, records: { hits: g.hits } });
      const rec = Store.get().games.qb || {};
      const acc = g.throws ? Math.round((g.hits / g.throws) * 100) : 0;
      eng.showOverlay({
        title: "Time!",
        body: MD.el(`Score: **${g.score}** · Hits: **${g.hits}/${g.throws}** (${acc}%)\n\nYour best: **${rec.best || g.score}**.`),
        buttons: [
          { label: "Go again", primary: true, onClick: start },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    function render(ctx, api) {
      ctx.fillStyle = "#16361e";
      ctx.fillRect(0, 0, 384, 216);
      // field
      for (let d = -2; d < 34; d += 5) {
        ctx.fillStyle = Math.floor((d + 2) / 5) % 2 ? "#2a6f35" : "#2f7a3b";
        ctx.fillRect(sx(0), sy(d + 5), FIELD_W * PPY, 5 * PPY);
      }
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (let d = 0; d < 34; d += 5) ctx.fillRect(sx(0), Math.round(sy(d)), Math.round(FIELD_W * PPY), 1);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx(0) - 2, 16, 2, 200);
      ctx.fillRect(sx(FIELD_W), 16, 2, 200);
      // depth labels
      for (const lane of LANES) PixelFont.draw(ctx, `${lane.pts}`, sx(0) - 10, sy(lane.depth) - 3, { color: "#a9b8c9" });
      // hoop
      if (g.hoop) {
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx(g.hoop.x), sy(g.hoop.d), 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      // receivers
      const look = Teams.homeLook(Teams.mine());
      for (const r of g.receivers) {
        Sprites.player(ctx, sx(r.x), sy(r.depth) + 4, Object.assign({ facing: r.vx >= 0 ? 1 : -1, frame: r.frame, moving: r.vx !== 0, state: "stand", hasBall: r.caught > 0 }, look));
      }
      // QB
      Sprites.player(ctx, sx(FIELD_W / 2), sy(0) + 6, Object.assign({ facing: 1, frame: 0, state: "stand", hasBall: !g.ball }, look));
      // ball
      if (g.ball) {
        const b = g.ball;
        const t = b.t / b.flight;
        const x = b.fromX + (b.toX - b.fromX) * t;
        const d = b.fromD + (b.toD - b.fromD) * t;
        Sprites.ball(ctx, sx(x), sy(d), Math.sin(Math.PI * t) * b.peak * PPY, t * 4);
      }
      // aiming target
      if (g.phase === "play") {
        const ax = Math.round(sx(g.aim.x));
        const ay = Math.round(sy(g.aim.d));
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(ax - 7, ay, 5, 1); ctx.fillRect(ax + 3, ay, 5, 1);
        ctx.fillRect(ax, ay - 7, 1, 5); ctx.fillRect(ax, ay + 3, 1, 5);
        const dist = Math.hypot(g.aim.x - FIELD_W / 2, g.aim.d);
        PixelFont.draw(ctx, `${(0.25 + dist / BALL_SPEED).toFixed(1)}S`, ax + 9, ay - 9, { color: "#ffd166", shadow: "#000" });
      }
      for (const p of g.popups) PixelFont.draw(ctx, p.text, sx(p.x), sy(p.d) - 22 - (1 - p.t) * 10, { color: p.color, align: "center", shadow: "#000" });
      api.drawParticles(ctx);
      Engine.panel(ctx, 0, 0, 384, 16, "rgba(4,10,20,0.9)", null);
      PixelFont.draw(ctx, `SCORE ${g.score}`, 6, 5, { color: "#ffffff" });
      PixelFont.draw(ctx, `STREAK ${g.streak}`, 140, 5, { color: g.streak >= 2 ? "#69BE28" : "#a9b8c9" });
      PixelFont.draw(ctx, `TIME ${Math.max(0, Math.ceil(g.time))}`, 378, 5, { color: g.time < 10 ? "#ffd166" : "#ffffff", align: "right" });
    }

    title();
    if (below) {
      U.clear(below);
      below.append(U.h("span", null, "Aim: ", UI.prompt("up"), UI.prompt("down"), UI.prompt("left"), UI.prompt("right")), U.h("span", null, "Throw: ", UI.prompt("a")), U.h("span", null, "Pause: ", UI.prompt("start")));
    }
    return { destroy: () => eng.destroy() };
  }

  function thumb(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#2f7a3b";
    ctx.fillRect(0, 0, 384, 216);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let y = 20; y < 216; y += 30) ctx.fillRect(32, y, 320, 1);
    const look = Teams.homeLook(Teams.mine());
    Sprites.player(ctx, 120, 70, Object.assign({ facing: 1, frame: 1, moving: true, state: "stand" }, look));
    Sprites.player(ctx, 260, 120, Object.assign({ facing: -1, frame: 0, moving: true, state: "stand" }, look));
    Sprites.player(ctx, 192, 200, Object.assign({ facing: 1, frame: 0, state: "stand", hasBall: true }, look));
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(150, 70, 10, 1);
    ctx.fillRect(155, 65, 1, 10);
    PixelFont.draw(ctx, "QB CHALLENGE", 192, 10, { align: "center", color: "#ffffff", shadow: "#000" });
  }

  return { mount, thumb };
})();
