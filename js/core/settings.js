/* =========================================================
   settings.js: comfort and accessibility settings.
   Settings are stored inside the save file and applied by
   setting CSS variables and data-* attributes on <html>.
   ========================================================= */
const Settings = (() => {
  const DEFAULTS = {
    theme: "night",          // night | day | contrast | calm
    textSize: 18,            // px
    lineHeight: 1.6,
    letterSpacing: 0,        // em
    font: "system",          // system | verdana | atkinson | lexend | opendyslexic
    codeSize: 16,            // px
    motion: "auto",          // auto | reduced | full
    celebrations: "big",     // big | small | off
    sound: true,
    volume: 0.55,
    crowd: true,
    uiSounds: true,
    speechRate: 1,
    voice: "",
    quarterMinutes: 15,
    breakMinutes: 5,
    twoMinuteWarning: true,
    showStreaks: true,
    dailyGoal: 1,
    autoClose: true,
    stuckHelper: true,
    padVibration: true,
    padDeadzone: 0.2,
    padLabels: "auto",       // auto | xbox | playstation | nintendo
    padNav: true,
    focusMode: false,
    gameDifficulty: "college",
  };

  const FONTS = {
    system: { label: "System (default)", stack: "system-ui, -apple-system, \"Segoe UI\", Roboto, Arial, sans-serif" },
    verdana: { label: "Verdana (wide letters)", stack: "Verdana, Tahoma, \"DejaVu Sans\", sans-serif" },
    atkinson: { label: "Atkinson Hyperlegible", stack: "\"Atkinson Hyperlegible Next\", \"Atkinson Hyperlegible\", Verdana, sans-serif", google: "Atkinson+Hyperlegible:wght@400;700" },
    lexend: { label: "Lexend", stack: "Lexend, Verdana, sans-serif", google: "Lexend:wght@400;600;700" },
    opendyslexic: { label: "OpenDyslexic (if installed)", stack: "OpenDyslexic, \"OpenDyslexic3\", Verdana, sans-serif" },
  };

  function all() {
    return Object.assign({}, DEFAULTS, Store.get().settings);
  }

  function get(key) {
    const s = Store.get().settings;
    return key in s ? s[key] : DEFAULTS[key];
  }

  function set(key, value) {
    Store.update((st) => { st.settings[key] = value; }, { reason: "settings" });
    apply();
    Bus.emit("settings:change", { key, value });
  }

  function reducedMotion() {
    const m = get("motion");
    if (m === "reduced") return true;
    if (m === "full") return false;
    return U.prefersReducedMotion();
  }

  let loadedFonts = new Set();
  function ensureFont(fontKey) {
    const f = FONTS[fontKey];
    if (!f || !f.google || loadedFonts.has(fontKey)) return;
    loadedFonts.add(fontKey);
    // Only downloads when you pick this font and you're online.
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${f.google}&display=swap`;
    document.head.appendChild(link);
  }

  function apply() {
    const s = all();
    const root = document.documentElement;
    root.dataset.theme = s.theme;
    root.dataset.motion = reducedMotion() ? "reduced" : "full";
    root.style.setProperty("--text-size", s.textSize + "px");
    root.style.setProperty("--line-height", String(s.lineHeight));
    root.style.setProperty("--letter-spacing", s.letterSpacing + "em");
    root.style.setProperty("--word-spacing", (s.letterSpacing * 2) + "em");
    root.style.setProperty("--code-size", s.codeSize + "px");
    const font = FONTS[s.font] || FONTS.system;
    root.style.setProperty("--font-read", font.stack);
    ensureFont(s.font);
    root.classList.toggle("focus-mode", !!s.focusMode && root.classList.contains("in-lesson"));
  }

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.addEventListener) mq.addEventListener("change", apply);
  }

  return { get, set, all, apply, reducedMotion, DEFAULTS, FONTS };
})();
