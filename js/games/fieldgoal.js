/* =========================================================
   fieldgoal.js: FIELD GOAL FRENZY.
   Kick from farther and farther away. Three misses and the
   game is over. The view is from behind the kicker, drawn
   with simple 3D perspective: things farther away are drawn
   smaller and closer to the horizon.
   ========================================================= */
const FieldGoalGame = (() => {
  const HORIZON = 64;
  const FOCAL = 130;
  const CAM_H = 6; // camera height in yards

  // 3D (lateral x, depth z, height h) to 2D screen position
  function project(x, z, h = 0) {
    const s = FOCAL / (z + 4);
    return { x: 192 + x * s, y: HORIZON + CAM_H * s - h * s, s };
  }

  function mount(host, { below, onExit } = {}) {
    const g = { phase: "title", dist: 20, made: 0, misses: 0, best: 0, score: 0, wind: 0, t: 0, res: null, meter: null, flash: 0, streak: 0 };
    const eng = Engine.create(host, { update, render, onAutoPause: () => pause() });
    host.__game = g; // game state, for automated tests

    function title() {
      g.phase = "title";
      eng.showOverlay({
        title: "Field Goal Frenzy",
        body: U.h("div", null,
          MD.el("Every kick you make moves you **5 yards farther** back. **Three misses** and the game is over."),
          U.h("p", null, "Press ", UI.prompt("a"), " three times: start, set the power, then set the aim when the needle is centered. Watch the wind flags!")),
        buttons: [
          { label: "Start kicking", primary: true, icon: "football", onClick: start },
          { label: "How to play", icon: "help", onClick: howTo },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    function howTo() {
      eng.showOverlay({
        title: "How to play",
        body: U.h("div", null, Engine.controlsTable([["Start the kick / set power / set aim", "a"], ["Pause", "start"]]),
          MD.el("A real NFL extra point is a **33-yard** kick. The longest field goal in NFL history is **66 yards**. The posts are **18 feet 6 inches** apart.")),
        buttons: [{ label: "Got it", primary: true, back: true, onClick: title }],
      });
    }

    function pause() {
      if (eng.overlayOpen || g.phase === "title" || g.phase === "over") return;
      eng.pause();
      eng.showOverlay({
        title: "Paused",
        body: `Made **${g.made}** · Misses **${g.misses}/3** · Next kick **${g.dist} yards**`,
        buttons: [
          { label: "Resume", primary: true, back: true, onClick: () => { eng.hideOverlay(); eng.resume(); } },
          { label: "Restart", onClick: () => { eng.resume(); start(); } },
          { label: "Quit to Arcade", onClick: () => onExit && onExit() },
        ],
      });
    }

    function start() {
      Object.assign(g, { dist: 20, made: 0, misses: 0, best: 0, score: 0, streak: 0 });
      eng.hideOverlay();
      eng.resume();
      setup();
    }

    function setup() {
      g.phase = "aim";
      g.wind = Math.round((Math.random() * 2 - 1) * Math.min(1, 0.2 + g.dist / 70) * 10) / 10;
      g.meter = KickMeter.create({ needleSpeed: 1.2 + g.dist / 40, powerSpeed: 1.05 + g.dist / 120 });
      g.t = 0;
    }

    function update(dt, api) {
      const input = api.input;
      if (g.flash > 0) g.flash -= dt;
      if (input.pressed("start") && g.phase !== "title" && g.phase !== "over") { pause(); return; }
      if (g.phase === "aim") {
        g.meter.update(dt, input.pressed("a"));
        if (g.meter.phase === "done") {
          g.res = KickMeter.judge({ power: g.meter.power, aim: g.meter.aim, distance: g.dist, wind: g.wind });
          g.phase = "flight";
          g.t = 0;
        }
      } else if (g.phase === "flight") {
        g.t += dt;
        if (g.t >= 1.35) result(api);
      } else if (g.phase === "result") {
        g.t += dt;
        if (g.t > 1.6 || (g.t > 0.5 && input.pressed("a"))) {
          if (g.misses >= 3) gameOver();
          else setup();
        }
      }
    }

    function result(api) {
      g.phase = "result";
      g.t = 0;
      if (g.res.good) {
        g.made++;
        g.streak++;
        g.score += g.dist;
        g.best = Math.max(g.best, g.dist);
        if (g.dist >= 50) Progress.award("iron-leg");
        Sfx.play("good");
        if (g.dist >= 40) Sfx.play("crowd");
        api.burst(192, 60, { count: 30, speed: 70 });
        g.dist += 5;
      } else {
        g.misses++;
        g.streak = 0;
        Sfx.play("miss");
        api.rumble(0.3, 0.2, 120);
      }
    }

    function gameOver() {
      g.phase = "over";
      Progress.gameResult("fieldgoal", { score: g.best, records: { made: g.made } });
      const rec = Store.get().games.fieldgoal || {};
      eng.showOverlay({
        title: "Game over",
        body: MD.el(`You made **${g.made}** kicks. Longest: **${g.best || 0} yards**.\n\nYour best ever: **${rec.best || g.best} yards**.`),
        buttons: [
          { label: "Kick again", primary: true, onClick: start },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    /* ---------------- drawing ---------------- */
    function render(ctx, api) {
      drawStadium(ctx);
      drawField(ctx, g.dist);
      drawPosts(ctx, g.dist);
      // kicker and holder
      const kick = project(0, 4.5);
      const me = Teams.homeLook(Teams.mine());
      Sprites.player(ctx, kick.x + 12, kick.y + 6, Object.assign({ facing: -1, frame: 0, state: "stand" }, me));
      Sprites.player(ctx, kick.x - 10, kick.y + 10, Object.assign({ facing: 1, frame: g.phase === "flight" ? 1 : 0, moving: g.phase === "flight", state: "stand" }, me));
      if (g.phase === "flight" || g.phase === "result") drawBallFlight(ctx);
      else Sprites.ball(ctx, kick.x, kick.y + 4, 0, 0);
      api.drawParticles(ctx);
      drawHUD(ctx);
      if (g.phase === "aim") {
        g.meter.draw(ctx, 16, 120);
        const m = g.meter.phase;
        const msg = m === "ready" ? "PRESS TO START" : m === "power" ? "SET POWER" : "SET AIM";
        PixelFont.draw(ctx, msg, 72, 186, { align: "center", color: "#ffd166", shadow: "#000" });
        Engine.promptGlyph(ctx, "a", 72 + PixelFont.measure(msg) / 2 + 9, 189);
      }
      if (g.phase === "result") {
        const good = g.res.good;
        Engine.panel(ctx, 0, 92, 384, 32, "rgba(2,8,18,0.82)", null);
        PixelFont.draw(ctx, good ? "IT'S GOOD!" : "NO GOOD", 192, 98, { align: "center", color: good ? "#69BE28" : "#ffffff", scale: 2, shadow: "#000" });
        PixelFont.draw(ctx, good ? `${g.dist - 5} YARDS` : g.res.reason, 192, 114, { align: "center", color: "#cfd8e3" });
      }
    }

    function drawStadium(ctx) {
      const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
      sky.addColorStop(0, "#050b18");
      sky.addColorStop(1, "#16243b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 384, HORIZON + 2);
      // crowd
      for (let y = 26; y < HORIZON; y += 3) {
        for (let x = (y % 2) * 2; x < 384; x += 4) {
          const v = (x * 13 + y * 7) % 11;
          ctx.fillStyle = v < 3 ? "#2a3b57" : v < 5 ? "#3d4f70" : v < 6 ? "#69BE28" : "#1d2b42";
          ctx.fillRect(x, y, 2, 2);
        }
      }
      // lights
      for (const lx of [40, 344]) {
        ctx.fillStyle = "#3a4a63";
        ctx.fillRect(lx - 1, 4, 2, 22);
        ctx.fillStyle = "#fff6c8";
        ctx.fillRect(lx - 7, 2, 14, 4);
      }
    }

    function drawField(ctx, dist) {
      const far = dist + 14;
      const p0 = project(-30, 0);
      const p1 = project(-30, far);
      const p2 = project(30, far);
      const p3 = project(30, 0);
      ctx.fillStyle = "#2f7a3b";
      ctx.beginPath();
      ctx.moveTo(p0.x, Math.min(216, p0.y));
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, Math.min(216, p3.y));
      ctx.lineTo(384, 216);
      ctx.lineTo(0, 216);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1c4c26";
      ctx.fillRect(0, HORIZON, 384, 2);
      // yard lines every 5 yards up to the goal line; end zone beyond
      for (let z = 5; z <= dist - 10; z += 5) {
        const a = project(-26.7, z);
        const b = project(26.7, z);
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(b.x - a.x)), Math.max(1, Math.round(a.s / 40)));
      }
      // end zone: a trapezoid, because the far edge looks narrower
      const nl = project(-26.7, dist - 10);
      const nr = project(26.7, dist - 10);
      const fr = project(26.7, dist);
      const fl = project(-26.7, dist);
      ctx.fillStyle = "#0d2b4f";
      ctx.beginPath();
      ctx.moveTo(nl.x, nl.y);
      ctx.lineTo(nr.x, nr.y);
      ctx.lineTo(fr.x, fr.y);
      ctx.lineTo(fl.x, fl.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(Math.round(nl.x), Math.round(nl.y), Math.round(nr.x - nl.x), 1);
    }

    function drawPosts(ctx, dist) {
      const base = project(0, dist);
      const bar = project(0, dist, 3.33);
      const l = project(-3.08, dist, 3.33);
      const r = project(3.08, dist, 3.33);
      const lt = project(-3.08, dist, 15);
      const w = Math.max(1, Math.round(base.s / 30));
      ctx.fillStyle = "#ffd400";
      ctx.fillRect(Math.round(base.x) - w, Math.round(bar.y), w * 2, Math.round(base.y - bar.y));
      ctx.fillRect(Math.round(l.x), Math.round(bar.y), Math.round(r.x - l.x) + w, w);
      ctx.fillRect(Math.round(l.x), Math.round(lt.y), w, Math.round(l.y - lt.y));
      ctx.fillRect(Math.round(r.x), Math.round(lt.y), w, Math.round(r.y - lt.y));
      // wind flags on top of the uprights
      const flagDir = g.wind >= 0 ? 1 : -1;
      const flagLen = Math.max(2, Math.round(Math.abs(g.wind) * 8));
      ctx.fillStyle = "#e4572e";
      ctx.fillRect(Math.round(lt.x) + (flagDir < 0 ? -flagLen : w), Math.round(lt.y), flagLen, 2);
      ctx.fillRect(Math.round(r.x) + (flagDir < 0 ? -flagLen : w), Math.round(lt.y), flagLen, 2);
    }

    function drawBallFlight(ctx) {
      const t = Math.min(1, g.t / 1.25);
      const reach = Math.min(g.dist, g.res.maxRange) + (g.res.good ? 6 : 0);
      const z = 4.5 + reach * t;
      const lat = g.res.lateral * Math.pow(t, 1.3) * (reach / Math.max(1, g.dist));
      const apex = 7 + g.dist / 5;
      const h = Math.max(0, apex * Math.sin(Math.PI * Math.min(1, t * (g.res.good || g.res.reason !== "SHORT" ? 0.62 : 1))));
      const p = project(lat, z, h);
      const ground = project(lat, z, 0);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(Math.round(ground.x) - 2, Math.round(ground.y) - 1, 4, 2);
      const size = Math.max(2, Math.round(p.s / 9));
      ctx.fillStyle = "#7a3e14";
      ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, Math.max(2, Math.round(size * 0.7)));
    }

    function drawHUD(ctx) {
      Engine.panel(ctx, 0, 0, 384, 18, "rgba(4,10,20,0.9)", null);
      PixelFont.draw(ctx, `KICK: ${g.dist} YDS`, 6, 6, { color: "#ffffff" });
      PixelFont.draw(ctx, `MADE ${g.made}`, 150, 6, { color: "#69BE28" });
      const misses = "X".repeat(g.misses) + "-".repeat(Math.max(0, 3 - g.misses));
      PixelFont.draw(ctx, `MISSES ${misses}`, 220, 6, { color: g.misses ? "#ffd166" : "#a9b8c9" });
      const w = g.wind === 0 ? "CALM" : `${g.wind < 0 ? "←" : "→"}${Math.abs(Math.round(g.wind * 10))}`;
      PixelFont.draw(ctx, `WIND ${w}`, 378, 6, { color: "#cfd8e3", align: "right" });
    }

    title();
    if (below) {
      U.clear(below);
      below.append(U.h("span", null, "Kick: ", UI.prompt("a"), " three times (start, power, aim)."), U.h("span", null, "Pause: ", UI.prompt("start")));
    }
    return { destroy: () => eng.destroy() };
  }

  function thumb(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#0b1628";
    ctx.fillRect(0, 0, 384, 216);
    ctx.fillStyle = "#2f7a3b";
    ctx.beginPath();
    ctx.moveTo(0, 216); ctx.lineTo(150, 70); ctx.lineTo(234, 70); ctx.lineTo(384, 216); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd400";
    ctx.fillRect(191, 50, 3, 20);
    ctx.fillRect(170, 50, 45, 3);
    ctx.fillRect(170, 14, 3, 38);
    ctx.fillRect(212, 14, 3, 38);
    PixelFont.draw(ctx, "FIELD GOAL FRENZY", 192, 190, { align: "center", color: "#ffffff", shadow: "#000" });
  }

  return { mount, thumb };
})();
