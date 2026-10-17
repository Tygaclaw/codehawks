/* =========================================================
   focus.js: tools for focus and time.

   Quarter Timer: an optional focus session (10-25 min).
     - a visible bar shows time left (time you can see)
     - a "two-minute warning" before it ends (no surprises)
     - then halftime: a short break, or keep going, your call
   Sideline Notes: park a distracting thought in one click,
     then get back to the play.
   ========================================================= */
const QuarterTimer = (() => {
  let tick = null;

  function state() {
    return Store.get().timer || null;
  }

  function save(t) {
    Store.update((s) => { s.timer = t; }, { reason: "timer" });
    Bus.emit("timer:change", t);
  }

  function start(minutes = Settings.get("quarterMinutes")) {
    save({ mode: "quarter", minutes, endsAt: Date.now() + minutes * 60000, startedAt: Date.now(), warned: false, lessonsAtStart: Store.get().stats.lessonsDone });
    Sfx.play("whistle");
    UI.toast(`Quarter started: ${minutes} minutes. You can stop it any time.`, { icon: "clock", kind: "info" });
    run();
  }

  function startBreak(minutes = Settings.get("breakMinutes")) {
    save({ mode: "break", minutes, endsAt: Date.now() + minutes * 60000, startedAt: Date.now(), warned: true });
    run();
  }

  function stop() {
    save(null);
    clearInterval(tick);
    tick = null;
  }

  function remaining() {
    const t = state();
    return t ? Math.max(0, t.endsAt - Date.now()) : 0;
  }

  function run() {
    clearInterval(tick);
    tick = setInterval(update, 1000);
    update();
  }

  function update() {
    const t = state();
    if (!t) { clearInterval(tick); tick = null; return; }
    const left = remaining();
    if (t.mode === "quarter" && !t.warned && left <= 120000 && t.minutes >= 5 && Settings.get("twoMinuteWarning")) {
      t.warned = true;
      save(t);
      Sfx.play("warning");
      UI.toast("Two-minute warning: about 2 minutes left in this quarter. Good time to finish your current step.", { icon: "clock", kind: "info", ms: 7000 });
    }
    if (left <= 0) {
      clearInterval(tick);
      tick = null;
      if (t.mode === "quarter") endQuarter(t);
      else endBreak();
      return;
    }
    Bus.emit("timer:tick", { mode: t.mode, left, total: t.minutes * 60000 });
  }

  function endQuarter(t) {
    save(null);
    Sfx.play("bell");
    const done = Store.get().stats.lessonsDone - (t.lessonsAtStart || 0);
    Store.update((s) => { s.stats.quarters++; s.stats.minutesFocused += t.minutes; }, { reason: "timer" });
    Progress.recordActivity();
    Progress.award("full-quarter");
    UI.modal({
      title: "End of the quarter!",
      body: `You focused for **${t.minutes} minutes**${done > 0 ? ` and finished **${U.plural(done, "lesson")}**` : ""}. Nice work.\n\nWhat's next? It's your call.`,
      actions: [
        { label: `Halftime: ${Settings.get("breakMinutes")} min break`, icon: "coffee", primary: true, onClick: () => startBreak() },
        { label: "Play a game", icon: "gamepad", onClick: () => Router.go("/play") },
        { label: "Keep going", icon: "clock", onClick: () => start(t.minutes) },
        { label: "Done for now", ghost: true },
      ],
    });
  }

  function endBreak() {
    save(null);
    Sfx.play("whistle");
    UI.modal({
      title: "Halftime is over",
      body: "Ready for the next quarter? No pressure. You can also just keep browsing.",
      actions: [
        { label: "Start next quarter", primary: true, onClick: () => start() },
        { label: "Not now", ghost: true },
      ],
    });
  }

  function chooser() {
    const t = state();
    if (t) {
      UI.modal({
        title: t.mode === "quarter" ? "Quarter in progress" : "Halftime break",
        body: `About **${Math.ceil(remaining() / 60000)} min** left.`,
        actions: [
          { label: "Keep it running", primary: true },
          { label: "Stop timer", onClick: () => stop() },
        ],
      });
      return;
    }
    const pick = (m) => () => { Settings.set("quarterMinutes", m); start(m); };
    UI.modal({
      title: "Start a quarter",
      body: "A quarter is a focus session. A bar at the top shows the time left, and you'll get a two-minute warning before it ends. You can stop any time.",
      actions: [
        { label: "10 min", onClick: pick(10) },
        { label: "15 min", primary: Settings.get("quarterMinutes") === 15, onClick: pick(15) },
        { label: "20 min", onClick: pick(20) },
        { label: "25 min", onClick: pick(25) },
      ],
    });
  }

  function resume() { if (state()) run(); }

  return { start, startBreak, stop, remaining, state, chooser, resume };
})();

const SidelineNotes = (() => {
  function open() {
    const list = U.h("div");
    const input = U.h("textarea", { class: "text-input", rows: 3, placeholder: "What's on your mind? Park it here.", "aria-label": "New note" });
    const save = () => {
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      Store.update((s) => { s.notes.unshift({ id: U.uid("n"), text, at: Date.now(), done: false }); }, { reason: "notes" });
      input.value = "";
      Sfx.play("pop");
      UI.toast("Parked. Back to the play.", { icon: "note" });
      Progress.award("clear-head");
      render();
      Bus.emit("notes:change");
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey || !e.shiftKey)) { e.preventDefault(); save(); }
    });

    function render() {
      U.clear(list);
      const notes = Store.get().notes;
      if (!notes.length) {
        list.append(U.h("p", { class: "muted small" }, "Nothing parked yet. When a thought pops up while you code, write it here so your brain can let go of it."));
        return;
      }
      for (const n of notes) {
        const row = U.h("div", { class: "note-item" + (n.done ? " done" : "") },
          U.h("div", null,
            U.h("div", { class: "note-text" }, n.text),
            U.h("div", { class: "note-time" }, U.timeAgo(n.at))),
          U.h("div", { class: "row" },
            UI.iconButton(n.done ? "reset" : "check", n.done ? "Mark as not done" : "Mark as done", () => {
              Store.update((s) => { const x = s.notes.find((y) => y.id === n.id); if (x) x.done = !x.done; }, { reason: "notes" });
              render();
            }),
            UI.iconButton("trash", "Delete note", () => {
              Store.update((s) => { s.notes = s.notes.filter((y) => y.id !== n.id); }, { reason: "notes" });
              render();
              Bus.emit("notes:change");
            })));
        list.append(row);
      }
    }

    render();
    UI.drawer({
      title: "Sideline Notes",
      icon: "note",
      body: U.h("div", { class: "stack" },
        U.h("p", { class: "muted small mb-0" }, "Write down distracting thoughts so you can come back to them later. Press Enter to save."),
        input,
        U.h("div", { class: "row" }, U.h("button", { class: "btn btn-primary", type: "button", onclick: save }, Icons.el("note", { size: 18 }), "Park it")),
        U.h("div", { class: "divider-label" }, "Parked thoughts"),
        list),
    });
    setTimeout(() => input.focus(), 50);
  }

  document.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "n" || e.key === "N")) { e.preventDefault(); open(); }
  });

  return { open };
})();
