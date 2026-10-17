/* =========================================================
   drive.js: GRIDIRON DRIVE, the main game.

   Inspired by Tecmo Bowl (4 plays, mash to break tackles),
   NFL Blitz (7-on-7, turbo), 10-Yard Fight (difficulty
   ladder, quick drives) and Retro Bowl (the other team's
   drives are simulated, so you always have the ball).

   Units: positions are in YARDS. x runs from your goal line
   (0) to theirs (100). End zones go from -10 to 0 and 100
   to 110. y runs across the field, 0 to 53.33.
   Every rule and physics step calls S.someFunction(...).
   S comes from Slots: your code if you wrote it, otherwise
   the coach's code.
   ========================================================= */
const DriveGame = (() => {
  const PPY = 8;                       // pixels per yard on screen
  const FIELD_W = 160 / 3;             // 53.33 yards wide
  const HASH_T = 23.58;                // hash marks (NFL: 70 ft 9 in from the sideline)
  const HASH_B = FIELD_W - 23.58;
  const HUD_H = 20;
  const BOT_H = 12;
  const VIEW_W = 384 / PPY;
  const VIEW_H = (216 - HUD_H - BOT_H) / PPY;

  const LEVELS = {
    highschool: { label: "High School", defSpeed: 0.8, reaction: 0.5, shed: [2.6, 4.0], cover: 0.8, intChance: 0.12, tacklePenalty: 0, cpu: [0.14, 0.14, 0.55, 0.17] },
    college: { label: "College", defSpeed: 0.88, reaction: 0.36, shed: [2.1, 3.4], cover: 0.88, intChance: 0.2, tacklePenalty: 0.5, cpu: [0.22, 0.2, 0.45, 0.13] },
    pro: { label: "Pro", defSpeed: 0.95, reaction: 0.26, shed: [1.7, 2.9], cover: 0.95, intChance: 0.26, tacklePenalty: 1, cpu: [0.3, 0.22, 0.38, 0.1] },
    playoffs: { label: "Playoffs", defSpeed: 1.0, reaction: 0.18, shed: [1.4, 2.5], cover: 1.0, intChance: 0.31, tacklePenalty: 1.5, cpu: [0.35, 0.23, 0.33, 0.09] },
    championship: { label: "Championship", defSpeed: 1.05, reaction: 0.12, shed: [1.15, 2.1], cover: 1.05, intChance: 0.36, tacklePenalty: 2, cpu: [0.4, 0.23, 0.29, 0.08] },
  };

  const PLAYS = {
    dive: { key: "dive", name: "HB DIVE", kind: "run", button: "a", desc: "RUN · MIDDLE" },
    sweep: { key: "sweep", name: "TOSS SWEEP", kind: "run", button: "b", desc: "RUN · OUTSIDE" },
    slants: { key: "slants", name: "SLANTS", kind: "pass", button: "x", desc: "PASS · SHORT" },
    deep: { key: "deep", name: "DEEP SHOT", kind: "pass", button: "y", desc: "PASS · LONG" },
  };
  const CARD_ORDER = ["deep", "slants", "sweep", "dive"]; // y(top), x(left), b(right), a(bottom)

  const SPEED = { QB: 7.0, RB: 8.3, WR: 8.4, OL: 5.4, DL: 6.3, LB: 7.5, CB: 8.1, S: 7.9 };

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  /* =====================================================
     mount: start the game inside the page
     ===================================================== */
  function mount(host, { below, onExit } = {}) {
    const me = Teams.mine();
    const opp = Teams.opponent(Date.now() / 86400000);
    let S = Slots.resolve({ useMine: true }).fns;
    let buildInfo = { mine: [], errors: [] };
    const shownErrors = new Set();

    const g = {
      phase: "title",
      opts: { useMine: true, mode: "quick", level: Settings.get("gameDifficulty") || "college", qLen: 120 },
      level: LEVELS.college,
    };

    const eng = Engine.create(host, { update, render, onAutoPause: () => pauseMenu() });
    host.__game = g; // game state, for automated tests

    function loadSlots() {
      const r = Slots.resolve({
        useMine: g.opts.useMine,
        onError: ({ id, message }) => {
          if (shownErrors.has(id)) return;
          shownErrors.add(id);
          UI.toast(message, { icon: "info", kind: "warn", ms: 8000 });
          banner("COACH IS COVERING", `your ${id}() had a problem`, "#f2b84b", 1.6);
        },
      });
      S = r.fns;
      buildInfo = r;
      r.errors.forEach((e) => { if (!shownErrors.has(e.id)) { shownErrors.add(e.id); UI.toast(`${e.id}(): ${e.message} The coach's version is being used.`, { icon: "info", kind: "warn", ms: 7000 }); } });
      paintBelow();
    }

    function paintBelow() {
      if (!below) return;
      U.clear(below);
      const count = g.opts.useMine ? buildInfo.mine.length : 0;
      below.append(
        U.h("span", { class: "pill " + (count ? "purple" : "") }, Icons.el("code", { size: 14 }), g.opts.useMine ? `Your Build: ${count} of ${Slots.total()} systems use your code` : "Coach's Build: all coach code"),
        U.h("span", null, "Move: ", UI.prompt("up"), UI.prompt("down"), UI.prompt("left"), UI.prompt("right")),
        U.h("span", null, "Hike / juke / mash: ", UI.prompt("a")),
        U.h("span", null, "Turbo: ", UI.prompt("turbo")),
        U.h("span", null, "Pause: ", UI.prompt("start")),
        U.h("a", { href: "#/play", class: "small" }, "Manage your systems"));
    }

    /* ---------------- menus (HTML over the canvas) ---------------- */
    function titleMenu() {
      g.phase = "title";
      const modeHelp = U.h("p", { class: "small mb-0 muted" });
      const setModeHelp = () => {
        modeHelp.textContent = {
          quick: "Score a touchdown before time runs out.",
          twomin: "Down by 4 with 2:00 left. Win it!",
          full: "4 short quarters against a full opponent.",
        }[g.opts.mode];
      };
      setModeHelp();
      const row = (label, control) => U.h("div", { class: "menu-row" }, U.h("span", { class: "menu-label" }, label), control);
      const body = U.h("div", { class: "stack" },
        U.h("button", { class: "btn btn-primary btn-big btn-block", type: "button", "data-pad-default": "", onclick: () => { Sfx.play("click"); startGame(); } }, Icons.el("football", { size: 20 }), "Kick off!"),
        row("Code", UI.segmented([{ value: true, label: "Your Build" }, { value: false, label: "Coach's Build" }], g.opts.useMine, (v) => { g.opts.useMine = v; }, "Which code runs the game")),
        row("Mode", UI.segmented([{ value: "quick", label: "Quick Drive" }, { value: "twomin", label: "2-Min Drill" }, { value: "full", label: "Full Game" }], g.opts.mode, (v) => { g.opts.mode = v; setModeHelp(); }, "Game mode")),
        modeHelp,
        row("Level", UI.segmented(Object.entries(LEVELS).map(([k, l]) => ({ value: k, label: l.label })), g.opts.level, (v) => { g.opts.level = v; Settings.set("gameDifficulty", v); }, "Difficulty")));
      eng.showOverlay({
        title: "Gridiron Drive",
        body,
        buttons: [
          { label: "How to play", icon: "help", onClick: () => howTo(titleMenu) },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    function howTo(back) {
      eng.showOverlay({
        title: "How to play",
        body: U.h("div", null,
          Engine.controlsTable([
            ["Pick a play", ["a", "b", "x", "y"]],
            ["Move", ["up", "down", "left", "right"]],
            ["Hike the ball", "a"],
            ["Throw to a receiver", U.h("span", null, "the button over him")],
            ["Throw it away", "b"],
            ["Turbo (hold)", "turbo"],
            ["Juke (while running)", "a"],
            ["Dive (while running)", "y"],
            ["Break a tackle", U.h("span", null, "mash ", UI.prompt("a"))],
            ["Pause", "start"],
          ]),
          MD.el("**Goal:** get 10 yards in 4 downs for a first down. Reach the end zone for a touchdown (6 points). On 4th down you can punt or kick a field goal.")),
        buttons: [{ label: "Got it", primary: true, back: true, onClick: back }],
      });
    }

    function pauseMenu() {
      if (eng.overlayOpen || g.phase === "title" || g.phase === "final") return;
      eng.pause();
      eng.showOverlay({
        title: "Paused",
        body: `**${me.abbr} ${g.home} - ${g.away} ${opp.abbr}** · ${g.opts.mode === "full" ? "Q" + g.quarter + " · " : ""}${S.formatClock(Math.max(0, Math.ceil(g.clock)))}`,
        buttons: [
          { label: "Resume", primary: true, back: true, onClick: () => { eng.hideOverlay(); eng.resume(); } },
          { label: "How to play", onClick: () => howTo(pauseMenu) },
          { label: "Restart", onClick: () => { eng.resume(); startGame(); } },
          { label: "Quit to Arcade", onClick: () => onExit && onExit() },
        ],
      });
    }

    function finalMenu(title, text) {
      g.phase = "final";
      const st = g.stats;
      const mineCount = g.opts.useMine ? buildInfo.mine.length : 0;
      const body = U.h("div", null,
        MD.el(text),
        U.h("table", { class: "controls-table" }, U.h("tbody", null,
          [["Passing", `${st.comp}/${st.att} for ${st.passYds} yds, ${st.passTD} TD, ${st.ints} INT`],
            ["Rushing", `${st.rushAtt} carries for ${st.rushYds} yds, ${st.rushTD} TD`],
            ["Longest play", `${st.longest} yds`],
            ["First downs", String(st.firstDowns)],
            ["Your code", `${mineCount} of ${Slots.total()} systems`]].map(([a, b]) => U.h("tr", null, U.h("td", null, a), U.h("td", null, b))))));
      Progress.gameResult("drive", { score: g.opts.mode === "full" ? g.home : st.longest, records: { longest: st.longest, tds: st.passTD + st.rushTD } });
      eng.showOverlay({
        title,
        body,
        buttons: [
          { label: "Play again", primary: true, onClick: startGame },
          { label: "Change mode", onClick: titleMenu },
          { label: "Back to Arcade", back: true, onClick: () => onExit && onExit() },
        ],
      });
    }

    /* ---------------- game setup ---------------- */
    function startGame() {
      shownErrors.clear();
      loadSlots();
      g.level = LEVELS[g.opts.level] || LEVELS.college;
      g.home = 0;
      g.away = 0;
      g.quarter = 1;
      g.qLen = g.opts.mode === "full" ? 150 : 90;
      g.clock = g.qLen;
      g.ot = 0;
      g.otTurn = null;
      g.warned = {};
      g.stats = { att: 0, comp: 0, passYds: 0, passTD: 0, ints: 0, rushAtt: 0, rushYds: 0, rushTD: 0, longest: 0, firstDowns: 0 };
      g.particlesAt = null;
      g.banner = null;
      g.cam = { x: 20, y: FIELD_W / 2 - VIEW_H / 2 };
      if (g.opts.mode === "twomin") {
        g.quarter = 4;
        g.clock = 120;
        g.home = 17;
        g.away = 21;
        g.warned[4] = true;
        startDrive(25, "TWO-MINUTE DRILL", "DOWN BY 4. GO WIN IT.");
      } else if (g.opts.mode === "quick") {
        g.quarter = 4;
        g.clock = 90;
        g.warned[4] = true;
        startDrive(25, "QUICK DRIVE", "SCORE A TOUCHDOWN!");
      } else {
        startDrive(35, "KICKOFF", "TOUCHBACK. BALL ON YOUR 35.");
      }
      eng.hideOverlay();
      eng.resume();
    }

    function startDrive(spot, title, sub) {
      g.los = spot;
      g.ballY = FIELD_W / 2;
      g.down = 1;
      g.toGo = Math.min(10, 100 - spot);
      g.conversion = false;
      if (title) banner(title, sub, "#69BE28", 1.8);
      toPlayCall();
    }

    function toPlayCall() {
      g.phase = "playcall";
      g.sel = "dive";
      g.fourth = g.down === 4 && !g.conversion;
      g.fgDist = S.fieldGoalDistance(Math.round(g.los));
      setFormation();
    }

    /* ---------------- players ---------------- */
    function mk(team, role, pos, x, y) {
      return {
        team, role, pos, x, y, sx: x, sy: y, vx: 0, vy: 0,
        speed: SPEED[role] * (team === "def" ? g.level.defSpeed : 1),
        facing: team === "off" ? 1 : -1, frame: 0, animT: 0,
        state: "stand", stun: 0, engaged: null, shed: 0, free: 0,
        route: null, routeIdx: 0, done: false,
        power: role === "RB" ? 6 : role === "WR" ? 4 : role === "QB" ? 3 : 2,
      };
    }

    function setFormation() {
      const bx = g.los;
      const by = U.clamp(g.ballY, HASH_T, HASH_B);
      g.ballY = by;
      const wrT = U.clamp(by - 11, 3, FIELD_W - 3);
      const wrB = U.clamp(by + 11, 3, FIELD_W - 3);
      const P = [];
      const off = (role, pos, x, y) => { const p = mk("off", role, pos, x, y); P.push(p); return p; };
      const def = (role, pos, x, y) => { const p = mk("def", role, pos, x, y); P.push(p); return p; };
      g.C = off("OL", "C", bx - 0.6, by);
      g.LG = off("OL", "LG", bx - 0.6, by - 1.6);
      g.RG = off("OL", "RG", bx - 0.6, by + 1.6);
      g.QB = off("QB", "QB", bx - 5, by);
      g.RB = off("RB", "RB", bx - 7, by + 0.4);
      // The player you designed in Chapter 4 plays running back.
      const custom = Store.get().profile.player;
      if (custom) {
        g.RB.speed = SPEED.RB + (custom.speed - 5) * 0.14;
        g.RB.power = custom.power;
        g.RB.hands = custom.hands;
        g.RB.name = custom.name;
      }
      g.WRT = off("WR", "WRT", bx - 0.8, wrT);
      g.WRB = off("WR", "WRB", bx - 0.8, wrB);
      g.DL1 = def("DL", "DL1", bx + 1, by - 2.1);
      g.DL2 = def("DL", "DL2", bx + 1, by + 2.1);
      g.LB1 = def("LB", "LB1", bx + 5, by - 3.5);
      g.LB2 = def("LB", "LB2", bx + 5, by + 3.5);
      g.CBT = def("CB", "CBT", bx + 6, wrT);
      g.CBB = def("CB", "CBB", bx + 6, wrB);
      g.SS = def("S", "S", bx + 14, by);
      g.players = P;
      g.ball = { state: "held", carrier: g.C, x: bx, y: by, z: 0.5, spin: 0 };
      g.controlled = null;
      g.scuffle = null;
      g.playT = 0;
      g.playState = "presnap";
    }

    /* ---------------- snapping the ball ---------------- */
    function snap(playKey) {
      const play = PLAYS[playKey];
      g.play = play;
      // The defense guesses (like Tecmo Bowl).
      const long = g.toGo >= 7 || (g.down >= 3 && g.toGo >= 5);
      const short = g.toGo <= 2;
      const r = Math.random();
      g.defCall = short ? (r < 0.55 ? "run" : r < 0.8 ? "blitz" : "pass")
        : long ? (r < 0.15 ? "run" : r < 0.45 ? "blitz" : "pass")
          : (r < 0.35 ? "run" : r < 0.6 ? "blitz" : "pass");
      g.blitzer = g.defCall === "blitz" ? (Math.random() < 0.5 ? g.LB1 : g.LB2) : null;

      const next = S.nextPlayState("presnap", "snap");
      if (next !== "live") softWarn(`Your nextPlayState("presnap", "snap") returned "${next}". It should be "live". The ref started the play anyway.`);
      g.playState = "live";
      g.phase = "live";
      g.playT = 0;
      Sfx.play("hike");
      g.ball = { state: "held", carrier: g.QB, x: g.QB.x, y: g.QB.y, z: 1.2, spin: 0 };
      g.passThrown = false;
      g.yardsBeforeCatch = 0;
      g.catchX = null;
      const by = g.ballY;
      const side = by < FIELD_W / 2 ? 1 : -1; // sweep toward the wide side

      // Assign routes (dx forward, dy across) relative to each start.
      const R = (p, pts) => { p.route = pts.map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy })); p.routeIdx = 0; };
      if (play.key === "slants") {
        R(g.WRT, [[4, 0], [12, 7], [30, 12]]);
        R(g.WRB, [[4, 0], [12, -7], [30, -12]]);
        R(g.RB, [[1, 4], [6, 8], [9, 9]]);
      } else if (play.key === "deep") {
        R(g.WRT, [[11, 0], [30, 9], [50, 14]]);
        R(g.WRB, [[38, 0], [60, 0]]);
        R(g.RB, [[3, -2], [5, -2]]);
      } else if (play.key === "dive") {
        R(g.RB, [[6, -0.4]]);
      } else if (play.key === "sweep") {
        g.sweepSide = side;
        R(g.RB, [[1.5, side * 6], [5, side * 9], [20, side * 10]]);
      }
      // Blocking assignments
      g.LG.assign = g.DL1;
      g.RG.assign = g.DL2;
      g.C.assign = g.blitzer || (Math.abs(g.LB1.y - by) < Math.abs(g.LB2.y - by) ? g.LB1 : g.LB2);
      g.WRT.assign = play.kind === "run" ? g.CBT : null;
      g.WRB.assign = play.kind === "run" ? g.CBB : null;
      g.CBT.man = g.WRT;
      g.CBB.man = g.WRB;

      if (play.kind === "pass") g.controlled = g.QB;
      else g.controlled = null; // the RB takes over after the handoff
    }

    /* ---------------- helpers ---------------- */
    function stepToward(p, tx, ty, speed, dt) {
      const r = S.chase === Slots.coach.chase || p.team === "off"
        ? Slots.coach.chase({ x: p.x, y: p.y, speed }, { x: tx, y: ty }, dt)
        : S.chase({ x: p.x, y: p.y, speed }, { x: tx, y: ty }, dt);
      p.x = r.x;
      p.y = r.y;
    }

    function dist(a, b) { return S.distance({ x: a.x, y: a.y }, { x: b.x, y: b.y }); }

    function banner(text, sub = "", color = "#ffffff", time = 1.4) {
      g.banner = { text, sub, color, t: time, max: time };
    }

    let warned = new Set();
    function softWarn(msg) {
      if (warned.has(msg)) return;
      warned.add(msg);
      UI.toast(msg, { icon: "info", kind: "warn", ms: 7000 });
    }

    function carrier() { return g.ball && g.ball.state === "held" ? g.ball.carrier : null; }

    function giveBall(p) {
      g.ball.state = "held";
      g.ball.carrier = p;
      g.controlled = p;
    }

    /* =====================================================
       update: runs 60 times per second
       ===================================================== */
    function update(dt, api) {
      const input = api.input;
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      if (input.pressed("start") && !["title", "final"].includes(g.phase)) { pauseMenu(); return; }

      switch (g.phase) {
        case "playcall": updatePlayCall(input); break;
        case "presnap": if (input.pressed("a")) snap(g.chosen); animateIdle(dt); break;
        case "live": updateLive(dt, input, api); break;
        case "dead": g.deadT -= dt; animateIdle(dt); if (g.deadT <= 0) afterPlay(); break;
        case "pat": updatePat(input); break;
        case "kick": updateKick(dt, input); break;
        case "kickflight": updateKickFlight(dt); break;
        case "cpu": updateCpu(dt, input); break;
        case "pause-banner": g.waitT -= dt; if (g.waitT <= 0 && g.after) { const f = g.after; g.after = null; f(); } break;
        default: break;
      }
      updateCamera(dt);
    }

    function animateIdle(dt) {
      for (const p of g.players) {
        p.vx *= 0.8;
        p.vy *= 0.8;
      }
    }

    function updatePlayCall(input) {
      const order = CARD_ORDER;
      const dirMap = { up: "deep", left: "slants", right: "sweep", down: "dive" };
      for (const d of ["up", "left", "right", "down"]) if (input.pressed(d)) { g.sel = dirMap[d]; Sfx.play("blip"); }
      let chosen = null;
      if (input.pressed("a")) chosen = g.sel;
      if (input.pressed("b")) chosen = "sweep";
      if (input.pressed("x")) chosen = "slants";
      if (input.pressed("y")) chosen = "deep";
      if (g.fourth && !g.conversion) {
        if (input.pressed("lb")) { punt(); return; }
        if (input.pressed("rb") && g.fgDist <= 62) { startKick("fg"); return; }
      }
      if (chosen && order.includes(chosen)) {
        g.chosen = chosen;
        g.phase = "presnap";
        Sfx.play("click");
      }
    }

    function updateLive(dt, input, api) {
      g.playT += dt;
      // Game clock runs during the play.
      if (!g.ot) g.clock = Math.max(0, g.clock - dt);

      const c = carrier();
      const play = g.play;

      // Handoff / pitch on run plays
      if (play.kind === "run" && g.ball.state === "held" && g.ball.carrier === g.QB) {
        if (play.key === "dive" && (dist(g.QB, g.RB) < 1.2 || g.playT > 0.55)) giveBall(g.RB);
        if (play.key === "sweep" && g.playT > 0.18) {
          const t = 0.32;
          const lead = S.leadTarget({ x: g.RB.x, y: g.RB.y, vx: g.RB.vx || 2, vy: g.RB.vy || g.sweepSide * 6 }, t);
          g.ball = { state: "pitch", x: g.QB.x, y: g.QB.y, z: 1.3, vx: (lead.x - g.QB.x) / t, vy: (lead.y - g.QB.y) / t, vz: (Slots.GRAVITY * t) / 2, g: Slots.GRAVITY, t: 0, flight: t, target: g.RB, spin: 0 };
          Sfx.play("throw");
        }
      }

      // The player you control
      const ctrl = g.controlled;
      for (const p of g.players) { p.px = p.x; p.py = p.y; }
      if (ctrl && (ctrl.state === "stand" || ctrl.state === "dive")) controlPlayer(ctrl, dt, input, api);

      // Everyone else
      for (const p of g.players) {
        if (p === ctrl) continue;
        if (p.state !== "stand") continue;
        if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) p.state = "stand"; continue; }
        if (p.team === "off") offenseAI(p, dt);
        else defenseAI(p, dt);
      }
      for (const p of g.players) {
        if (p.state === "down" && p.stun > 0) { p.stun -= dt; if (p.stun <= 0) p.state = "stand"; }
        if (p.free > 0) p.free -= dt;
        if (p.team === "def" && p.state === "stand") {
          p.y = S.clamp(p.y, 0.4, FIELD_W - 0.4);
          p.x = S.clamp(p.x, -9.5, 109.5);
        }
        p.vx = (p.x - p.px) / dt;
        p.vy = (p.y - p.py) / dt;
        if (Math.abs(p.vx) > 0.6) p.facing = p.vx > 0 ? 1 : -1;
        const moving = Math.hypot(p.vx, p.vy) > 0.4;
        p.moving = moving;
        if (moving) p.animT += dt * 7;
        p.frame = Math.floor(p.animT) % 2;
      }

      updateBallFlight(dt, api);
      updateBlocks(dt);
      checkTackles(dt, input, api);
      if (g.phase !== "live") return;

      const car = carrier();
      if (car) {
        g.ball.x = car.x;
        g.ball.y = car.y;
        if (S.isTouchdown(car.x)) { endPlay("touchdown", car.x); return; }
        if (car.y < 0 || car.y > FIELD_W) { endPlay("outOfBounds", car.x); return; }
        if (car.state === "dive" && (car.diveT -= dt) <= 0) {
          car.state = "down";
          endPlay("tackle", car.x, "dive");
          return;
        }
      }
    }

    function controlPlayer(p, dt, input, api) {
      // Raw direction from keys or stick
      let raw = {
        x: (input.down("right") ? 1 : 0) - (input.down("left") ? 1 : 0),
        y: (input.down("down") ? 1 : 0) - (input.down("up") ? 1 : 0),
      };
      const stick = Pads.stick("left");
      if (Math.hypot(stick.x, stick.y) > 0.05) raw = { x: stick.x, y: stick.y };
      if (raw.x * raw.x + raw.y * raw.y > 1.0001) raw = S.normalize(raw.x, raw.y);

      const isCarrier = carrier() === p;
      const qbCanThrow = p === g.QB && isCarrier && g.play.kind === "pass" && !g.passThrown && p.x <= g.los + 0.3;
      // Turbo
      if (g.stamina === undefined) g.stamina = 1;
      const turbo = input.down("turbo") && g.stamina > 0.05;
      g.stamina = turbo ? Math.max(0, g.stamina - dt * 0.45) : Math.min(1, g.stamina + dt * 0.22);
      let speed = p.speed * (turbo ? 1.32 : 1) * (qbCanThrow ? 0.85 : 1);
      if (g.scuffle) speed *= 0.2;

      // Juke and dive (ball carriers who aren't about to pass)
      if (isCarrier && !qbCanThrow && !g.scuffle) {
        if (p.jukeCd > 0) p.jukeCd -= dt;
        if (input.pressed("a") && !(p.jukeCd > 0)) {
          p.jukeT = 0.26;
          p.jukeCd = 0.95;
          p.jukeDir = raw.y !== 0 ? Math.sign(raw.y) : (nearestDefender(p).y > p.y ? -1 : 1);
          Sfx.play("juke");
        }
        if (input.pressed("y")) {
          p.state = "dive";
          p.diveT = 0.3;
          p.diveVx = 6;
          Sfx.play("juke");
        }
      }
      if (p.state === "dive") {
        p.x += p.diveVx * dt;
        return;
      }
      if (p.jukeT > 0) {
        p.jukeT -= dt;
        p.y += p.jukeDir * 9 * dt;
        p.x += 2.2 * dt;
        return;
      }
      const next = S.movePlayer({ x: p.x, y: p.y, speed }, raw, dt);
      p.x = next.x;
      p.y = next.y;

      // Passing
      if (qbCanThrow && g.playT > 0.25) {
        const targets = passTargets();
        for (const t of targets) {
          if (input.pressed(t.button)) { throwTo(t.player); return; }
        }
        if (input.pressed("b")) throwAway();
      }
    }

    function passTargets() {
      return [
        { player: g.WRT, button: "y" },
        { player: g.RB, button: "x" },
        { player: g.WRB, button: "a" },
      ];
    }

    function nearestDefender(p) {
      let best = null;
      let bd = Infinity;
      for (const d of g.players) {
        if (d.team !== "def" || d.state !== "stand") continue;
        const dd = dist(d, p);
        if (dd < bd) { bd = dd; best = d; }
      }
      return best || { x: p.x + 5, y: p.y };
    }

    function throwTo(r) {
      const qb = g.QB;
      const v = 21;
      let t = Math.max(0.25, dist(qb, r) / v);
      let lead = S.leadTarget({ x: r.x, y: r.y, vx: r.vx, vy: r.vy }, t);
      t = Math.max(0.25, S.distance({ x: qb.x, y: qb.y }, lead) / v);
      lead = S.leadTarget({ x: r.x, y: r.y, vx: r.vx, vy: r.vy }, t);
      const nd = nearestDefender(qb);
      const pressure = dist(nd, qb) < 2.4 ? 1 : 0;
      lead = { x: lead.x + (Math.random() - 0.5) * (0.6 + pressure * 3), y: lead.y + (Math.random() - 0.5) * (0.6 + pressure * 3) };
      const z0 = 2.0;
      const zEnd = 1.3;
      g.ball = {
        state: "air", x: qb.x, y: qb.y, z: z0,
        vx: (lead.x - qb.x) / t, vy: (lead.y - qb.y) / t,
        vz: (Slots.GRAVITY * t) / 2 + (zEnd - z0) / t, g: Slots.GRAVITY,
        t: 0, flight: t, target: r, spin: 0, lead,
      };
      g.passThrown = true;
      g.stats.att++;
      g.controlled = null;
      Sfx.play("throw");
    }

    function throwAway() {
      const qb = g.QB;
      const side = qb.y < FIELD_W / 2 ? -4 : FIELD_W + 4;
      const t = 0.9;
      g.ball = { state: "air", x: qb.x, y: qb.y, z: 2, vx: 6 / t, vy: (side - qb.y) / t, vz: (Slots.GRAVITY * t) / 2, g: Slots.GRAVITY, t: 0, flight: t, target: null, spin: 0, away: true };
      g.passThrown = true;
      g.stats.att++;
      g.controlled = null;
      Sfx.play("throw");
    }

    function updateBallFlight(dt, api) {
      const b = g.ball;
      if (b.state !== "air" && b.state !== "pitch") return;
      const nb = S.updateBall({ x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, g: b.g }, dt);
      Object.assign(b, { x: nb.x, y: nb.y, z: nb.z, vx: nb.vx, vy: nb.vy, vz: nb.vz });
      b.t += dt;
      b.spin += dt;

      if (b.state === "pitch") {
        if (b.t >= b.flight || dist(b, b.target) < 0.9) {
          giveBall(b.target);
          g.ball.z = 1.2;
        }
        return;
      }

      // A pass is arriving
      if (b.target && b.t >= b.flight * 0.8 && b.z <= 2.6 && b.vz < 0) {
        const r = b.target;
        const canCatch = r.state === "stand" && S.isCatchable({ x: b.x, y: b.y, z: b.z }, { x: r.x, y: r.y, reach: 1.25 });
        let near = null;
        let nd = Infinity;
        for (const d of g.players) {
          if (d.team !== "def" || d.state !== "stand") continue;
          const dd = Math.hypot(d.x - b.x, d.y - b.y);
          if (dd < nd) { nd = dd; near = d; }
        }
        const rd = Math.hypot(r.x - b.x, r.y - b.y);
        if (near && nd < 1.15 && (nd < rd || !canCatch)) {
          if (Math.random() < g.level.intChance) {
            interception(near);
          } else {
            b.target = null; // knocked away
            b.vx *= 0.3; b.vy *= 0.3; b.vz = 2;
            banner("BROKEN UP!", "", "#f2b84b", 1);
          }
          return;
        }
        if (canCatch) {
          const contested = near && nd < 1.7;
          const handsBonus = r.hands ? (r.hands - 5) * 0.02 : 0;
          if (Math.random() < (contested ? 0.66 : 0.95) + handsBonus) {
            catchBall(r);
            return;
          }
        }
      }
      if (b.z <= 0) {
        b.z = 0;
        endPlay("incomplete", g.los);
      }
    }

    function catchBall(r) {
      giveBall(r);
      g.stats.comp++;
      g.catchX = r.x;
      Sfx.play("catch");
      Bus.emit("game:event", { type: "catch" });
      if (S.isTouchdown(r.x)) endPlay("touchdown", r.x);
    }

    function interception(d) {
      g.ball = { state: "held", carrier: d, x: d.x, y: d.y, z: 1, spin: 0 };
      g.stats.ints++;
      endPlay("tackle", d.x, "int");
    }

    /* ---------------- AI: offense ---------------- */
    function offenseAI(p, dt) {
      const car = carrier();
      if (p.engaged) { holdBlock(p, dt); return; }
      if (p.role === "OL") {
        const a = p.assign;
        if (a && a.state === "stand" && !a.engaged && !(a.free > 0)) {
          if (g.play.kind === "pass") {
            const qb = g.QB;
            const tx = U.clamp(a.x - 0.9, g.los - 6, g.los + 1);
            const ty = a.y + (qb.y - a.y) * 0.15;
            stepToward(p, tx, ty, p.speed, dt);
          } else {
            stepToward(p, a.x - 0.7, a.y, p.speed, dt);
          }
          if (dist(p, a) < 0.95) engage(p, a, g.play.kind === "run" ? 1.25 : 1);
        } else if (car && car !== g.QB) {
          stepToward(p, p.x + 1, p.y, p.speed * 0.4, dt);
        }
        return;
      }
      if (p === g.QB && car !== g.QB) {
        stepToward(p, g.los - 6, p.y, 3, dt); // carry out the fake
        return;
      }
      if (p.assign && !g.passThrown && car && car.team === "off") {
        const a = p.assign;
        if (a.state === "stand" && !a.engaged && !(a.free > 0)) {
          stepToward(p, a.x - 0.6, a.y, p.speed, dt);
          if (dist(p, a) < 0.95) engage(p, a, 0.7);
        }
        return;
      }
      if (p.route && (!car || car === g.QB || g.ball.state === "air")) {
        const wp = p.route[Math.min(p.routeIdx, p.route.length - 1)];
        stepToward(p, wp.x, wp.y, p.speed, dt);
        if (dist(p, wp) < 0.5 && p.routeIdx < p.route.length - 1) p.routeIdx++;
        // keep receivers on the field (and inside the back of the end zone)
        p.y = U.clamp(p.y, 1, FIELD_W - 1);
        p.x = Math.min(p.x, 109);
        return;
      }
      if (car && car.team === "off" && car !== p) {
        // jog along behind the play
        stepToward(p, car.x - 3, p.y + (car.y - p.y) * 0.3, p.speed * 0.5, dt);
      }
    }

    function engage(blocker, rusher, shedScale) {
      blocker.engaged = rusher;
      rusher.engaged = blocker;
      const [a, b] = g.level.shed;
      rusher.shed = rand(a, b) * shedScale;
    }

    function holdBlock(p, dt) {
      const d = p.engaged;
      if (!d || d.engaged !== p) { p.engaged = null; return; }
      p.x = d.x - 0.85;
      p.y += (d.y - p.y) * Math.min(1, dt * 8);
    }

    function updateBlocks(dt) {
      for (const d of g.players) {
        if (d.team !== "def" || !d.engaged) continue;
        d.shed -= dt;
        if (d.shed <= 0 || d.engaged.state !== "stand") {
          d.engaged.engaged = null;
          d.engaged = null;
          d.free = 1.1;
        }
      }
    }

    /* ---------------- AI: defense ---------------- */
    function defenseAI(d, dt) {
      const car = carrier();
      const lvl = g.level;
      const speed = d.speed;
      if (d.engaged) {
        // fight toward the ball while blocked
        const t = car || g.QB;
        stepToward(d, t.x, t.y, speed * 0.12, dt);
        return;
      }
      const ballInAir = g.ball.state === "air" && g.ball.target;
      const runPhase = car && (car !== g.QB || car.x > g.los + 0.5);
      if (ballInAir) {
        const land = { x: g.ball.x + g.ball.vx * Math.max(0, g.ball.flight - g.ball.t), y: g.ball.y + g.ball.vy * Math.max(0, g.ball.flight - g.ball.t) };
        if (Math.hypot(land.x - d.x, land.y - d.y) < 9 || d.role === "CB" || d.role === "S") {
          stepToward(d, land.x, land.y, speed * (d.role === "CB" ? lvl.cover : 1), dt);
          return;
        }
      }
      if (runPhase && car) {
        if (d.role === "LB" && g.playT < lvl.reaction && g.defCall !== "run") {
          stepToward(d, d.x - 0.5, d.y, speed * 0.3, dt);
          return;
        }
        const dd = dist(d, car);
        const lead = Math.min(0.7, (dd / speed) * 0.5);
        const tx = car.x + car.vx * lead;
        const ty = car.y + car.vy * lead;
        stepToward(d, tx, ty, speed, dt);
        return;
      }
      // Pass rush and coverage while the QB holds the ball
      const qb = g.QB;
      if (d.role === "DL" || d === g.blitzer) {
        stepToward(d, qb.x, qb.y, speed * (d === g.blitzer ? 1 : 0.95), dt);
      } else if (d.role === "LB") {
        if (g.playT < lvl.reaction) { stepToward(d, d.x - 0.3, d.y, speed * 0.3, dt); return; }
        const depth = g.defCall === "pass" ? 9 : 6.5;
        stepToward(d, g.los + depth, d.sy + (qb.y - d.sy) * 0.3, speed * 0.85, dt);
      } else if (d.role === "CB" && d.man) {
        const m = d.man;
        const cushion = g.defCall === "pass" ? 1.2 : 2.2;
        stepToward(d, m.x + m.vx * 0.25 + cushion, m.y + m.vy * 0.2, speed * lvl.cover, dt);
      } else if (d.role === "S") {
        const deep = Math.max(g.WRT.x, g.WRB.x);
        stepToward(d, Math.max(g.los + 13, deep + 4), FIELD_W / 2 + (qb.y - FIELD_W / 2) * 0.4, speed * 0.8, dt);
      }
    }

    /* ---------------- tackles ---------------- */
    function checkTackles(dt, input, api) {
      const car = carrier();
      if (!car || car.team !== "off" || car.state === "dive") return;
      if (car.invuln > 0) car.invuln -= dt;
      if (g.scuffle) {
        const s = g.scuffle;
        s.t -= dt;
        if (input.pressed("a")) { s.mashes++; Sfx.play("blip"); }
        // a second defender arriving ends it
        for (const d of g.players) {
          if (d.team !== "def" || d.state !== "stand" || d === s.defender || d.engaged) continue;
          if (S.circlesTouch({ x: d.x, y: d.y, r: 0.45 }, { x: car.x, y: car.y, r: 0.45 })) { s.t = 0; s.gang = true; }
        }
        if (s.t <= 0) {
          const power = Math.max(1, car.power - g.level.tacklePenalty);
          const broke = !s.gang && S.breaksTackle(power, s.mashes, Math.random());
          g.scuffle = null;
          if (broke) {
            s.defender.state = "down";
            s.defender.stun = 1.3;
            car.invuln = 0.55;
            banner(car.name ? `${car.name.toUpperCase().slice(0, 12)} BROKE IT!` : "BROKE THE TACKLE!", "", "#69BE28", 0.9);
            Bus.emit("game:event", { type: "broke" });
            Sfx.play("juke");
            api.rumble(0.3, 0.6, 120);
          } else {
            car.state = "down";
            s.defender.state = "down";
            s.defender.stun = 0.8;
            Sfx.play("tackle");
            api.shake(3, 0.2);
            api.rumble(0.9, 0.5, 220);
            const reason = car === g.QB && car.x < g.los ? "sack" : null;
            endPlay("tackle", car.x, reason);
          }
        }
        return;
      }
      if (car.invuln > 0) return;
      for (const d of g.players) {
        if (d.team !== "def" || d.state !== "stand" || d.engaged) continue;
        if (!S.circlesTouch({ x: d.x, y: d.y, r: 0.45 }, { x: car.x, y: car.y, r: 0.45 })) continue;
        if (car.jukeT > 0 && Math.random() < 0.75) {
          d.state = "down";
          d.stun = 0.6;
          banner("JUKED HIM!", "", "#69BE28", 0.7);
          Bus.emit("game:event", { type: "juke" });
          continue;
        }
        g.scuffle = { t: 0.6, mashes: 0, defender: d };
        Sfx.play("tackle");
        api.rumble(0.4, 0.3, 90);
        return;
      }
    }

    /* =====================================================
       ending a play
       ===================================================== */
    function endPlay(event, spotX, detail = null) {
      if (g.phase !== "live") return;
      const next = S.nextPlayState("live", event);
      if (next !== "dead") softWarn(`Your nextPlayState("live", "${event}") returned "${next}". It should be "dead". The ref blew the whistle anyway.`);
      g.playState = "dead";
      g.phase = "dead";
      g.deadT = event === "touchdown" ? 2.2 : 1.5;
      g.scuffle = null;
      Sfx.play("whistle");
      const car = carrier();
      const fromX = g.los;
      let result = { event, detail, spotX, gained: 0 };

      if (detail === "int") {
        banner("INTERCEPTED!", defCallText(), "#f2b84b", 1.8);
        result.turnover = true;
        result.cpuStart = U.clamp(Math.round(100 - spotX), 1, 99);
      } else if (event === "touchdown") {
        result.td = true;
        const gained = 100 - fromX;
        result.gained = gained;
        const pass = g.catchX !== null;
        if (pass) { g.stats.passYds += Math.round(gained); g.stats.passTD++; }
        else { g.stats.rushAtt++; g.stats.rushYds += Math.round(gained); g.stats.rushTD++; }
        g.stats.longest = Math.max(g.stats.longest, Math.round(gained));
        if (pass && gained >= 40) Progress.award("long-bomb");
        banner("TOUCHDOWN!", g.conversion ? "TWO-POINT TRY" : `${me.abbr}`, "#69BE28", 2.2);
        Sfx.play("td");
        eng.burst((100 - g.cam.x) * PPY, HUD_H + 40, { count: 50, speed: 90 });
        eng.rumble(0.6, 0.9, 400);
      } else if (event === "incomplete") {
        banner(g.ball.away ? "THROWN AWAY" : "INCOMPLETE", defCallText(), "#ffffff", 1.2);
        result.gained = 0;
        result.stopClock = true;
      } else {
        // tackle / out of bounds / sack / dive
        const spot = spotX;
        if (spot <= 0 && car && car.team === "off") {
          result.safety = true;
          banner("SAFETY!", "2 POINTS FOR THEM", "#f2b84b", 1.8);
        } else {
          const gained = Math.round((spot - fromX) * 10) / 10;
          result.gained = gained;
          const g10 = Math.round(gained);
          if (g.play && g.play.kind === "pass" && g.catchX !== null) { g.stats.passYds += g10; if (g10 >= 40) Progress.award("long-bomb"); }
          else if (detail !== "sack") { g.stats.rushAtt++; g.stats.rushYds += g10; if (g10 >= 10) Bus.emit("game:event", { type: "run10" }); }
          g.stats.longest = Math.max(g.stats.longest, g10);
          if (detail === "sack") banner("SACKED!", `LOSS OF ${Math.abs(g10)}`, "#f2b84b", 1.3);
          else if (event === "outOfBounds") banner("OUT OF BOUNDS", gainText(g10), "#ffffff", 1.2);
          else banner(gainText(g10), defCallText(), "#ffffff", 1.1);
          result.stopClock = event === "outOfBounds";
          g.ballY = car ? car.y : g.ballY;
        }
      }
      g.lastResult = result;
      Bus.emit("game:event", { type: "play" });
    }

    function gainText(n) {
      if (n > 0) return `GAIN OF ${n}`;
      if (n < 0) return `LOSS OF ${Math.abs(n)}`;
      return "NO GAIN";
    }

    function defCallText() {
      return { run: "THEY GUESSED RUN", pass: "THEY GUESSED PASS", blitz: "THEY BLITZED" }[g.defCall] || "";
    }

    /* After the whistle: downs, scores, clock. */
    function afterPlay() {
      const r = g.lastResult;
      const ready = S.nextPlayState("dead", "ready");
      if (ready !== "presnap") softWarn(`Your nextPlayState("dead", "ready") returned "${ready}". It should be "presnap".`);

      // After a play that ends in bounds, the clock keeps running until the next snap.
      const runoff = g.opts.mode === "full" ? 8 : 5;
      if (!r.stopClock && !r.td && !r.turnover && !r.safety && !g.ot) g.clock = Math.max(0, g.clock - runoff);
      checkTwoMinute();

      if (g.conversion) {
        g.conversion = false;
        if (r.td) { g.home += S.pointsFor("2PT"); banner("TWO POINTS!", "", "#69BE28", 1.4); }
        else banner("NO GOOD", "TWO-POINT TRY FAILED", "#ffffff", 1.4);
        waitThen(1.3, afterScore);
        return;
      }
      if (r.td) {
        g.home += S.pointsFor("TD");
        Progress.award("house-call");
        if (g.opts.useMine && buildInfo.mine.length >= 5) Progress.award("built-to-score");
        Bus.emit("game:event", { type: "td" });
        // In sudden death, a touchdown ends the game right away (no extra point).
        if (g.ot && g.otSudden) { waitThen(1.2, endFullGame); return; }
        g.phase = "pat";
        g.patSel = "kick";
        return;
      }
      if (r.safety) {
        g.away += S.pointsFor("SAFETY");
        possessionOver(45, "SAFETY: THEIR BALL", "a safety");
        return;
      }
      if (r.turnover) {
        possessionOver(r.cpuStart, "INTERCEPTION: THEIR BALL", "an interception");
        return;
      }

      // Downs and distance (your nextDown function!)
      const spot = U.clamp(r.event === "incomplete" ? g.los : r.spotX, 0.5, 99.5);
      const gained = r.event === "incomplete" ? 0 : Math.round(spot - g.los);
      const firstDown = S.isFirstDown(gained, g.toGo);
      const nd = S.nextDown(g.down, gained, g.toGo);
      g.los = Math.round(spot);
      if (nd.turnover) {
        banner("TURNOVER ON DOWNS", "", "#f2b84b", 1.6);
        waitThen(1.4, () => possessionOver(U.clamp(100 - g.los, 1, 99), "THEIR BALL", "a turnover on downs"));
        return;
      }
      if (firstDown || nd.down === 1) {
        g.stats.firstDowns++;
        banner("FIRST DOWN!", "", "#ffd166", 1.2);
        Sfx.play("firstdown");
        Bus.emit("game:event", { type: "firstdown" });
      }
      g.down = nd.down;
      g.toGo = nd.down === 1 ? Math.min(10, 100 - g.los) : Math.max(1, Math.round(nd.toGo));
      if (g.los + g.toGo > 100) g.toGo = 100 - g.los;

      if (clockExpired()) return;
      toPlayCall();
    }

    function waitThen(seconds, fn) {
      g.phase = "pause-banner";
      g.waitT = seconds;
      g.after = fn;
    }

    function checkTwoMinute() {
      const halfEnd = g.quarter === 2 || g.quarter === 4;
      if (halfEnd && g.qLen > 120 && g.clock <= 120 && !g.warned[g.quarter] && g.opts.mode === "full") {
        g.warned[g.quarter] = true;
        g.clock = Math.min(g.clock, 120);
        banner("TWO-MINUTE WARNING", "", "#ffd166", 1.6);
        Sfx.play("warning");
      }
    }

    /** Your possession is over. Who gets the ball next? */
    function possessionOver(cpuStart, title, why) {
      if (g.opts.mode !== "full") { finalQuick(false, why); return; }
      if (g.ot) {
        if (g.otSudden && g.home !== g.away) { endFullGame(); return; }
        const lead = g.home - g.away;
        g.otNeed = lead >= 4 ? "td" : lead > 0 ? "fg" : null;
        cpuPossession(cpuStart, g.otSudden ? "SUDDEN DEATH: THEIR BALL" : "OVERTIME: THEIR BALL");
        return;
      }
      cpuPossession(cpuStart, title);
    }

    function finalQuick(won, why) {
      if (g.opts.mode === "twomin") {
        const winning = g.home > g.away;
        finalMenu(winning ? "Game-winning drive!" : "Final",
          `**${me.abbr} ${g.home} - ${g.away} ${opp.abbr}**. ${winning ? "You won it!" : why ? `The drive ended with ${why}.` : "So close."}`);
        if (winning) Bus.emit("game:event", { type: "win" });
      } else {
        finalMenu(won ? "Touchdown drive!" : "Drive over",
          won ? "You scored on the drive. That's how you win games." : `The drive ended with ${why || "the clock running out"}. Run it back?`);
      }
    }

    function clockExpired() {
      if (g.clock > 0 || g.ot) return false;
      if (g.opts.mode !== "full") {
        banner("TIME!", "", "#ffffff", 1.2);
        waitThen(1.2, () => finalQuick(false, "the clock running out"));
        return true;
      }
      return nextQuarter();
    }

    function nextQuarter() {
      if (g.quarter === 1 || g.quarter === 3) {
        g.quarter++;
        g.clock = g.qLen;
        banner(`END OF Q${g.quarter - 1}`, `Q${g.quarter} STARTING`, "#ffffff", 1.4);
        return false; // the same drive keeps going
      }
      if (g.quarter === 2) {
        halftime();
        return true;
      }
      if (g.home === g.away) startOvertime();
      else endFullGame();
      return true;
    }

    // You received the opening kickoff, so they receive to start the second half.
    function halftime() {
      g.quarter = 3;
      g.clock = g.qLen;
      banner("HALFTIME", "THEY RECEIVE THE KICKOFF", "#ffffff", 1.8);
      waitThen(1.8, () => cpuPossession(35, "SECOND HALF KICKOFF"));
    }

    // NFL rule since 2025: both teams get a possession, then sudden death.
    function startOvertime() {
      g.quarter = 5;
      g.ot = true;
      g.otSudden = false;
      g.otRounds = 0;
      g.otNeed = null;
      g.clock = 600;
      banner("OVERTIME", "BOTH TEAMS GET THE BALL", "#ffd166", 2);
      waitThen(2, () => startDrive(35, null));
    }

    function endFullGame() {
      const won = g.home > g.away;
      const tie = g.home === g.away;
      if (won) { Progress.award("win-game"); Bus.emit("game:event", { type: "win" }); }
      finalMenu(tie ? "Tie game" : won ? "You win!" : "Final",
        `**${me.abbr} ${g.home} - ${g.away} ${opp.abbr}**${g.ot ? " (overtime)" : ""}. ${won ? "Great game, coach." : tie ? "Nobody blinked." : "Every loss is film to study. Run it back?"}`);
    }

    function afterScore() {
      if (g.opts.mode === "quick") { finalQuick(true); return; }
      if (g.opts.mode === "twomin") { finalQuick(g.home > g.away, g.home > g.away ? null : "points, but not enough"); return; }
      if (g.ot) { possessionOver(35, "OVERTIME"); return; }
      if (g.clock <= 0 && nextQuarter()) return;
      cpuPossession(35, "KICKOFF: TOUCHBACK");
    }

    /* ---------------- extra point / two-point try ---------------- */
    function updatePat(input) {
      if (input.pressed("up") || input.pressed("down")) { g.patSel = g.patSel === "kick" ? "two" : "kick"; Sfx.play("blip"); }
      let choice = null;
      if (input.pressed("a")) choice = g.patSel;
      if (input.pressed("y")) choice = "two";
      if (choice === "kick") startKick("xp");
      else if (choice === "two") {
        g.conversion = true;
        g.los = 98;
        g.ballY = FIELD_W / 2;
        g.down = 1;
        g.toGo = 2;
        g.phase = "playcall";
        g.sel = "dive";
        g.fourth = false;
        setFormation();
      }
    }

    /* ---------------- kicks ---------------- */
    function startKick(kind) {
      g.phase = "kick";
      g.kickKind = kind;
      g.kickDist = kind === "xp" ? 33 : S.fieldGoalDistance(Math.round(g.los));
      g.wind = Math.round((Math.random() * 2 - 1) * 10) / 10;
      g.meter = KickMeter.create({ needleSpeed: 1.3 + Object.keys(LEVELS).indexOf(g.opts.level) * 0.2 });
      if (kind === "fg") { g.los = Math.round(g.los); setFormation(); }
    }

    function updateKick(dt, input) {
      g.meter.update(dt, input.pressed("a"));
      if (g.meter.phase === "done") {
        g.kickRes = KickMeter.judge({ power: g.meter.power, aim: g.meter.aim, distance: g.kickDist, wind: g.wind });
        g.phase = "kickflight";
        g.kickT = 0;
      }
    }

    function updateKickFlight(dt) {
      g.kickT += dt;
      if (g.kickT < 1.1) return;
      const res = g.kickRes;
      if (g.kickKind === "xp") {
        if (res.good) { g.home += S.pointsFor("XP"); banner("EXTRA POINT IS GOOD", "", "#69BE28", 1.3); Sfx.play("good"); }
        else { banner("NO GOOD", res.reason, "#ffffff", 1.3); Sfx.play("miss"); }
        waitThen(1.2, afterScore);
        return;
      }
      if (res.good) {
        g.home += S.pointsFor("FG");
        banner("FIELD GOAL IS GOOD!", `${g.kickDist} YARDS`, "#69BE28", 1.6);
        Sfx.play("good");
        Bus.emit("game:event", { type: "fg" });
        if (g.kickDist >= 50) Progress.award("iron-leg");
        waitThen(1.5, () => {
          if (g.opts.mode === "quick") { finalMenu("Field goal!", "3 points. Not a touchdown, but points are points. Run it back?"); return; }
          afterScore();
        });
      } else {
        banner("NO GOOD", res.reason, "#ffffff", 1.6);
        Sfx.play("miss");
        // A missed field goal: they get the ball at the spot of the kick (7 yards back).
        const kickSpot = g.los - 7;
        waitThen(1.5, () => possessionOver(U.clamp(Math.round(Math.max(20, 100 - kickSpot)), 1, 99), "MISSED KICK", "a missed field goal"));
      }
    }

    function punt() {
      const distance = Math.round(rand(37, 48));
      const land = g.los + distance;
      banner("PUNT", `${distance} YARDS`, "#ffffff", 1.4);
      Sfx.play("kick");
      const cpuStart = land >= 100 ? 20 : Math.round(100 - land);
      waitThen(1.3, () => possessionOver(cpuStart, land >= 100 ? "TOUCHBACK" : "THEIR BALL", "a punt"));
    }

    /* ---------------- the other team's drives (simulated) ---------------- */
    function cpuPossession(start, title) {
      if (g.opts.mode !== "full") { finalQuick(false); return; }
      const sim = simulateDrive(start);
      g.cpu = { sim, lines: [], shown: 0, t: 0, title, done: false };
      g.phase = "cpu";
    }

    function simulateDrive(start) {
      const [td, fg, punt, to] = g.level.cpu;
      const bonus = (start - 30) / 100;
      const w = [Math.max(0.03, td + bonus * 0.5), Math.max(0.03, fg + bonus * 0.2), Math.max(0.05, punt - bonus * 0.6), to];
      if (g.ot && g.otNeed === "td") { w[0] += 0.15; w[1] = 0.02; }
      if (g.ot && g.otNeed === "fg") w[1] += 0.25;
      const sum = w.reduce((a, b) => a + b, 0);
      let r = Math.random() * sum;
      let result = "punt";
      for (const [i, name] of ["td", "fg", "punt", "to"].entries()) { if (r < w[i]) { result = name; break; } r -= w[i]; }
      // Not enough time before the half? They kneel.
      const halfLeft = timeLeftInHalf();
      if (halfLeft < 25 && !g.ot) result = "kneel";
      const plays = 3 + ((Math.random() * 8) | 0);
      let seconds = Math.round(plays * rand(22, 32));
      if (!g.ot) seconds = Math.min(seconds, Math.max(5, halfLeft - 3));
      const lines = [];
      const playLine = () => pick([
        `Run up the middle for ${1 + ((Math.random() * 6) | 0)}`,
        `Pass complete for ${5 + ((Math.random() * 14) | 0)}`,
        "Incomplete pass",
        `Run outside for ${2 + ((Math.random() * 8) | 0)}`,
        `Screen pass for ${3 + ((Math.random() * 9) | 0)}`,
        "Your defense stops the run",
      ]);
      for (let i = 0; i < Math.min(3, plays); i++) lines.push(playLine());
      let points = 0;
      let userStart = 35;
      if (result === "td") {
        lines.push(`TOUCHDOWN, ${opp.abbr}!`);
        points = 6 + (Math.random() < 0.95 ? 1 : 0);
        lines.push(points === 7 ? "Extra point is good" : "Extra point missed!");
      } else if (result === "fg") {
        lines.push(`FIELD GOAL IS GOOD (${25 + ((Math.random() * 25) | 0)} yds)`);
        points = 3;
      } else if (result === "punt") {
        userStart = 12 + ((Math.random() * 20) | 0);
        lines.push(`They punt. Your ball at your ${userStart}`);
      } else if (result === "kneel") {
        lines.length = 0;
        lines.push("They kneel to end the half");
        seconds = halfLeft;
      } else {
        lines.push(pick(["INTERCEPTED by your defense!", "FUMBLE! Your defense recovers", "Stopped on 4th down!"]));
        userStart = U.clamp(100 - Math.min(95, start + 10 + ((Math.random() * 30) | 0)), 5, 80);
      }
      return { result, points, seconds, lines, userStart };
    }

    function timeLeftInHalf() {
      if (g.quarter === 1 || g.quarter === 3) return g.clock + g.qLen;
      return g.clock;
    }

    function updateCpu(dt, input) {
      const c = g.cpu;
      c.t += dt;
      const fast = input.pressed("a");
      if (c.shown < c.sim.lines.length && (c.t > 0.55 || fast)) {
        c.lines.push(c.sim.lines[c.shown++]);
        c.t = 0;
        Sfx.play("beep");
      } else if (c.shown >= c.sim.lines.length && (c.t > 1.2 || fast)) {
        finishCpuDrive();
      }
    }

    function finishCpuDrive() {
      const sim = g.cpu.sim;
      g.away += sim.points;
      if (sim.points) Sfx.play("miss");
      if (g.ot) { otAfterCpuDrive(); return; }
      // Their drive used time (it can roll into the next quarter).
      let s = sim.seconds;
      let halfOver = false;
      while (s > 0) {
        const take = Math.min(s, g.clock);
        g.clock -= take;
        s -= take;
        if (g.clock <= 0) {
          if (g.quarter === 1 || g.quarter === 3) { g.quarter++; g.clock = g.qLen; }
          else { halfOver = true; break; }
        }
      }
      checkTwoMinute();
      if (halfOver) {
        if (g.quarter === 2) { halftime(); return; }
        if (g.home === g.away) startOvertime();
        else endFullGame();
        return;
      }
      startDrive(sim.userStart, "YOUR BALL", sim.points ? "KICKOFF: TOUCHBACK" : `BALL AT ${S.yardLineLabel(sim.userStart)}`);
    }

    function otAfterCpuDrive() {
      if (g.home !== g.away) { endFullGame(); return; }
      g.otRounds++;
      if (g.otRounds >= 3) { endFullGame(); return; }
      g.otSudden = true;
      banner("SUDDEN DEATH", "NEXT SCORE WINS", "#ffd166", 1.8);
      startDrive(35, null);
    }

    /* ---------------- camera ---------------- */
    function updateCamera(dt) {
      let fx = g.los;
      let fy = g.ballY;
      if (g.ball && (g.phase === "live" || g.phase === "dead")) { fx = g.ball.x; fy = g.ball.y; }
      const tx = U.clamp(fx - VIEW_W / 2 + 8, -12, 112 - VIEW_W);
      const ty = U.clamp(fy - VIEW_H / 2, -2, FIELD_W + 2 - VIEW_H);
      const k = Math.min(1, dt * 5);
      g.cam.x += (tx - g.cam.x) * k;
      g.cam.y += (ty - g.cam.y) * k;
    }

    const sx = (wx) => (wx - g.cam.x) * PPY;
    const sy = (wy) => (wy - g.cam.y) * PPY + HUD_H;

    /* =====================================================
       render: draw everything
       ===================================================== */
    function render(ctx, api) {
      ctx.fillStyle = "#16361e";
      ctx.fillRect(0, 0, 384, 216);
      if (!g.cam) { titleScreen(ctx); return; }
      drawField(ctx);
      if (g.phase === "presnap" || g.phase === "live" || g.phase === "playcall") drawLines(ctx);
      drawPlayers(ctx);
      if (g.phase === "kick" || g.phase === "kickflight") drawKick(ctx);
      api.drawParticles(ctx);
      drawHUD(ctx);
      if (g.phase === "playcall") drawPlayCall(ctx);
      if (g.phase === "presnap") drawPreSnap(ctx);
      if (g.phase === "pat") drawPat(ctx);
      if (g.phase === "cpu") drawCpu(ctx);
      if (g.banner) drawBanner(ctx);
    }

    function titleScreen(ctx) {
      drawThumbScene(ctx);
    }

    function drawField(ctx) {
      const x0 = Math.floor(g.cam.x) - 1;
      const x1 = Math.ceil(g.cam.x + VIEW_W) + 1;
      // grass stripes every 5 yards
      for (let x = Math.floor(x0 / 5) * 5; x < x1; x += 5) {
        if (x < -10 || x >= 110) continue;
        const idx = Math.floor((x + 10) / 5);
        ctx.fillStyle = idx % 2 === 0 ? "#2f7a3b" : "#2a6f35";
        ctx.fillRect(Math.round(sx(x)), Math.round(sy(0)), 5 * PPY, Math.round(FIELD_W * PPY));
      }
      // end zones
      const ez = (from, team, label) => {
        ctx.fillStyle = team.primary;
        ctx.fillRect(Math.round(sx(from)), Math.round(sy(0)), 10 * PPY, Math.round(FIELD_W * PPY));
        ctx.save();
        ctx.translate(Math.round(sx(from + 5)), Math.round(sy(FIELD_W / 2)));
        ctx.rotate(from < 0 ? -Math.PI / 2 : Math.PI / 2);
        PixelFont.draw(ctx, label, 0, -7, { color: team.secondary || "#ffffff", scale: 2, align: "center" });
        ctx.restore();
      };
      if (x0 < 0) ez(-10, me, me.name);
      if (x1 > 100) ez(100, opp, opp.name);
      // lines
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (let x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5) {
        if (x < 0 || x > 100) continue;
        const w = x === 0 || x === 100 ? 2 : 1;
        ctx.fillRect(Math.round(sx(x)), Math.round(sy(0)), w, Math.round(FIELD_W * PPY));
      }
      // hash marks
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (let x = Math.max(1, x0); x <= Math.min(99, x1); x++) {
        if (x % 5 === 0) continue;
        const px = Math.round(sx(x));
        for (const hy of [0.7, HASH_T, HASH_B, FIELD_W - 0.7]) ctx.fillRect(px, Math.round(sy(hy)) - 1, 1, 3);
      }
      // numbers
      for (let x = 10; x <= 90; x += 10) {
        if (x < x0 - 2 || x > x1 + 2) continue;
        const n = x <= 50 ? x : 100 - x;
        PixelFont.draw(ctx, String(n), sx(x) + 1, sy(10), { color: "rgba(255,255,255,0.8)", align: "center" });
        PixelFont.draw(ctx, String(n), sx(x) + 1, sy(FIELD_W - 11), { color: "rgba(255,255,255,0.8)", align: "center" });
      }
      // sidelines and end lines
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(Math.round(sx(-10)), Math.round(sy(0)) - 2, 120 * PPY, 2);
      ctx.fillRect(Math.round(sx(-10)), Math.round(sy(FIELD_W)), 120 * PPY, 2);
      if (x0 < -9) ctx.fillRect(Math.round(sx(-10)) - 2, Math.round(sy(0)) - 2, 2, Math.round(FIELD_W * PPY) + 4);
      if (x1 > 109) ctx.fillRect(Math.round(sx(110)), Math.round(sy(0)) - 2, 2, Math.round(FIELD_W * PPY) + 4);
      // goalposts (a yellow bar at the back of each end zone)
      ctx.fillStyle = "#ffd400";
      for (const gx of [-10, 110]) {
        if (gx < x0 - 1 || gx > x1 + 1) continue;
        ctx.fillRect(Math.round(sx(gx)) - 1, Math.round(sy(FIELD_W / 2 - 3.08)), 2, Math.round(6.17 * PPY));
      }
    }

    function drawLines(ctx) {
      const losX = Math.round(sx(g.los));
      ctx.fillStyle = "#4da3ff";
      ctx.fillRect(losX - 1, Math.round(sy(0)), 2, Math.round(FIELD_W * PPY));
      if (!g.conversion && g.los + g.toGo < 100) {
        ctx.fillStyle = "#ffd400";
        ctx.fillRect(Math.round(sx(g.los + g.toGo)) - 1, Math.round(sy(0)), 2, Math.round(FIELD_W * PPY));
      }
    }

    function lookFor(p) {
      const base = p.team === "off" ? Teams.homeLook(me) : Teams.awayLook(opp);
      return Object.assign({}, base, {
        facing: p.facing, frame: p.frame, moving: p.moving,
        state: p.state === "dive" ? "dive" : p.state === "down" ? "down" : "stand",
        hasBall: carrier() === p,
      });
    }

    function drawPlayers(ctx) {
      const list = g.players.slice().sort((a, b) => a.y - b.y);
      for (const p of list) {
        const px = sx(p.x);
        const py = sy(p.y);
        if (px < -12 || px > 396 || py < 0 || py > 230) continue;
        Sprites.player(ctx, px, py, lookFor(p));
      }
      // ball in the air
      const b = g.ball;
      if (b && (b.state === "air" || b.state === "pitch")) Sprites.ball(ctx, sx(b.x), sy(b.y), b.z * PPY, b.spin);
      // controlled player marker
      const c = g.controlled;
      if (c && (g.phase === "live")) Sprites.marker(ctx, sx(c.x), sy(c.y));
      if (g.phase === "presnap" && g.chosen) {
        const who = PLAYS[g.chosen].kind === "pass" ? g.QB : g.RB;
        Sprites.marker(ctx, sx(who.x), sy(who.y));
      }
      // receiver buttons
      if (g.phase === "live" && g.play && g.play.kind === "pass" && !g.passThrown && carrier() === g.QB && g.QB.x <= g.los + 0.3 && g.playT > 0.2) {
        for (const t of passTargets()) {
          const px = sx(t.player.x);
          const py = sy(t.player.y);
          if (px > 6 && px < 378 && py > HUD_H + 10 && py < 204) {
            Engine.promptGlyph(ctx, t.button, px, py - 22);
          } else {
            // off-screen arrow at the edge
            const ex = U.clamp(px, 10, 374);
            const ey = U.clamp(py - 10, HUD_H + 10, 196);
            Engine.promptGlyph(ctx, t.button, ex, ey);
          }
        }
        if (!(g.playT > 2.2)) PixelFont.draw(ctx, "THROW: PRESS THE BUTTON OVER A RECEIVER", 192, 194, { align: "center", color: "#ffffff", shadow: "#000000" });
      }
      // tackle scuffle prompt
      if (g.scuffle) {
        const car = carrier();
        if (car) {
          const flash = Math.floor(eng.time * 10) % 2 === 0;
          PixelFont.draw(ctx, "MASH", sx(car.x) - 14, sy(car.y) - 30, { color: flash ? "#ffd166" : "#ffffff", shadow: "#000", align: "center" });
          Engine.promptGlyph(ctx, "a", sx(car.x) + 8, sy(car.y) - 27);
        }
      }
    }

    function drawHUD(ctx) {
      Engine.panel(ctx, 0, 0, 384, HUD_H, "rgba(4, 10, 20, 0.92)", null);
      const score = S.scoreLine(me.abbr, g.home, opp.abbr, g.away);
      PixelFont.draw(ctx, score, 6, 7, { color: "#ffffff" });
      const clock = S.formatClock(Math.max(0, Math.ceil(g.clock)));
      const qLabel = g.ot ? "OT" : g.opts.mode === "full" ? `Q${g.quarter}` : g.opts.mode === "twomin" ? "Q4" : "DRIVE";
      PixelFont.draw(ctx, `${qLabel} ${clock}`, 192, 7, { color: g.clock <= 30 ? "#ffd166" : "#ffffff", align: "center" });
      if (!["cpu", "kick", "kickflight", "pat"].includes(g.phase)) {
        const toGoText = g.conversion ? "2-PT TRY" : (g.los + g.toGo >= 100 ? "GOAL" : String(Math.max(1, Math.round(g.toGo))));
        const dd = g.conversion ? "TWO-POINT TRY" : `${S.downName(g.down)} & ${toGoText}`;
        const spot = S.yardLineLabel(U.clamp(Math.round(g.los), 1, 99));
        PixelFont.draw(ctx, `${dd}  ${spot}`, 378, 7, { color: "#ffd166", align: "right" });
      }
      // bottom bar
      Engine.panel(ctx, 0, 216 - BOT_H, 384, BOT_H, "rgba(4, 10, 20, 0.85)", null);
      const mine = g.opts.useMine ? buildInfo.mine.length : 0;
      PixelFont.draw(ctx, g.opts.useMine ? `YOUR CODE: ${mine}/${Slots.total()}` : "COACH'S BUILD", 6, 216 - BOT_H + 3, { color: mine ? "#c3a6ff" : "#a9b8c9" });
      // turbo meter
      const st = g.stamina === undefined ? 1 : g.stamina;
      PixelFont.draw(ctx, "TURBO", 300, 216 - BOT_H + 3, { color: "#a9b8c9" });
      ctx.fillStyle = "#22344f";
      ctx.fillRect(334, 216 - BOT_H + 3, 44, 6);
      ctx.fillStyle = st > 0.3 ? "#69BE28" : "#f2b84b";
      ctx.fillRect(334, 216 - BOT_H + 3, Math.round(44 * st), 6);
      PixelFont.draw(ctx, LEVELS[g.opts.level].label, 192, 216 - BOT_H + 3, { color: "#7f93ab", align: "center" });
    }

    function drawPreSnap(ctx) {
      const play = PLAYS[g.chosen];
      Engine.panel(ctx, 112, 150, 160, 30);
      PixelFont.draw(ctx, play.name, 192, 155, { align: "center", color: "#ffd166" });
      PixelFont.draw(ctx, "PRESS", 166, 167, { color: "#ffffff" });
      Engine.promptGlyph(ctx, "a", 205, 170);
      PixelFont.draw(ctx, "TO HIKE", 214, 167, { color: "#ffffff" });
    }

    function drawPlayCall(ctx) {
      ctx.fillStyle = "rgba(2, 6, 14, 0.62)";
      ctx.fillRect(0, HUD_H, 384, 216 - HUD_H - BOT_H);
      PixelFont.draw(ctx, g.conversion ? "TWO-POINT TRY: PICK A PLAY" : "PICK A PLAY", 192, HUD_H + 6, { align: "center", color: "#ffffff" });
      const pos = { deep: [192, 52], slants: [92, 96], sweep: [292, 96], dive: [192, 140] };
      for (const key of CARD_ORDER) {
        const play = PLAYS[key];
        const [cx, cy] = pos[key];
        const selected = g.sel === key;
        Engine.panel(ctx, cx - 56, cy - 18, 112, 38, selected ? "rgba(30, 60, 30, 0.95)" : "rgba(10, 22, 40, 0.95)", selected ? "#ffd166" : "rgba(255,255,255,0.25)");
        Engine.promptGlyph(ctx, play.button, cx - 45, cy - 7);
        PixelFont.draw(ctx, play.name, cx - 36, cy - 10, { color: selected ? "#ffd166" : "#ffffff" });
        PixelFont.draw(ctx, play.desc, cx - 36, cy, { color: "#a9b8c9" });
        miniRoutes(ctx, key, cx + 40, cy + 9);
      }
      if (g.fourth) {
        Engine.panel(ctx, 10, 168, 118, 22);
        Engine.promptGlyph(ctx, "lb", 26, 179);
        PixelFont.draw(ctx, "PUNT", 44, 176, { color: "#ffffff" });
        if (g.fgDist <= 62) {
          Engine.panel(ctx, 256, 168, 118, 22);
          Engine.promptGlyph(ctx, "rb", 272, 179);
          PixelFont.draw(ctx, `FG ${g.fgDist} YDS`, 290, 176, { color: "#ffffff" });
        }
        PixelFont.draw(ctx, "4TH DOWN", 192, 182, { align: "center", color: "#ffd166" });
      }
    }

    // Tiny X's-and-O's style route drawings on the play cards
    function miniRoutes(ctx, key, ox, oy) {
      ctx.fillStyle = "#cfd8e3";
      const dot = (x, y) => ctx.fillRect(ox + x, oy + y, 2, 2);
      dot(-6, -6); dot(-6, 0); dot(-6, 6);
      ctx.fillStyle = "#ffd166";
      const line = (pts) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[i + 1];
          const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
          for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(ox + x1 + ((x2 - x1) * k) / n), Math.round(oy + y1 + ((y2 - y1) * k) / n), 1, 1);
        }
      };
      if (key === "dive") line([[-10, 0], [6, 0]]);
      if (key === "sweep") line([[-10, 0], [-6, 5], [8, 7]]);
      if (key === "slants") { line([[-4, -9], [0, -9], [6, -3]]); line([[-4, 9], [0, 9], [6, 3]]); }
      if (key === "deep") { line([[-4, -9], [3, -9], [12, -4]]); line([[-4, 9], [12, 9]]); }
    }

    function drawPat(ctx) {
      ctx.fillStyle = "rgba(2, 6, 14, 0.62)";
      ctx.fillRect(0, HUD_H, 384, 216 - HUD_H - BOT_H);
      PixelFont.draw(ctx, "TOUCHDOWN! NOW THE TRY:", 192, 50, { align: "center", color: "#69BE28", scale: 1 });
      const opts = [["kick", "a", "KICK EXTRA POINT (1)"], ["two", "y", "GO FOR TWO (2)"]];
      opts.forEach(([k, b, label], i) => {
        const y = 80 + i * 34;
        const sel = g.patSel === k;
        Engine.panel(ctx, 100, y - 12, 184, 26, sel ? "rgba(30, 60, 30, 0.95)" : "rgba(10, 22, 40, 0.95)", sel ? "#ffd166" : "rgba(255,255,255,0.25)");
        Engine.promptGlyph(ctx, b, 116, y + 1);
        PixelFont.draw(ctx, label, 128, y - 2, { color: sel ? "#ffd166" : "#ffffff" });
      });
    }

    function drawKick(ctx) {
      ctx.fillStyle = "rgba(2, 6, 14, 0.45)";
      ctx.fillRect(0, HUD_H, 384, 216 - HUD_H - BOT_H);
      PixelFont.draw(ctx, g.kickKind === "xp" ? "EXTRA POINT: 33 YARDS" : `FIELD GOAL: ${g.kickDist} YARDS`, 192, HUD_H + 10, { align: "center", color: "#ffffff" });
      const windTxt = g.wind === 0 ? "NO WIND" : `WIND ${g.wind < 0 ? "←" : "→"} ${Math.abs(Math.round(g.wind * 10))} MPH`;
      PixelFont.draw(ctx, windTxt, 192, HUD_H + 22, { align: "center", color: "#a9b8c9" });
      g.meter.draw(ctx, 136, 90);
      const step = g.meter.phase;
      const msg = step === "ready" ? "PRESS TO START THE KICK" : step === "power" ? "PRESS TO SET POWER" : step === "aim" ? "PRESS WHEN THE NEEDLE IS CENTERED" : "";
      if (msg) {
        PixelFont.draw(ctx, msg, 186, 160, { align: "center", color: "#ffd166" });
        Engine.promptGlyph(ctx, "a", 192 + PixelFont.measure(msg) / 2 + 2, 163);
      }
      if (g.phase === "kickflight") {
        const t = Math.min(1, g.kickT / 1.0);
        const bx = 192 + g.kickRes.lateral * 12 * t;
        const by = 150 - t * 90;
        Sprites.ball(ctx, bx, by, Math.sin(t * Math.PI) * 30, t * 3);
        // uprights
        ctx.fillStyle = "#ffd400";
        ctx.fillRect(192 - 37, 48, 2, 28);
        ctx.fillRect(192 + 35, 48, 2, 28);
        ctx.fillRect(192 - 37, 74, 74, 2);
        ctx.fillRect(191, 74, 2, 14);
      }
    }

    function drawCpu(ctx) {
      ctx.fillStyle = "rgba(2, 6, 14, 0.78)";
      ctx.fillRect(0, HUD_H, 384, 216 - HUD_H - BOT_H);
      const c = g.cpu;
      Engine.panel(ctx, 64, 40, 256, 132, "rgba(8, 18, 34, 0.96)");
      PixelFont.draw(ctx, c.title || "THEIR BALL", 192, 48, { align: "center", color: "#ffd166" });
      PixelFont.draw(ctx, `${opp.name} DRIVE`, 192, 60, { align: "center", color: "#a9b8c9" });
      c.lines.forEach((line, i) => {
        const last = i === c.lines.length - 1 && c.shown >= c.sim.lines.length;
        PixelFont.draw(ctx, line, 76, 78 + i * 14, { color: last ? "#ffffff" : "#cfd8e3" });
      });
      PixelFont.draw(ctx, "PRESS", 150, 160, { color: "#7f93ab" });
      Engine.promptGlyph(ctx, "a", 188, 163);
      PixelFont.draw(ctx, "TO SKIP", 197, 160, { color: "#7f93ab" });
    }

    function drawBanner(ctx) {
      const b = g.banner;
      const a = Math.min(1, b.t * 4, (b.max - b.t) * 8 + 0.2);
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      Engine.panel(ctx, 0, 76, 384, b.sub ? 40 : 30, "rgba(2, 8, 18, 0.85)", null);
      PixelFont.draw(ctx, b.text, 192, 84, { align: "center", color: b.color, scale: 2, shadow: "#000000" });
      if (b.sub) PixelFont.draw(ctx, b.sub, 192, 104, { align: "center", color: "#cfd8e3" });
      ctx.globalAlpha = 1;
    }

    // Start on the title menu
    g.cam = { x: 18, y: FIELD_W / 2 - VIEW_H / 2 };
    g.los = 35;
    g.ballY = FIELD_W / 2;
    g.down = 1;
    g.toGo = 10;
    g.home = 0;
    g.away = 0;
    g.quarter = 1;
    g.clock = 120;
    g.stats = { att: 0, comp: 0, passYds: 0, passTD: 0, ints: 0, rushAtt: 0, rushYds: 0, rushTD: 0, longest: 0, firstDowns: 0 };
    loadSlots();
    setFormation();
    titleMenu();

    const offSlots = Bus.on("slots:change", paintBelow);
    const offDevice = Bus.on("input:device", paintBelow);

    return {
      destroy() {
        offSlots();
        offDevice();
        eng.destroy();
      },
    };
  }

  /* ---------------- thumbnail for the Arcade page ---------------- */
  function drawThumbScene(ctx) {
    ctx.fillStyle = "#2f7a3b";
    ctx.fillRect(0, 0, 384, 216);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? "#2a6f35" : "#2f7a3b";
      ctx.fillRect(i * 48, 0, 48, 216);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillRect(i * 48, 0, 1, 216);
    }
    ctx.fillStyle = "#4da3ff";
    ctx.fillRect(150, 0, 2, 216);
    ctx.fillStyle = "#ffd400";
    ctx.fillRect(230, 0, 2, 216);
    const me = Teams.homeLook(Teams.mine());
    const them = Teams.awayLook(Teams.OPPONENTS[0]);
    const off = [[146, 100], [146, 88], [146, 112], [120, 100], [104, 104], [146, 30], [146, 175]];
    const def = [[160, 92], [160, 108], [186, 80], [186, 120], [196, 30], [196, 175], [250, 100]];
    off.forEach(([x, y], i) => Sprites.player(ctx, x, y, Object.assign({ facing: 1, frame: 0, state: "stand", hasBall: i === 3 }, me)));
    def.forEach(([x, y]) => Sprites.player(ctx, x, y, Object.assign({ facing: -1, frame: 0, state: "stand" }, them)));
    Engine.panel(ctx, 0, 0, 384, 20, "rgba(4,10,20,0.9)", null);
    PixelFont.draw(ctx, "GRIDIRON DRIVE", 192, 7, { align: "center", color: "#69BE28" });
  }

  function thumb(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    drawThumbScene(ctx);
  }

  return { mount, thumb, LEVELS, PLAYS };
})();
