/* =========================================================
   slots.js: "Your Build". Each slot is one game system in
   Gridiron Drive. The coach's code runs it at first. When
   you pass the lesson for that slot, YOUR function runs it.

   Safety net: if your function throws an error or returns
   something the game can't use, the coach's version takes
   over for the rest of that game and you get a note saying
   what happened. Your game never crashes because of it.
   ========================================================= */
const Slots = (() => {
  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const isVec = (v) => v && typeof v === "object" && isNum(v.x) && isNum(v.y);
  const GRAVITY = 12;

  // The coach's versions. They match the lesson solutions.
  const coach = {
    scoreLine(homeAbbr, homeScore, awayAbbr, awayScore) {
      return `${homeAbbr} ${homeScore} - ${awayScore} ${awayAbbr}`;
    },
    fieldGoalDistance(yardLine) {
      return (100 - yardLine) + 17;
    },
    isTouchdown(x) {
      return x >= 100;
    },
    isFirstDown(yardsGained, yardsToGo) {
      return yardsGained >= yardsToGo;
    },
    pointsFor(play) {
      if (play === "TD") return 6;
      else if (play === "FG") return 3;
      else if (play === "XP") return 1;
      else if (play === "2PT") return 2;
      else if (play === "SAFETY") return 2;
      else return 0;
    },
    downName(down) {
      switch (down) {
        case 1: return "1st";
        case 2: return "2nd";
        case 3: return "3rd";
        case 4: return "4th";
        default: return "";
      }
    },
    yardLineLabel(yardsFromOwnGoal) {
      if (yardsFromOwnGoal < 50) return "OWN " + yardsFromOwnGoal;
      else if (yardsFromOwnGoal === 50) return "50";
      else return "OPP " + (100 - yardsFromOwnGoal);
    },
    nextDown(down, yardsGained, yardsToGo) {
      if (yardsGained >= yardsToGo) return { down: 1, toGo: 10 };
      if (down === 4) return { turnover: true };
      return { down: down + 1, toGo: yardsToGo - yardsGained };
    },
    formatClock(seconds) {
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return minutes + ":" + String(secs).padStart(2, "0");
    },
    clamp(value, min, max) {
      if (value < min) return min;
      if (value > max) return max;
      return value;
    },
    normalize(x, y) {
      const length = Math.sqrt(x * x + y * y);
      if (length === 0) return { x: 0, y: 0 };
      return { x: x / length, y: y / length };
    },
    movePlayer(player, input, dt) {
      return {
        x: player.x + input.x * player.speed * dt,
        y: player.y + input.y * player.speed * dt,
      };
    },
    updateBall(ball, dt) {
      const vz = ball.vz - ball.g * dt;
      return {
        x: ball.x + ball.vx * dt,
        y: ball.y + ball.vy * dt,
        z: ball.z + vz * dt,
        vx: ball.vx,
        vy: ball.vy,
        vz,
        g: ball.g,
      };
    },
    distance(a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      return Math.sqrt(dx * dx + dy * dy);
    },
    leadTarget(receiver, flightTime) {
      return {
        x: receiver.x + receiver.vx * flightTime,
        y: receiver.y + receiver.vy * flightTime,
      };
    },
    isCatchable(ball, receiver) {
      const dx = ball.x - receiver.x;
      const dy = ball.y - receiver.y;
      return ball.z <= 2.5 && Math.sqrt(dx * dx + dy * dy) <= receiver.reach;
    },
    circlesTouch(a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      return Math.sqrt(dx * dx + dy * dy) <= a.r + b.r;
    },
    chase(defender, target, dt) {
      const dx = target.x - defender.x;
      const dy = target.y - defender.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const step = defender.speed * dt;
      if (dist <= step || dist === 0) return { x: target.x, y: target.y };
      return { x: defender.x + (dx / dist) * step, y: defender.y + (dy / dist) * step };
    },
    breaksTackle(power, mashes, roll) {
      const chance = Math.min(power * 0.05 + mashes * 0.04, 0.8);
      return roll < chance;
    },
    nextPlayState(state, event) {
      if (state === "presnap" && event === "snap") return "live";
      if (state === "live" && (event === "tackle" || event === "outOfBounds" || event === "incomplete" || event === "touchdown")) return "dead";
      if (state === "dead" && event === "ready") return "presnap";
      return state;
    },
  };

  // id -> description. lessonId is filled in from the lessons.
  const DEFS = [
    { id: "scoreLine", name: "Scoreboard text", desc: "The score at the top of the screen.", check: (v) => typeof v === "string" && v.length > 0 && v.length <= 40 },
    { id: "fieldGoalDistance", name: "Field goal distance", desc: "How long a field goal kick will be.", check: (v) => isNum(v) && v > 0 && v < 130 },
    { id: "isTouchdown", name: "Touchdown check", desc: "Decides when you've scored.", check: (v) => typeof v === "boolean" },
    { id: "isFirstDown", name: "First down check", desc: "The FIRST DOWN! banner.", check: (v) => typeof v === "boolean" },
    { id: "pointsFor", name: "Scoring", desc: "Points for touchdowns, field goals, and more.", check: (v) => isNum(v) && v >= 0 && v <= 8 },
    { id: "downName", name: "Down names", desc: "Shows 1st, 2nd, 3rd, 4th.", check: (v) => typeof v === "string" && v.length <= 8 },
    { id: "yardLineLabel", name: "Field position", desc: "Shows where the ball is, like OPP 25.", check: (v) => typeof v === "string" && v.length <= 12 },
    { id: "nextDown", name: "Downs and distance", desc: "Moves the chains: next down and yards to go.", check: (v) => v && typeof v === "object" && (v.turnover === true || (Number.isInteger(v.down) && v.down >= 1 && v.down <= 4 && isNum(v.toGo))) },
    { id: "formatClock", name: "Game clock", desc: "Shows the time like 2:05.", check: (v) => typeof v === "string" && v.length <= 8 },
    { id: "clamp", name: "Sidelines", desc: "Keeps players inside the field.", check: (v) => isNum(v) },
    { id: "normalize", name: "Fair diagonal speed", desc: "Keeps diagonal running from being too fast.", check: (v) => isVec(v) && Math.abs(v.x) <= 1.001 && Math.abs(v.y) <= 1.001 },
    { id: "movePlayer", name: "Running", desc: "Moves the ball carrier with your controller.", check: (v, args) => isVec(v) && Math.abs(v.x - args[0].x) < 5 && Math.abs(v.y - args[0].y) < 5 },
    { id: "updateBall", name: "Ball flight", desc: "Gravity and the arc of every pass.", check: (v) => v && ["x", "y", "z", "vx", "vy", "vz"].every((k) => isNum(v[k])) },
    { id: "distance", name: "Distance", desc: "Measures space between players.", check: (v) => isNum(v) && v >= 0 },
    { id: "leadTarget", name: "Leading the receiver", desc: "Throws where the receiver is going.", check: (v) => isVec(v) },
    { id: "isCatchable", name: "Catching", desc: "Decides if a pass can be caught.", check: (v) => typeof v === "boolean" },
    { id: "circlesTouch", name: "Tackle contact", desc: "Detects when a defender reaches you.", check: (v) => typeof v === "boolean" },
    { id: "chase", name: "Defense AI", desc: "How defenders run after the ball.", check: (v, args) => isVec(v) && Math.abs(v.x - args[0].x) < 5 && Math.abs(v.y - args[0].y) < 5 },
    { id: "breaksTackle", name: "Breaking tackles", desc: "Mash the button to escape.", check: (v) => typeof v === "boolean" },
    { id: "nextPlayState", name: "Play state machine", desc: "Moves each play from snap to whistle.", check: (v) => ["presnap", "live", "dead"].includes(v) },
  ];

  function lessonFor(id) {
    return Curriculum.all().find((l) => (Array.isArray(l.slot) ? l.slot.includes(id) : l.slot === id)) || null;
  }

  function list() {
    return DEFS.map((d) => Object.assign({ fn: d.id, lessonId: (lessonFor(d.id) || {}).id || null }, d));
  }

  const saved = (id) => Store.get().slots[id] || null;
  const hasMine = (id) => !!saved(id);
  const isEnabled = (id) => { const s = saved(id); return !!s && s.enabled !== false; };
  const mineCount = () => DEFS.filter((d) => isEnabled(d.id)).length;
  const total = () => DEFS.length;

  function setEnabled(id, on) {
    Store.update((s) => { if (s.slots[id]) s.slots[id].enabled = on; }, { reason: "slots" });
    Bus.emit("slots:change");
  }

  /** Called when a lesson with "slot" passes. */
  function saveFromLesson(lesson, code) {
    const ids = Array.isArray(lesson.slot) ? lesson.slot : [lesson.slot];
    const names = [];
    try {
      for (const id of ids) {
        Runner.compileFunction(code, id, { prefix: lesson.given || "" });
        names.push(id + "()");
      }
    } catch (err) {
      return { ok: false, names, error: err.message };
    }
    Store.update((s) => {
      for (const id of ids) s.slots[id] = { code, lessonId: lesson.id, enabled: true, at: Date.now() };
    }, { reason: "slots" });
    Bus.emit("slots:change");
    Progress.checkAll();
    return { ok: true, names };
  }

  /**
   * Build the set of functions a game uses.
   * useMine: false = all coach code (the "Coach's Build").
   */
  function resolve({ useMine = true, onError = null } = {}) {
    const fns = {};
    const mine = [];
    const errors = [];
    for (const d of DEFS) {
      const fallback = coach[d.id];
      const rec = saved(d.id);
      if (!useMine || !rec || rec.enabled === false) { fns[d.id] = fallback; continue; }
      let compiled = null;
      try {
        const lesson = Curriculum.lesson(rec.lessonId);
        compiled = Runner.compileFunction(rec.code, d.id, { prefix: (lesson && lesson.given) || "" });
      } catch (err) {
        errors.push({ id: d.id, message: err.message });
        fns[d.id] = fallback;
        continue;
      }
      mine.push(d.id);
      let broken = false;
      const { fn, guard } = compiled;
      fns[d.id] = function (...args) {
        if (broken) return fallback(...args);
        try {
          guard.reset();
          const safeArgs = args.map((a) => (a && typeof a === "object" ? Object.assign({}, a) : a));
          const out = fn(...safeArgs);
          if (!d.check(out, args)) {
            throw new Error(`it returned ${Harness.show(out)}, which the game can't use`);
          }
          return out;
        } catch (err) {
          broken = true;
          const message = `Your ${d.id}() had a problem: ${err && err.message ? err.message : err}. The coach's version is covering for now.`;
          errors.push({ id: d.id, message });
          if (onError) onError({ id: d.id, message });
          return fallback(...args);
        }
      };
    }
    return { fns, mine, errors, GRAVITY };
  }

  return { list, hasMine, isEnabled, setEnabled, mineCount, total, saveFromLesson, resolve, coach, GRAVITY, DEFS };
})();
