/* =========================================================
   store.js: saves your progress in the browser (localStorage).

   Everything the app remembers lives in one object called
   "state". It is saved as JSON text under one key.
   If saving is not possible (some private windows block it),
   the app still works and shows a warning.
   ========================================================= */
const Store = (() => {
  const KEY = "codehawks.save.v1";
  const VERSION = 1;

  function defaults() {
    return {
      version: VERSION,
      createdAt: Date.now(),
      profile: { name: "", team: "Hawks", abbr: "HWK", colors: "hawks" },
      onboarded: false,
      xp: 0,
      lessons: {},       // lessonId -> { status: "done" | "skipped", at, runs, hints, firstTry }
      drafts: {},        // lessonId -> code you were writing
      slots: {},         // slotId -> { code, lessonId, enabled, at }
      streak: { current: 0, best: 0, lastDay: null, byes: 1, byeDays: [], days: {} },
      daily: { day: null, lessons: 0, goalMet: false },
      achievements: {},  // id -> timestamp
      games: {},         // gameId -> { best, plays, ... }
      notes: [],         // sideline notes
      settings: {},
      stats: { runs: 0, passes: 0, lessonsDone: 0, minutesFocused: 0, quarters: 0, gamesPlayed: 0 },
      playbookSeen: {},
      practice: { projects: [], currentId: null, lastRunDay: null },
      lastLesson: null,
    };
  }

  let available = true;
  let state = load();

  function load() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(KEY);
    } catch (err) {
      available = false;
    }
    const base = defaults();
    if (!raw) return base;
    try {
      const saved = JSON.parse(raw);
      return migrate(U.deepMerge(base, saved));
    } catch (err) {
      console.warn("[Store] Save data was unreadable. Starting fresh, keeping a backup.", err);
      try { window.localStorage.setItem(KEY + ".broken-" + Date.now(), raw); } catch (e) { /* ignore */ }
      return base;
    }
  }

  function migrate(s) {
    // Future versions of the save format get upgraded here.
    s.version = VERSION;
    return s;
  }

  function writeNow() {
    if (!available) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      available = false;
      Bus.emit("store:unavailable", err);
    }
  }

  const writeSoon = U.debounce(writeNow, 300);

  function get() { return state; }

  /** Change state inside fn, then save. */
  function update(fn, opts = {}) {
    fn(state);
    if (opts.immediate) writeNow(); else writeSoon();
    Bus.emit("store:change", opts.reason || null);
  }

  function exportJSON() {
    return JSON.stringify({ app: "CodeHawks", exportedAt: new Date().toISOString(), save: state }, null, 2);
  }

  function importJSON(text) {
    const data = JSON.parse(text);
    const save = data && data.save ? data.save : data;
    if (!save || typeof save !== "object" || !("xp" in save) || !("lessons" in save)) {
      throw new Error("That file does not look like a CodeHawks backup.");
    }
    state = migrate(U.deepMerge(defaults(), save));
    writeNow();
    Bus.emit("store:change", "import");
  }

  function reset() {
    state = defaults();
    writeNow();
    Bus.emit("store:change", "reset");
  }

  window.addEventListener("beforeunload", () => writeSoon.flush && writeNow());
  document.addEventListener("visibilitychange", () => { if (document.hidden) writeNow(); });

  return {
    get, update, exportJSON, importJSON, reset,
    save: writeNow,
    get available() { return available; },
  };
})();
