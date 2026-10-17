/* =========================================================
   progress.js: XP, levels, streaks, daily goal, trophies.

   Design rules (from the research notes):
   - XP is never taken away. Hints and solutions cost nothing.
   - Missing a day uses a Bye Week token before a streak resets.
   - Every reward has a short, kind message.
   ========================================================= */
const Progress = (() => {
  const TITLES = ["Walk-On", "Practice Squad", "Special Teams", "Backup", "Rotation Player", "Starter",
    "Team Captain", "Pro Bowler", "All-Pro", "MVP", "Champion", "Hall of Famer", "GOAT"];
  const MAX_BYES = 3;

  /** Total XP needed to reach level n. L2 = 50, L3 = 150, L4 = 300 ... */
  const xpFor = (n) => 25 * n * (n - 1);

  function levelInfo(xp) {
    let level = 1;
    while (xpFor(level + 1) <= xp) level++;
    const floor = xpFor(level);
    const next = xpFor(level + 1);
    return {
      level,
      title: TITLES[Math.min(level, TITLES.length) - 1],
      into: xp - floor,
      need: next - floor,
      pct: (xp - floor) / (next - floor),
      next,
    };
  }

  function addXP(amount, reason = "") {
    if (!amount) return;
    const before = levelInfo(Store.get().xp).level;
    Store.update((s) => { s.xp += amount; }, { reason: "xp" });
    Bus.emit("xp:gain", { amount, reason });
    const info = levelInfo(Store.get().xp);
    if (info.level > before) {
      Sfx.play("levelup");
      Bus.emit("level:up", info);
      // A toast instead of a pop-up box, so it never interrupts what you're doing.
      UI.toast(`Level up! You're now Level ${info.level}: ${info.title}.`, { icon: "star", kind: "gold", ms: 6000 });
      UI.celebrate("big");
      checkAll();
    }
  }

  /* ---------- Streaks and bye weeks ---------- */
  function reconcile() {
    const today = U.dayKey();
    const st = Store.get();
    const s = st.streak;
    if (!s.lastDay || s.current === 0) return;
    const gap = U.daysBetween(s.lastDay, today);
    if (gap <= 1) return;
    const missed = gap - 1;
    if (s.byes >= missed) {
      Store.update((state) => {
        const k = state.streak;
        for (let d = 1; d <= missed; d++) k.byeDays.push(U.addDays(k.lastDay, d));
        k.byeDays = k.byeDays.slice(-60);
        k.byes -= missed;
        k.lastDay = U.addDays(today, -1);
      }, { reason: "streak" });
      setTimeout(() => {
        UI.toast(`Bye Week used: your ${U.plural(s.current, "day")} streak is safe. Rest counts.`, { icon: "shield", kind: "info", ms: 6000 });
        award("rest");
      }, 1200);
    } else {
      const lost = s.current;
      Store.update((state) => { state.streak.current = 0; }, { reason: "streak" });
      if (lost >= 2) {
        setTimeout(() => UI.toast(`New week, fresh start. Your best streak (${s.best} days) is saved.`, { icon: "calendar", kind: "info", ms: 6000 }), 1200);
      }
    }
  }

  function recordActivity() {
    reconcile();
    const today = U.dayKey();
    let earnedBye = false;
    Store.update((st) => {
      const s = st.streak;
      if (s.lastDay !== today) {
        s.current = s.lastDay && U.daysBetween(s.lastDay, today) === 1 ? s.current + 1 : 1;
        s.lastDay = today;
        s.best = Math.max(s.best, s.current);
        if (s.current % 7 === 0 && s.byes < MAX_BYES) { s.byes++; earnedBye = true; }
      }
      s.days[today] = (s.days[today] || 0) + 1;
      // keep the history small
      const keys = Object.keys(s.days).sort();
      while (keys.length > 120) delete s.days[keys.shift()];
    }, { reason: "streak" });
    if (earnedBye) setTimeout(() => UI.toast("7-day streak! You earned a Bye Week token.", { icon: "shield", kind: "gold", ms: 5000 }), 800);
    Bus.emit("streak:change");
  }

  /** The last 7 days, for the week row on Home. */
  function week() {
    const s = Store.get().streak;
    const today = U.dayKey();
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const key = U.addDays(today, -i);
      const d = U.parseDayKey(key);
      out.push({
        key,
        label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
        active: !!s.days[key],
        bye: s.byeDays.includes(key),
        today: key === today,
      });
    }
    return out;
  }

  function doneToday() { return !!Store.get().streak.days[U.dayKey()]; }

  /* ---------- Daily goal ---------- */
  function dailyStatus() {
    const st = Store.get();
    const today = U.dayKey();
    const goal = Settings.get("dailyGoal");
    const count = st.daily.day === today ? st.daily.lessons : 0;
    return { goal, count, met: count >= goal };
  }

  function countDaily() {
    const today = U.dayKey();
    let met = false;
    Store.update((st) => {
      if (st.daily.day !== today) st.daily = { day: today, lessons: 0, goalMet: false };
      st.daily.lessons++;
      if (!st.daily.goalMet && st.daily.lessons >= Settings.get("dailyGoal")) { st.daily.goalMet = true; met = true; }
    }, { reason: "daily" });
    if (Store.get().daily.lessons >= 3) award("hat-trick");
    if (met) {
      setTimeout(() => {
        Sfx.play("good");
        UI.toast("Daily goal met! +10 XP. Anything more is a bonus.", { icon: "target", kind: "gold", ms: 5000 });
        addXP(10, "Daily goal");
        award("game-plan");
      }, 900);
    }
    Bus.emit("daily:change");
  }

  /* ---------- Lessons ---------- */
  function completeLesson(lesson, meta = {}) {
    const st = Store.get();
    const prev = st.lessons[lesson.id];
    const first = !prev || prev.status !== "done";
    Store.update((s) => {
      s.lessons[lesson.id] = Object.assign({}, prev, {
        status: "done",
        at: Date.now(),
        runs: meta.runs || (prev && prev.runs) || 0,
        hints: meta.hints || 0,
        firstTry: first ? !!meta.firstTry : (prev && prev.firstTry),
      });
      if (first) s.stats.lessonsDone++;
    }, { reason: "lesson" });
    if (first) {
      addXP(lesson.xp, lesson.title);
      recordActivity();
      countDaily();
      if (meta.firstTry && (lesson.type === "code" || lesson.type === "debug" || lesson.type === "page")) award("clean-pocket");
      if ((meta.runs || 0) >= 4) award("comeback-kid");
      if (lesson.card && typeof Playbook !== "undefined") Playbook.unlock(lesson.id);
    }
    checkAll();
    Bus.emit("lesson:complete", { lesson, first });
    return first;
  }

  function skipLesson(lesson) {
    if (Curriculum.isDone(lesson.id)) return;
    Store.update((s) => {
      s.lessons[lesson.id] = Object.assign({}, s.lessons[lesson.id], { status: "skipped", at: Date.now() });
    }, { reason: "lesson" });
    Bus.emit("lesson:skip", { lesson });
  }

  /* ---------- Trophies ---------- */
  function award(id) {
    const a = Achievements.find((x) => x.id === id);
    if (!a || Store.get().achievements[id]) return false;
    Store.update((s) => { s.achievements[id] = Date.now(); }, { reason: "trophy" });
    setTimeout(() => {
      Sfx.play("trophy");
      UI.toast(`Trophy: ${a.name}${a.xp ? ` (+${a.xp} XP)` : ""}`, { icon: "trophy", kind: "gold", ms: 5000 });
    }, 400);
    if (a.xp) addXP(a.xp, "Trophy: " + a.name);
    Bus.emit("achievement", a);
    return true;
  }

  let checking = false;
  function checkAll() {
    if (checking) return;
    checking = true;
    try {
      const st = Store.get();
      for (const a of Achievements) {
        if (!a.check || st.achievements[a.id]) continue;
        let ok = false;
        try { ok = a.check(st); } catch (e) { ok = false; }
        if (ok) award(a.id);
      }
    } finally {
      checking = false;
    }
  }

  /* ---------- Arcade ---------- */
  function gameResult(gameId, data = {}) {
    const today = U.dayKey();
    let firstToday = false;
    Store.update((s) => {
      const g = s.games[gameId] || (s.games[gameId] = { plays: 0, best: 0, lastDay: null });
      g.plays++;
      if (typeof data.score === "number" && data.score > (g.best || 0)) g.best = data.score;
      for (const [k, v] of Object.entries(data.records || {})) {
        if (typeof v === "number" && v > (g[k] || 0)) g[k] = v;
      }
      if (g.lastDay !== today) { g.lastDay = today; firstToday = true; }
      s.stats.gamesPlayed++;
    }, { reason: "game" });
    if (firstToday) addXP(5, "Played " + gameId);
    checkAll();
  }

  return {
    levelInfo, xpFor, addXP, reconcile, recordActivity, week, doneToday,
    dailyStatus, completeLesson, skipLesson, award, checkAll, gameResult,
  };
})();
