/* =========================================================
   shell.js: the top bar and the side navigation.
   ========================================================= */
const Shell = (() => {
  const { h } = U;

  const NAV = [
    { href: "#/home", label: "Home", icon: "home", match: /^\/home/ },
    { href: "#/learn", label: "Learn", icon: "learn", match: /^\/(learn|lesson)/ },
    { href: "#/practice", label: "Practice Field", icon: "code", match: /^\/practice/ },
    { href: "#/play", label: "Play", icon: "gamepad", match: /^\/play/ },
    { href: "#/playbook", label: "Playbook", icon: "playbook", match: /^\/playbook/ },
    { href: "#/football", label: "Football 101", icon: "football", match: /^\/football/ },
    { href: "#/trophies", label: "Trophies", icon: "trophy", match: /^\/trophies/ },
    { href: "#/settings", label: "Settings", icon: "settings", match: /^\/settings/ },
  ];

  function brandMark() {
    const span = h("span", { class: "brand-mark", "aria-hidden": "true" });
    span.innerHTML = `<svg viewBox="0 0 64 64" width="24" height="24"><path d="M14 46c-4-12 6-28 34-30 4 12-6 28-34 30z" fill="#69BE28"/><path d="M24 38l14-14M27 31l4 4M31 27l4 4" stroke="#002244" stroke-width="3.2" stroke-linecap="round"/></svg>`;
    return span;
  }

  function renderNav() {
    const nav = document.getElementById("sidenav");
    U.clear(nav);
    const path = Router.current() || "/home";
    NAV.forEach((item, i) => {
      if (i === 4 || i === 7) nav.append(h("div", { class: "nav-sep", role: "presentation" }));
      const current = item.match.test(path);
      const link = h("a", { class: "nav-link", href: item.href, "aria-current": current ? "page" : null },
        Icons.el(item.icon), h("span", { class: "nav-text" }, item.label));
      if (item.label === "Learn") {
        const skipped = Curriculum.skippedList().length;
        if (skipped) link.append(h("span", { class: "nav-badge", title: `${skipped} lessons to come back to` }, String(skipped)));
      }
      nav.append(link);
    });
    nav.append(h("div", { class: "nav-foot" }, "Made with JavaScript.", h("br"), "Every game here is code you can learn."));
  }

  let timerChip, padBtn, notesBtn, focusBtn;

  function renderTop() {
    const top = document.getElementById("topbar");
    U.clear(top);
    const st = Store.get();
    const info = Progress.levelInfo(st.xp);

    const level = h("a", { class: "level-chip", href: "#/trophies", title: `Level ${info.level}: ${info.title}. ${info.into} of ${info.need} XP to the next level.` },
      h("span", { class: "level-num" }, String(info.level)),
      h("span", { class: "level-text" },
        h("span", { class: "level-title" }, info.title),
        h("span", { class: "xp-bar", "aria-hidden": "true" }, h("i", { style: { width: Math.round(info.pct * 100) + "%" } })),
        h("span", { class: "xp-label" }, `${st.xp} XP · ${info.need - info.into} to next`)));

    const stats = h("div", { class: "tb-stats" }, level);

    if (Settings.get("showStreaks")) {
      const s = st.streak;
      const today = Progress.doneToday();
      stats.append(h("a", {
        class: "stat-chip streak tb-hide-small" + (today ? " done" : ""), href: "#/home",
        title: `${s.current}-day streak. ${today ? "Today is done." : "Finish one lesson today to keep it going."} Bye Week tokens: ${s.byes}.`,
      }, Icons.el("flame", { size: 18 }), String(s.current), h("span", { class: "muted" }, today ? "today ✓" : "days"),
      s.byes ? h("span", { class: "muted", "aria-label": `${s.byes} bye week tokens` }, Icons.el("shield", { size: 15 }), String(s.byes)) : null));
    }

    const d = Progress.dailyStatus();
    stats.append(h("a", {
      class: "stat-chip goal tb-hide-small" + (d.met ? " done" : ""), href: "#/home",
      title: `Daily goal: ${d.count} of ${d.goal} lessons today.`,
    }, Icons.el("target", { size: 18 }), `${Math.min(d.count, d.goal)}/${d.goal}`, h("span", { class: "muted" }, "today")));

    timerChip = h("button", { class: "timer-chip tb-hide-focus", type: "button", onclick: () => QuarterTimer.chooser() });
    paintTimer();

    notesBtn = UI.iconButton("note", "Sideline Notes (Alt+N)", () => SidelineNotes.open());
    if (Store.get().notes.some((n) => !n.done)) notesBtn.append(h("span", { class: "dot", "aria-hidden": "true" }));

    padBtn = UI.iconButton("gamepad", "Controller", showPadInfo, { cls: Pads.hasPad() ? "pad-chip" : "" });
    padBtn.setAttribute("aria-label", Pads.hasPad() ? "Controller connected. Show details." : "No controller yet. How to connect.");

    const inLesson = document.documentElement.classList.contains("in-lesson");
    focusBtn = inLesson ? UI.iconButton(Settings.get("focusMode") ? "unfocus" : "focus",
      Settings.get("focusMode") ? "Leave focus mode" : "Focus mode (hide menus)",
      () => { Settings.set("focusMode", !Settings.get("focusMode")); renderTop(); },
      { pressed: !!Settings.get("focusMode") }) : null;

    top.append(
      h("a", { class: "brand tb-hide-focus", href: "#/home", "aria-label": "CodeHawks home" }, brandMark(), h("span", { class: "brand-name" }, "Code", h("span", null, "Hawks"))),
      stats,
      h("div", { class: "tb-spacer" }),
      h("div", { class: "tb-tools" }, timerChip, focusBtn, notesBtn, padBtn));
  }

  function paintTimer() {
    if (!timerChip) return;
    U.clear(timerChip);
    const t = QuarterTimer.state();
    timerChip.className = "timer-chip tb-hide-focus";
    if (!t) {
      timerChip.append(Icons.el("clock", { size: 18 }), h("span", { class: "tb-hide-small" }, "Start a quarter"));
      timerChip.setAttribute("aria-label", "Start a focus timer");
      return;
    }
    const left = QuarterTimer.remaining();
    const total = t.minutes * 60000;
    if (t.mode === "break") timerChip.classList.add("break");
    if (t.mode === "quarter" && left <= 120000) timerChip.classList.add("warning");
    timerChip.append(Icons.el(t.mode === "break" ? "coffee" : "clock", { size: 18 }),
      h("span", { class: "tbar", "aria-hidden": "true" }, h("i", { style: { width: Math.round((left / total) * 100) + "%" } })),
      h("span", null, U.formatClock(left / 1000)));
    timerChip.setAttribute("aria-label", `${t.mode === "break" ? "Halftime break" : "Quarter"}: ${Math.ceil(left / 60000)} minutes left`);
  }

  function showPadInfo() {
    const pads = Pads.connected();
    const secure = Pads.secure();
    const body = h("div", { class: "stack" });
    if (pads.length) {
      body.append(MD.el(`**Connected:** ${pads.map((p) => U.escapeHtml(p.id)).join(", ")}`));
      body.append(MD.el(`Buttons show as **${{ xbox: "Xbox (A B X Y)", playstation: "PlayStation (✕ ○ □ △)", nintendo: "Nintendo (B A Y X)" }[Pads.family()]}**. You can change this in Settings.`));
    } else {
      body.append(MD.el("No controller found yet.\n\n1. Plug in your controller (USB or Bluetooth).\n2. **Press any button on it.** Browsers hide controllers until you press a button. This protects your privacy.\n3. This icon turns green when it's ready."));
      if (!secure) body.append(h("div", { class: "callout warn" }, Icons.el("warning"), MD.el("This page isn't a secure page, so the browser may block controllers. Start CodeHawks with **start.bat** (it opens `http://localhost`), and controllers will work.")));
      if (!Pads.supported()) body.append(h("div", { class: "callout warn" }, Icons.el("warning"), MD.el("This browser doesn't support controllers. Try Chrome or Edge.")));
    }
    body.append(h("div", { class: "kbd-list" },
      UI.padGlyph("a"), h("span", null, "Select / Hike / Throw"),
      UI.padGlyph("b"), h("span", null, "Back"),
      h("span", null, UI.padGlyph("lb"), " ", UI.padGlyph("rb")), h("span", null, "Switch sections (Home, Learn, Play...)"),
      UI.padGlyph("start"), h("span", null, "Jump to the menu, or pause a game"),
      h("span", { class: "pill" }, "D-pad"), h("span", null, "Move between buttons"),
      h("span", { class: "pill" }, "Right stick"), h("span", null, "Scroll")));
    UI.modal({ title: pads.length ? "Controller ready" : "Connect a controller", body, actions: [{ label: "Got it", primary: true }] });
  }

  function init() {
    renderTop();
    renderNav();
    Bus.on("route:change", () => { renderNav(); renderTop(); });
    Bus.on("store:change", (reason) => { if (["xp", "streak", "daily", "settings", "import", "reset", "lesson", "notes"].includes(reason)) { renderTop(); renderNav(); } });
    Bus.on("timer:tick", paintTimer);
    Bus.on("timer:change", paintTimer);
    Bus.on("pad:connected", (p) => {
      renderTop();
      UI.toast(`Controller connected (${{ xbox: "Xbox style", playstation: "PlayStation", nintendo: "Nintendo" }[p.family] || "ready"}). Use the D-pad to move around.`, { icon: "gamepad", kind: "info" });
    });
    Bus.on("pad:disconnected", () => { renderTop(); UI.toast("Controller disconnected.", { icon: "gamepad", kind: "warn" }); });
    Bus.on("xp:gain", ({ amount }) => { if (amount >= 5) Sfx.play("xp"); });
  }

  return { init, renderTop, renderNav };
})();
