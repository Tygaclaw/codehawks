/* =========================================================
   home.js: the Home screen.
   One clear next step (the big Continue button), then a
   quick look at today, your Build, and things to revisit.
   ========================================================= */
const HomeView = (() => {
  const { h } = U;

  function greeting() {
    const hr = new Date().getHours();
    const part = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
    const name = Store.get().profile.name;
    return name ? `${part}, ${name}` : part;
  }

  function continueCard() {
    const lesson = Curriculum.current();
    if (!lesson) {
      return h("section", { class: "continue-card" },
        h("p", { class: "eyebrow" }, "ALL LESSONS DONE"),
        h("h2", null, "You finished the whole season. Hall of Fame."),
        h("p", { class: "muted" }, "Replay lessons, play your build, or start your own project with the Playbook as your guide."),
        h("div", { class: "row" },
          h("a", { class: "btn btn-primary btn-big", href: "#/play", "data-pad-default": "" }, Icons.el("gamepad"), "Play your build"),
          h("a", { class: "btn", href: "#/playbook" }, "Open the Playbook")));
    }
    const ch = Curriculum.chapter(lesson.chapterId);
    const status = Curriculum.status(lesson.id);
    return h("section", { class: "continue-card", "aria-label": "Up next" },
      h("p", { class: "eyebrow" }, `UP NEXT · CHAPTER ${ch.number}: ${ch.title.toUpperCase()}`),
      h("h2", null, lesson.title),
      h("div", { class: "mission-line" }, Icons.el("target"), h("div", null, h("strong", null, "Mission: "), lesson.mission)),
      h("div", { class: "continue-meta" },
        UI.lessonTypePill(lesson.type),
        h("span", { class: "pill blue" }, Icons.el("clock", { size: 14 }), `about ${lesson.minutes} min`),
        h("span", { class: "pill green" }, `+${lesson.xp} XP`),
        status === "skipped" ? h("span", { class: "pill warn" }, "You skipped this earlier") : null,
        lesson.slot ? h("span", { class: "pill purple" }, Icons.el("gamepad", { size: 14 }), "Powers your game") : null),
      h("div", { class: "row" },
        h("a", { class: "btn btn-primary btn-big", href: "#/lesson/" + lesson.id, "data-pad-default": "" }, Icons.el("run", { size: 18 }), Store.get().stats.lessonsDone ? "Continue" : "Start your first lesson"),
        h("a", { class: "btn", href: "#/learn/" + ch.id }, "See this chapter")));
  }

  function todayCard() {
    const d = Progress.dailyStatus();
    const s = Store.get().streak;
    const card = h("section", { class: "card", "aria-label": "Today" },
      h("div", { class: "row row-between" },
        h("div", null, h("h3", { class: "mb-0" }, "Today"), h("p", { class: "muted small mb-0" }, d.met ? "Daily goal met. Everything else is a bonus." : `Goal: ${U.plural(d.goal, "lesson")}. Small is fine.`)),
        UI.ring(d.count / d.goal, `${Math.min(d.count, d.goal)}/${d.goal} lessons today`, 64)));
    if (Settings.get("showStreaks")) {
      card.append(
        h("div", { class: "row mt-2 small" },
          Icons.el("flame", { size: 18, class: "streak-flame" }), h("strong", null, U.plural(s.current, "day")), h("span", { class: "muted" }, "in a row"),
          h("span", { class: "grow" }),
          h("span", { class: "pill purple", title: "Bye Week tokens protect your streak if you miss a day." }, Icons.el("shield", { size: 14 }), `${s.byes} bye ${s.byes === 1 ? "week" : "weeks"}`)),
        h("div", { class: "week-row", role: "list", "aria-label": "Last 7 days" },
          Progress.week().map((day) => h("div", { class: "week-day", role: "listitem", "aria-label": `${day.label}: ${day.active ? "coded" : day.bye ? "bye week" : "no activity"}` },
            h("div", { class: "week-dot" + (day.active ? " on" : day.bye ? " bye" : "") + (day.today ? " today" : "") },
              day.active ? Icons.el("check", { size: 16 }) : day.bye ? Icons.el("shield", { size: 14 }) : null),
            day.label))));
    }
    card.append(h("div", { class: "row mt-2" },
      h("button", { class: "btn btn-small", type: "button", onclick: () => QuarterTimer.chooser() }, Icons.el("clock", { size: 16 }), QuarterTimer.state() ? "Timer running" : "Start a quarter"),
      h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => SidelineNotes.open() }, Icons.el("note", { size: 16 }), "Sideline Notes")));
    return card;
  }

  function buildCard() {
    const mine = Slots.mineCount();
    const total = Slots.total();
    return h("section", { class: "card" },
      h("h3", null, "Your Build"),
      h("div", { class: "build-meter" },
        h("div", { class: "big" }, `${mine}`, h("span", { class: "muted small" }, ` / ${total}`)),
        h("div", { class: "muted small" }, mine === 0
          ? "Game systems run on your code. Finish lessons marked \"Powers your game\" to take over from the coach."
          : `game systems in Gridiron Drive run on code you wrote.`)),
      h("div", { class: "progress thin mt-1", "aria-hidden": "true" }, h("i", { style: { width: Math.round((mine / total) * 100) + "%" } })),
      h("div", { class: "row mt-2" }, h("a", { class: "btn btn-small", href: "#/play/drive" }, Icons.el("gamepad", { size: 16 }), "Play Gridiron Drive")));
  }

  function revisitCard() {
    const skipped = Curriculum.skippedList();
    const today = U.dayKey();
    const done = Curriculum.all().filter((l) => {
      const rec = Store.get().lessons[l.id];
      return rec && rec.status === "done" && U.dayKey(new Date(rec.at)) === today;
    });
    const card = h("section", { class: "card" });
    if (skipped.length) {
      card.append(h("h3", null, "Come back to"),
        h("p", { class: "muted small" }, "Lessons you punted on. No rush."),
        h("ul", { class: "highlight-list" }, skipped.slice(0, 4).map((l) =>
          h("li", null, Icons.el("skip", { size: 16 }), h("a", { href: "#/lesson/" + l.id }, l.title)))));
    } else {
      card.append(h("h3", null, "Today's highlights"));
      if (done.length) {
        card.append(h("ul", { class: "highlight-list" }, done.slice(-5).map((l) =>
          h("li", null, Icons.el("check", { size: 16 }), h("span", null, l.title)))));
      } else {
        card.append(h("p", { class: "muted small" }, "What you finish today shows up here, like a highlight reel."));
      }
    }
    return card;
  }

  function arcadeCard() {
    const next = Arcade.games().find((g) => !Arcade.isUnlocked(g));
    return h("section", { class: "card" },
      h("h3", null, "Arcade"),
      next
        ? h("p", { class: "muted small" }, `Next unlock: `, h("strong", null, next.title), `. ${next.unlockText}.`)
        : h("p", { class: "muted small" }, "Every game is unlocked. Go set some records."),
      h("div", { class: "row" }, h("a", { class: "btn btn-small", href: "#/play" }, Icons.el("gamepad", { size: 16 }), "Open the arcade")));
  }

  function render(params, main) {
    const lesson = Curriculum.current();
    const ch = lesson ? Curriculum.chapter(lesson.chapterId) : null;
    const page = h("div", { class: "page" },
      h("div", { class: "page-head" },
        h("div", { class: "grow" }, h("h1", null, greeting()), h("p", { class: "sub" }, "One play at a time."))),
      h("div", { class: "hero" }, continueCard(), todayCard()),
      ch ? h("section", { class: "card mb-0", "aria-label": "Chapter progress" },
        h("div", { class: "row row-between" },
          h("div", null, h("div", { class: "eyebrow" }, `CHAPTER ${ch.number} DRIVE`), h("strong", null, ch.title), h("span", { class: "muted" }, ` · ${ch.plain}`)),
          h("span", { class: "pill" }, `${Curriculum.chapterProgress(ch.id).done} / ${ch.lessons.length} plays`)),
        h("div", { class: "mt-1" }, UI.driveChart(ch))) : null,
      h("div", { class: "grid grid-3 mt-2" }, buildCard(), revisitCard(), arcadeCard()));
    main.append(page);
  }

  return { render };
})();
