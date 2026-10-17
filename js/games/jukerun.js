/* =========================================================
   jukerun.js: JUKE RUN.
   A side-scrolling runner with real football rules:
   your 4 downs are your lives. Get tackled, and it's the next
   down. Gain 10 yards within 4 downs for a fresh set of
   downs. Reach the end zone for a touchdown. A 60-second clock
   keeps every game short.

   Moves: switch lanes (up/down), hurdle (A), spin (B),
   turbo (hold). The hurdle uses gravity: the jump speed
   shrinks a little every frame until you come back down.
   ========================================================= */
const JukeRunGame = (() => {
  const PPY = 8;
  const LANE_Y = [132, 162, 192];
  const PLAYER_SX = 88;
  const GRAVITY = 30;
  const JUMP_V = 9.6;

  function mount(host, { below, onExit } = {}) {
    const g = { phase: "title" };
    const eng = Engine.create(host, { update, render, onAutoPause: () => pause() });
    host.__game = g; // game state, for automated tests
    const me = Teams.mine();
    const opp = Teams.opponent(7);

    function title() {
      g.phase = "title";
      eng.showOverlay({
        title: "Juke Run",
        body: U.h("div", null,
          MD.el("**60 seconds** on the clock. **4 downs** to gain **10 yards**.\n\n- A tackle costs a down and 3 seconds. Then the defense lines up again, so read it before the next play.\n- A touchdown adds time (15 seconds, then less each time) and makes the defense tougher.\n- The game ends when time runs out, or on a turnover on downs."),
          Engine.controlsTable([
            ["Switch lanes", ["up", "down"]],
            ["Hurdle (jump)", "a"],
            ["Spin through a tackle", "b"],
            ["Turbo (hold)", "turbo"],
            ["Pause", "start"],
          ]),
          MD.el("Hurdle over **divers** (low tacklers). Spin or switch lanes to beat the others.")),
        buttons: [
          { label: "Hike!", primary: true, icon: "football", onClick: start },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    function pause() {
      if (eng.overlayOpen || g.phase === "title" || g.phase === "over") return;
      eng.pause();
      eng.showOverlay({
        title: "Paused",
        body: `**${Math.floor(g.total)} yards** · ${g.tds} TD · ${Math.ceil(g.time)} seconds left`,
        buttons: [
          { label: "Resume", primary: true, back: true, onClick: () => { eng.hideOverlay(); eng.resume(); } },
          { label: "Restart", onClick: () => { eng.resume(); start(); } },
          { label: "Quit to Arcade", onClick: () => onExit && onExit() },
        ],
      });
    }

    function start() {
      Object.assign(g, {
        phase: "run", x: 0, lane: 1, laneY: LANE_Y[1], z: 0, vz: 0, spinT: 0, spinCd: 0, stamina: 1,
        driveStart: 0, los: 0, down: 1, toGo: 10, total: 0, tds: 0, speedBonus: 0, time: 60,
        defs: [], nextSpawn: 20, banner: null, tackledT: 0, animT: 0, flash: 0,
      });
      eng.hideOverlay();
      eng.resume();
      Sfx.play("hike");
    }

    const yardLine = () => 25 + (g.x - g.driveStart);
    // Like NFL Blitz's long first downs: each touchdown makes the defense
    // tougher, so a first down needs 5 more yards (10, 15, 20, ... up to 30).
    const seriesYards = () => Math.min(30, 10 + (g.tds || 0) * 5);

    // Defenders stand in groups down the field. g.nextSpawn is the yard
    // where the next group stands. A group is added just before it
    // scrolls onto the screen (48 yards ahead). Each drive starts with
    // the field already filled, so the whole drive has defenders.
    function spawnGroup(atX) {
      const count = Math.random() < 0.35 + Math.min(0.4, g.tds * 0.1) ? 2 : 1;
      // A lone defender comes at your lane half the time, so standing still doesn't work.
      const lanes = count === 1 && Math.random() < 0.5 ? [g.lane] : U.shuffle([0, 1, 2]).slice(0, count);
      for (const lane of lanes) {
        const r = Math.random();
        const type = r < 0.3 ? "stand" : r < 0.6 ? "run" : r < 0.8 ? "dive" : "switch";
        g.defs.push({ x: atX + Math.random() * 6, lane, laneY: LANE_Y[lane], type, vx: type === "run" ? -4 : 0, state: "up", diveT: 0, switched: false, animT: 0 });
      }
      g.nextSpawn = atX + Math.max(9, 17 - g.tds * 1.5) + Math.random() * 8;
    }

    // Every down is a new play: the defense lines up again, starting
    // `gap` yards ahead. You can read it during the pause after a tackle.
    function lineUp(gap) {
      g.defs = g.defs.filter((d) => d.x < g.x || d.state === "down"); // keeps the tackler on screen
      g.nextSpawn = g.x + gap;
      while (g.nextSpawn < g.x + 48) spawnGroup(g.nextSpawn);
    }

    function update(dt, api) {
      const input = api.input;
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      if (g.phase === "title" || g.phase === "over") return;
      if (input.pressed("start")) { pause(); return; }

      if (g.phase === "tackled") {
        g.tackledT -= dt;
        if (g.tackledT <= 0) {
          if (g.down > 4) { gameOver("downs"); return; }
          if (g.time <= 0) { gameOver("time"); return; }
          g.phase = "run";
        }
        return;
      }
      if (g.phase === "td") {
        g.tackledT -= dt;
        if (g.tackledT <= 0) {
          g.phase = "run";
          g.driveStart = g.x;
          g.los = g.x;
          g.down = 1;
          g.toGo = seriesYards();
          g.defs = [];
          g.nextSpawn = g.x + 20;
        }
        return;
      }

      // The game clock runs while you run.
      g.time -= dt;
      if (g.time <= 0) { g.time = 0; gameOver("time"); return; }

      // lanes
      if (input.pressed("up") && g.lane > 0) { g.lane--; Sfx.play("juke"); }
      if (input.pressed("down") && g.lane < 2) { g.lane++; Sfx.play("juke"); }
      g.laneY += (LANE_Y[g.lane] - g.laneY) * Math.min(1, dt * 16);

      // hurdle with gravity
      if (input.pressed("a") && g.z <= 0.001) { g.vz = JUMP_V; Sfx.play("juke"); }
      if (g.z > 0 || g.vz > 0) {
        g.vz -= GRAVITY * dt;
        g.z += g.vz * dt;
        if (g.z <= 0) { g.z = 0; g.vz = 0; }
      }
      // spin
      if (g.spinCd > 0) g.spinCd -= dt;
      if (g.spinT > 0) g.spinT -= dt;
      if (input.pressed("b") && g.spinCd <= 0) { g.spinT = 0.45; g.spinCd = 1.8; Sfx.play("juke"); }
      // turbo
      const turbo = input.down("turbo") && g.stamina > 0.05;
      g.stamina = turbo ? Math.max(0, g.stamina - dt * 0.5) : Math.min(1, g.stamina + dt * 0.2);
      const speed = (9 + g.speedBonus) * (turbo ? 1.3 : 1);
      g.x += speed * dt;
      g.total += speed * dt;
      g.animT += dt * speed * 0.9;

      while (g.nextSpawn < g.x + 48) spawnGroup(g.nextSpawn);

      // Crossing the yellow line moves the chains right away.
      if (g.x - g.los >= g.toGo && yardLine() < 100) {
        g.down = 1;
        g.los = g.x;
        g.toGo = Math.min(seriesYards(), Math.ceil(100 - yardLine()));
        g.banner = { text: "FIRST DOWN!", t: 0.8, color: "#ffd166" };
        Sfx.play("firstdown");
      }

      // defenders
      for (const d of g.defs) {
        const gap = d.x - g.x;
        d.animT += dt * 6;
        if (d.state === "down") continue;
        if (d.type === "run") d.x += d.vx * dt;
        if (d.type === "switch" && !d.switched && gap < 9 && gap > 2) { d.lane = g.lane; d.switched = true; }
        if (d.type === "dive" && d.state === "up" && gap < 5.5 && gap > 0) { d.state = "diving"; d.diveT = 0.4; }
        if (d.state === "diving") {
          d.x -= 10 * dt;
          d.diveT -= dt;
          if (d.diveT <= 0) d.state = "down";
        }
        d.laneY += (LANE_Y[d.lane] - d.laneY) * Math.min(1, dt * 10);
        // contact?
        const sameLane = Math.abs(d.laneY - g.laneY) < 9;
        if (sameLane && Math.abs(d.x - g.x) < 0.75) {
          const low = d.state === "diving";
          if (low && g.z > 0.45) continue;          // hurdled the diver (only divers can be hurdled)
          if (!low && g.spinT > 0) { d.state = "down"; Sfx.play("juke"); g.banner = { text: "SPIN MOVE!", t: 0.7, color: "#69BE28" }; continue; }
          tackled(d, api);
          return;
        }
      }
      g.defs = g.defs.filter((d) => d.x > g.x - 14);

      // touchdown
      if (yardLine() >= 100) {
        // Each touchdown adds less time (15, 12, 9, 6, then 3 seconds),
        // so even a perfect run ends sometime. Arcade games call this an "extend".
        const bonus = Math.max(3, 15 - 3 * g.tds);
        g.tds++;
        g.speedBonus = Math.min(3.5, g.speedBonus + 0.7);
        g.time += bonus;
        g.phase = "td";
        g.tackledT = 1.8;
        g.banner = { text: "TOUCHDOWN!", sub: `+${bonus} SEC · FIRST DOWNS NOW NEED ${seriesYards()} YARDS`, t: 2.2, color: "#69BE28" };
        g.total += 50;
        Sfx.play("td");
        api.burst(PLAYER_SX, 100, { count: 40, speed: 80 });
        Bus.emit("game:event", { type: "juke-td" });
      }
    }

    function tackled(d, api) {
      d.state = "down";
      Sfx.play("tackle");
      api.shake(3, 0.25);
      api.rumble(0.8, 0.5, 200);
      const gained = g.x - g.los;
      g.down++;
      g.toGo = Math.max(1, Math.round(g.toGo - gained));
      // Time between plays comes off the clock, like in a real game.
      g.time = Math.max(0, g.time - 3);
      const text = g.down > 4 ? "TURNOVER ON DOWNS" : `${U.ordinal(g.down).toUpperCase()} & ${g.toGo} · -3 SEC`;
      g.los = g.x;
      lineUp(8);
      g.phase = "tackled";
      g.tackledT = 1.3;
      g.banner = { text: "TACKLED!", sub: text, t: 1.3, color: "#ffffff" };
    }

    function gameOver(reason = "downs") {
      g.phase = "over";
      const yards = Math.floor(g.total);
      if (yards >= 1000) Progress.award("ankle-breaker");
      Progress.gameResult("jukerun", { score: yards, records: { tds: g.tds } });
      const rec = Store.get().games.jukerun || {};
      Sfx.play("whistle");
      eng.showOverlay({
        title: reason === "time" ? "Time's up!" : "Turnover on downs",
        body: MD.el(`You ran **${yards} yards** and scored **${g.tds}** ${g.tds === 1 ? "touchdown" : "touchdowns"}.\n\nYour best: **${rec.best || yards} yards**.`),
        buttons: [
          { label: "Run it back", primary: true, onClick: start },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    /* ---------------- drawing ---------------- */
    function render(ctx, api) {
      const camX = (g.x || 0) - PLAYER_SX / PPY;
      // sky and crowd (slow parallax)
      ctx.fillStyle = "#081426";
      ctx.fillRect(0, 0, 384, 70);
      const off = Math.floor(camX * PPY * 0.3);
      for (let y = 24; y < 70; y += 3) {
        for (let x = 0; x < 388; x += 4) {
          const wx = x + off;
          const v = ((wx >> 2) * 13 + y * 7) % 11;
          ctx.fillStyle = v < 3 ? "#2a3b57" : v < 5 ? "#3d4f70" : v < 6 ? me.secondary : "#1d2b42";
          ctx.fillRect(x - (off % 4), y, 2, 2);
        }
      }
      ctx.fillStyle = "#0b1d33";
      ctx.fillRect(0, 70, 384, 6);
      // field
      ctx.fillStyle = "#2f7a3b";
      ctx.fillRect(0, 76, 384, 140);
      // yard lines and numbers (based on field position)
      const ylStart = 25 - (g.driveStart || 0);
      const firstYard = Math.floor(camX / 5) * 5;
      for (let wx = firstYard; wx < camX + 384 / PPY + 5; wx += 5) {
        const fieldYard = Math.round(wx + ylStart);
        const px = Math.round((wx - camX) * PPY);
        if (fieldYard >= 100) {
          ctx.fillStyle = opp.primary;
          ctx.fillRect(px, 76, 5 * PPY + 1, 140);
          continue;
        }
        ctx.fillStyle = Math.floor(wx / 5) % 2 ? "#2a6f35" : "#2f7a3b";
        ctx.fillRect(px, 76, 5 * PPY, 140);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fillRect(px, 76, 1, 140);
        if (fieldYard % 10 === 0 && fieldYard > 0 && fieldYard < 100) {
          const n = fieldYard <= 50 ? fieldYard : 100 - fieldYard;
          PixelFont.draw(ctx, String(n), px + 1, 96, { color: "rgba(255,255,255,0.8)", align: "center" });
        }
      }
      // line to gain
      if (g.phase && g.phase !== "title" && yardLine() + (g.toGo - (g.x - g.los)) < 100) {
        const lineX = Math.round((g.los + g.toGo - camX) * PPY);
        ctx.fillStyle = "#ffd400";
        ctx.fillRect(lineX, 112, 2, 92);
      }
      // lanes guide
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (const ly of LANE_Y) ctx.fillRect(0, ly, 384, 1);

      // defenders and player, sorted by lane
      const drawList = [];
      for (const d of g.defs || []) drawList.push({ y: d.laneY, draw: () => drawDef(ctx, d, camX) });
      if (g.phase && g.phase !== "title") drawList.push({ y: g.laneY, draw: () => drawPlayer(ctx) });
      drawList.sort((a, b) => a.y - b.y).forEach((o) => o.draw());
      api.drawParticles(ctx);

      // HUD
      Engine.panel(ctx, 0, 0, 384, 18, "rgba(4,10,20,0.9)", null);
      if (g.phase && g.phase !== "title") {
        PixelFont.draw(ctx, `${Math.floor(g.total)} YDS`, 6, 6, { color: "#ffffff" });
        PixelFont.draw(ctx, `TIME ${Math.ceil(g.time)}`, 64, 6, { color: g.time <= 10 ? "#ffd166" : "#ffffff" });
        PixelFont.draw(ctx, `TD ${g.tds}`, 120, 6, { color: "#69BE28" });
        const toGoTxt = yardLine() + g.toGo - (g.x - g.los) >= 100 ? "GOAL" : String(Math.max(1, Math.ceil(g.toGo - (g.x - g.los))));
        PixelFont.draw(ctx, `${U.ordinal(Math.min(4, g.down)).toUpperCase()} & ${toGoTxt}`, 192, 6, { color: "#ffd166", align: "center" });
        const yl = Math.round(yardLine());
        const label = yl < 50 ? `OWN ${yl}` : yl === 50 ? "50" : `OPP ${100 - yl}`;
        PixelFont.draw(ctx, label, 300, 6, { color: "#cfd8e3", align: "right" });
        ctx.fillStyle = "#22344f";
        ctx.fillRect(330, 6, 46, 6);
        ctx.fillStyle = g.stamina > 0.3 ? "#69BE28" : "#f2b84b";
        ctx.fillRect(330, 6, Math.round(46 * g.stamina), 6);
      } else {
        PixelFont.draw(ctx, "JUKE RUN", 192, 6, { color: "#69BE28", align: "center" });
      }
      if (g.banner) {
        Engine.panel(ctx, 0, 30, 384, g.banner.sub ? 34 : 24, "rgba(2,8,18,0.82)", null);
        PixelFont.draw(ctx, g.banner.text, 192, 34, { align: "center", color: g.banner.color, scale: 2, shadow: "#000" });
        if (g.banner.sub) PixelFont.draw(ctx, g.banner.sub, 192, 52, { align: "center", color: "#cfd8e3" });
      }
    }

    function drawPlayer(ctx) {
      const look = Teams.homeLook(me);
      const y = g.laneY - g.z * PPY;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(PLAYER_SX - 4, Math.round(g.laneY) - 1, 8, 2);
      const spinning = g.spinT > 0;
      Sprites.player(ctx, PLAYER_SX, y, Object.assign({}, look, {
        facing: spinning ? (Math.floor(g.spinT * 20) % 2 ? 1 : -1) : 1,
        frame: Math.floor(g.animT) % 2, moving: g.phase === "run", state: g.phase === "tackled" ? "down" : "stand", hasBall: true,
      }));
    }

    function drawDef(ctx, d, camX) {
      const px = (d.x - camX) * PPY;
      if (px < -16 || px > 400) return;
      const look = Teams.awayLook(opp);
      Sprites.player(ctx, px, d.laneY, Object.assign({}, look, {
        facing: -1, frame: Math.floor(d.animT) % 2, moving: d.type === "run" && d.state === "up",
        state: d.state === "down" ? "down" : d.state === "diving" ? "dive" : "stand",
      }));
      if (d.type === "dive" && d.state === "up" && Math.floor(d.animT * 2) % 2 === 0) {
        PixelFont.draw(ctx, "!", px, d.laneY - 26, { color: "#ffd166", align: "center" });
      }
    }

    title();
    if (below) {
      U.clear(below);
      below.append(U.h("span", null, "Lanes: ", UI.prompt("up"), UI.prompt("down")), U.h("span", null, "Hurdle: ", UI.prompt("a")), U.h("span", null, "Spin: ", UI.prompt("b")), U.h("span", null, "Turbo: ", UI.prompt("turbo")));
    }
    return { destroy: () => eng.destroy() };
  }

  function thumb(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#081426";
    ctx.fillRect(0, 0, 384, 76);
    ctx.fillStyle = "#2f7a3b";
    ctx.fillRect(0, 76, 384, 140);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let x = 20; x < 384; x += 40) ctx.fillRect(x, 76, 1, 140);
    const me = Teams.homeLook(Teams.mine());
    const them = Teams.awayLook(Teams.OPPONENTS[2]);
    Sprites.player(ctx, 88, 150, Object.assign({ facing: 1, frame: 1, moving: true, state: "stand", hasBall: true }, me));
    Sprites.player(ctx, 200, 162, Object.assign({ facing: -1, frame: 0, state: "dive" }, them));
    Sprites.player(ctx, 280, 132, Object.assign({ facing: -1, frame: 0, state: "stand" }, them));
    PixelFont.draw(ctx, "JUKE RUN", 192, 30, { align: "center", color: "#69BE28", scale: 2, shadow: "#000" });
  }

  return { mount, thumb };
})();
