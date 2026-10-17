/* =========================================================
   led77.js: LED FOOTBALL '77.
   A tribute to the 1977 handheld electronic football games:
   red LED dots on a 9 x 3 grid. You are the bright, blinking
   dot. Move forward (right), dodge the defenders, and use the
   KICK button on 4th down.

   Coding note: the board is a 2D array (an array of rows).
   board[row][col] tells you what is in each spot. You'll
   learn 2D arrays in Chapter 5.
   ========================================================= */
const Led77Game = (() => {
  const COLS = 9;
  const ROWS = 3;
  const RED_OFF = "#2a0606";
  const RED_DIM = "#a3150f";
  const RED_ON = "#ff3b2f";

  function mount(host, { below, onExit } = {}) {
    const g = { phase: "title", level: 1, pressed: {} };
    const eng = Engine.create(host, { update, render, onAutoPause: () => pause() });
    host.__game = g; // game state, for automated tests

    function title() {
      g.phase = "title";
      eng.showOverlay({
        title: "LED Football '77",
        body: U.h("div", null,
          MD.el("A tribute to the first handheld electronic football games. You're the **bright blinking** dot. Run right, dodge the defenders, and score before time runs out. **4 downs** to go **10 yards**. On 4th down, press **KICK** to punt or try a field goal."),
          Engine.controlsTable([
            ["Move one space", ["up", "down", "left", "right"]],
            ["Kick (4th down)", "b"],
            ["Status (score and time)", "y"],
            ["Pause", "start"],
          ])),
        buttons: [
          { label: "PRO 1 (slower)", primary: true, onClick: () => start(1) },
          { label: "PRO 2 (faster)", onClick: () => start(2) },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    function pause() {
      if (eng.overlayOpen || g.phase === "title" || g.phase === "over") return;
      eng.pause();
      eng.showOverlay({
        title: "Paused",
        body: `HOME **${g.home}** - VIS **${g.vis}** · Q${g.qtr}`,
        buttons: [
          { label: "Resume", primary: true, back: true, onClick: () => { eng.hideOverlay(); eng.resume(); } },
          { label: "Restart", onClick: () => { eng.resume(); start(g.level); } },
          { label: "Quit to Arcade", onClick: () => onExit && onExit() },
        ],
      });
    }

    function start(level) {
      Object.assign(g, { level, qtr: 1, clock: 75, home: 0, vis: 0, msg: null, msgT: 0, blink: 0 });
      eng.hideOverlay();
      eng.resume();
      newDrive(20);
    }

    function newDrive(fp) {
      g.fp = fp;
      g.down = 1;
      g.toGo = 10;
      newPlay();
    }

    // Build the board: a 2D array of "" (empty) or "D" (defender).
    function freshBoard() {
      const board = [];
      for (let r = 0; r < ROWS; r++) board.push(new Array(COLS).fill(""));
      const spots = [[0, 3], [2, 3], [1, 5], [0, 7], [2, 8]];
      for (const [r, c] of spots) {
        const jitter = Math.random() < 0.5 ? 0 : 1;
        board[r][Math.min(COLS - 1, c + jitter)] = "D";
      }
      return board;
    }

    function newPlay() {
      g.board = freshBoard();
      g.row = 1;
      g.col = 0;
      g.los = g.fp;
      g.phase = "ready";
      g.tickT = 0;
    }

    function say(text, t = 1.6) { g.msg = text; g.msgT = t; }

    function update(dt, api) {
      const input = api.input;
      g.blink += dt;
      if (g.msgT > 0) g.msgT -= dt;
      for (const k of ["up", "down", "left", "right", "b", "y"]) g.pressed[k] = input.down(k);
      if (g.phase === "title" || g.phase === "over") return;
      if (input.pressed("start")) { pause(); return; }
      if (input.pressed("y")) say(`HOME ${g.home} VIS ${g.vis}  Q${g.qtr} ${U.formatClock(g.clock)}`, 2);

      if (g.phase === "ready") {
        if (g.down === 4 && input.pressed("b")) { kick(); return; }
        const dir = ["up", "down", "left", "right"].find((d) => input.pressed(d));
        if (dir) { g.phase = "live"; Sfx.play("beep"); move(dir, api); }
        return;
      }
      if (g.phase === "live") {
        g.clock = Math.max(0, g.clock - dt);
        const dir = ["up", "down", "left", "right"].find((d) => input.pressed(d));
        if (dir) move(dir, api);
        if (g.phase !== "live") return;
        g.tickT += dt;
        const interval = g.level === 1 ? 0.62 : 0.42;
        if (g.tickT >= interval) { g.tickT = 0; defendersMove(api); }
        return;
      }
      if (g.phase === "pauseMsg") {
        g.waitT -= dt;
        if (g.waitT <= 0 && g.after) { const f = g.after; g.after = null; f(); }
      }
    }

    function move(dir, api) {
      let { row, col } = g;
      if (dir === "up") row = Math.max(0, row - 1);
      if (dir === "down") row = Math.min(ROWS - 1, row + 1);
      if (dir === "left" && col > 0) { col--; g.fp--; }
      if (dir === "right") {
        col++;
        g.fp++;
        if (col >= COLS) {
          // The field "scrolls": new screen of defenders.
          g.board = freshBoard();
          g.board[row][0] = "";
          col = 0;
        }
      }
      if (row === g.row && col === g.col && dir !== "right") return;
      g.row = row;
      g.col = col;
      Sfx.play("blip");
      if (g.fp >= 100) { touchdown(api); return; }
      if (g.board[row][col] === "D") tackle(api);
    }

    function defendersMove(api) {
      const list = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (g.board[r][c] === "D") list.push({ r, c });
      const movers = U.shuffle(list).slice(0, g.level === 1 ? 2 : 3);
      for (const d of movers) {
        let nr = d.r;
        let nc = d.c;
        if (d.c > g.col) nc = d.c - 1;
        else if (d.c < g.col) nc = d.c + 1;
        else nr = d.r + Math.sign(g.row - d.r);
        if (nr === d.r && nc === d.c) continue;
        if (g.board[nr][nc] === "D") continue;
        g.board[d.r][d.c] = "";
        g.board[nr][nc] = "D";
        if (nr === g.row && nc === g.col) { tackle(api); return; }
      }
    }

    function tackle(api) {
      Sfx.play("buzz");
      api.rumble(0.6, 0.4, 160);
      const gained = g.fp - g.los;
      if (g.fp <= 0) { g.vis += 2; say("SAFETY"); endPossession(); return; }
      if (gained >= g.toGo) {
        g.down = 1;
        g.toGo = Math.min(10, 100 - g.fp);
        say("FIRST DOWN");
      } else {
        g.down++;
        g.toGo -= gained;
        say(g.down > 4 ? "TURNOVER" : `DOWN ${g.down}  TO GO ${g.toGo}`);
      }
      g.phase = "pauseMsg";
      g.waitT = 1.3;
      g.after = () => {
        if (checkClock()) return;
        if (g.down > 4) { endPossession(); return; }
        newPlay();
      };
    }

    function touchdown(api) {
      Sfx.play("charge");
      setTimeout(() => Sfx.play("td"), 260);
      api.burst(192, 80, { count: 24, colors: [RED_ON, "#ffb3ad"], speed: 60 });
      const kickGood = Math.random() < 0.92;
      g.home += 6 + (kickGood ? 1 : 0);
      Progress.award("retro-champ");
      Bus.emit("game:event", { type: "led-td" });
      say(kickGood ? "TOUCHDOWN  +7" : "TOUCHDOWN  +6", 2);
      g.phase = "pauseMsg";
      g.waitT = 2;
      g.after = () => endPossession();
    }

    function kick() {
      const dist = 100 - g.fp + 17;
      if (g.fp >= 55) {
        const chance = U.clamp(1 - (dist - 20) / 45, 0.15, 0.95);
        const good = Math.random() < chance;
        Sfx.play(good ? "good" : "miss");
        if (good) g.home += 3;
        say(good ? `FIELD GOAL  ${dist} YD` : "NO GOOD", 1.8);
      } else {
        Sfx.play("beep");
        say("PUNT", 1.4);
      }
      g.phase = "pauseMsg";
      g.waitT = 1.6;
      g.after = () => endPossession();
    }

    // The visitors get the ball. Their drive is simulated.
    function endPossession() {
      if (checkClock()) return;
      const r = Math.random();
      const strong = g.level === 2 ? 0.08 : 0;
      let pts = 0;
      if (r < 0.28 + strong) pts = 7;
      else if (r < 0.46 + strong) pts = 3;
      g.vis += pts;
      g.clock = Math.max(0, g.clock - (20 + Math.random() * 20));
      g.phase = "pauseMsg";
      g.waitT = 2;
      say(pts ? `VIS SCORES ${pts}` : "VIS STOPPED", 2);
      g.after = () => { if (!checkClock()) newDrive(20); };
    }

    function checkClock() {
      if (g.clock > 0) return false;
      if (g.qtr < 2) {
        g.qtr++;
        g.clock = 75;
        say("END OF HALF", 1.6);
        g.phase = "pauseMsg";
        g.waitT = 1.6;
        g.after = () => newDrive(20);
        return true;
      }
      gameOver();
      return true;
    }

    function gameOver() {
      g.phase = "over";
      const won = g.home > g.vis;
      Progress.gameResult("led77", { score: g.home });
      eng.showOverlay({
        title: won ? "You win!" : g.home === g.vis ? "Tie game" : "Final",
        body: MD.el(`HOME **${g.home}** - VIS **${g.vis}**.\n\nFun fact: these games were built from simple rules and a tiny grid. That's the same idea as a 2D array.`),
        buttons: [
          { label: "Play again", primary: true, onClick: () => start(g.level) },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    /* ---------------- drawing the handheld ---------------- */
    function render(ctx) {
      ctx.fillStyle = "#0d0f12";
      ctx.fillRect(0, 0, 384, 216);
      // body
      roundRect(ctx, 26, 4, 332, 208, 18, "#1e2024");
      roundRect(ctx, 30, 8, 324, 200, 15, "#26292e");
      PixelFont.draw(ctx, "ELECTRONIC FOOTBALL", 192, 14, { align: "center", color: "#c9ced6" });
      PixelFont.draw(ctx, "CODEHAWKS '77", 192, 24, { align: "center", color: "#7c838e" });
      // display window
      roundRect(ctx, 52, 34, 280, 104, 8, "#050101");
      ctx.fillStyle = "rgba(255, 40, 30, 0.04)";
      ctx.fillRect(56, 38, 272, 96);

      const live = g.phase !== "title";
      // top status line
      const top = live ? `DOWN ${Math.min(4, g.down)}  TO GO ${g.toGo >= 100 - g.fp ? "G" : g.toGo}  FP ${fpLabel()}` : "PRESS START";
      glowText(ctx, top, 192, 42);
      // the grid
      const x0 = 66;
      const cw = 28.5;
      const rowsY = [64, 86, 108];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = Math.round(x0 + c * cw);
          const y = rowsY[r];
          let color = RED_OFF;
          let glow = false;
          if (live && g.board) {
            if (g.board[r][c] === "D") { color = RED_DIM; glow = true; }
            if (r === g.row && c === g.col) {
              const on = g.phase !== "live" || Math.floor(g.blink * 8) % 2 === 0;
              color = on ? RED_ON : RED_DIM;
              glow = on;
            }
          }
          if (glow) {
            ctx.fillStyle = "rgba(255, 50, 40, 0.18)";
            ctx.fillRect(x - 3, y - 3, 22, 11);
          }
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 16, 5);
        }
      }
      // bottom status line
      const bottom = g.msgT > 0 && g.msg ? g.msg : live ? `HOME ${g.home}  VIS ${g.vis}  Q${g.qtr} ${U.formatClock(g.clock)}` : "";
      glowText(ctx, bottom, 192, 124);

      // buttons (they light up when pressed)
      const p = g.pressed;
      const btn = (x, y, w, h, on, label) => {
        roundRect(ctx, x, y, w, h, 4, on ? "#5a5f68" : "#3a3e45");
        if (label) PixelFont.draw(ctx, label, x + w / 2, y + h + 4, { align: "center", color: "#9aa1ab" });
      };
      btn(78, 160, 16, 16, p.left);
      btn(110, 160, 16, 16, p.right);
      btn(94, 144, 16, 16, p.up);
      btn(94, 176, 16, 16, p.down);
      PixelFont.draw(ctx, "RUN", 102, 198, { align: "center", color: "#9aa1ab" });
      roundRect(ctx, 236, 156, 26, 26, 13, p.b ? "#c4392f" : "#8a231c");
      PixelFont.draw(ctx, "KICK", 249, 188, { align: "center", color: "#9aa1ab" });
      roundRect(ctx, 284, 160, 22, 18, 5, p.y ? "#5a5f68" : "#3a3e45");
      PixelFont.draw(ctx, "STATUS", 295, 186, { align: "center", color: "#9aa1ab" });
      if (live && g.down === 4 && g.phase === "ready") {
        const flash = Math.floor(g.blink * 3) % 2 === 0;
        if (flash) glowText(ctx, "4TH DOWN: KICK?", 192, 146);
      }
    }

    function fpLabel() {
      const fp = Math.round(g.fp);
      return fp < 50 ? `${fp}` : fp === 50 ? "50" : `${100 - fp}`;
    }

    function glowText(ctx, text, x, y) {
      if (!text) return;
      PixelFont.draw(ctx, text, x + 1, y + 1, { align: "center", color: "rgba(255, 60, 40, 0.25)" });
      PixelFont.draw(ctx, text, x, y, { align: "center", color: RED_ON });
    }

    function roundRect(ctx, x, y, w, h, r, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.fill();
    }

    title();
    if (below) {
      U.clear(below);
      below.append(U.h("span", null, "Move: ", UI.prompt("up"), UI.prompt("down"), UI.prompt("left"), UI.prompt("right")), U.h("span", null, "Kick: ", UI.prompt("b")), U.h("span", null, "Status: ", UI.prompt("y")));
    }
    return { destroy: () => eng.destroy() };
  }

  function thumb(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#26292e";
    ctx.fillRect(0, 0, 384, 216);
    ctx.fillStyle = "#050101";
    ctx.fillRect(52, 40, 280, 110);
    const defs = [[0, 3], [2, 4], [1, 5], [0, 7], [2, 8]];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
      const isDef = defs.some(([dr, dc]) => dr === r && dc === c);
      const isMe = r === 1 && c === 1;
      ctx.fillStyle = isMe ? RED_ON : isDef ? RED_DIM : RED_OFF;
      ctx.fillRect(66 + c * 28.5, 70 + r * 24, 16, 5);
    }
    PixelFont.draw(ctx, "LED FOOTBALL '77", 192, 180, { align: "center", color: "#ff3b2f" });
  }

  return { mount, thumb };
})();
