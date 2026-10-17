/* =========================================================
   learn.js: the list of chapters, and each chapter's page.
   Every chapter is open. The order is a recommendation,
   not a lock, so you can follow your curiosity.
   ========================================================= */
const LearnView = (() => {
  const { h } = U;

  function chapterButton(ch) {
    const p = Curriculum.chapterProgress(ch.id);
    const label = p.done === p.total ? "Review" : p.done > 0 || p.skipped > 0 ? "Continue" : "Start";
    return h("a", { class: "btn chapter-go" + (label !== "Review" ? " btn-primary" : ""), href: "#/learn/" + ch.id }, label, Icons.el("chevronRight", { size: 18 }));
  }

  function renderList(main) {
    const chapters = Curriculum.chapters();
    const totalLessons = Curriculum.all().length;
    const done = Curriculum.doneCount();
    const page = h("div", { class: "page" },
      h("div", { class: "page-head" },
        h("div", { class: "grow" },
          h("h1", null, "Learn JavaScript"),
          h("p", { class: "sub" }, `${chapters.length} chapters, ${totalLessons} lessons. You've finished ${done}. Every chapter is open, so start wherever you like.`))),
      h("div", { class: "stack" }, chapters.map((ch) => {
        const p = Curriculum.chapterProgress(ch.id);
        return h("article", { class: "card chapter-card" + (p.done === p.total ? " done" : "") },
          h("div", { class: "chapter-num", "aria-hidden": "true" }, p.done === p.total ? Icons.el("check", { size: 28 }) : String(ch.number)),
          h("div", null,
            h("h3", null, h("a", { href: "#/learn/" + ch.id, style: { color: "inherit", textDecoration: "none" } }, `Chapter ${ch.number}: ${ch.title}`)),
            h("p", { class: "plain" }, ch.plain),
            h("div", { class: "row small" },
              h("span", { class: "pill" }, `${p.done} / ${p.total} lessons`),
              h("span", { class: "muted" }, "Skills: " + ch.skills.join(", "))),
            UI.driveChart(ch, { compact: true })),
          chapterButton(ch));
      })));
    main.append(page);
  }

  function lessonRow(l, currentId) {
    const s = Curriculum.status(l.id);
    return h("li", null, h("a", {
      class: "lesson-row" + (s === "done" ? " done" : s === "skipped" ? " skipped" : "") + (l.id === currentId ? " current" : ""),
      href: "#/lesson/" + l.id,
      "aria-label": `${l.index + 1}. ${l.title}. ${s === "done" ? "Done." : s === "skipped" ? "Skipped." : ""} About ${l.minutes} minutes.`,
    },
      h("span", { class: "status", "aria-hidden": "true" }, s === "done" ? Icons.el("check", { size: 18 }) : s === "skipped" ? Icons.el("skip", { size: 16 }) : String(l.index + 1)),
      h("span", null,
        h("span", { class: "title" }, l.title),
        h("span", { class: "meta" },
          UI.lessonTypePill(l.type),
          h("span", { class: "pill" }, Icons.el("clock", { size: 13 }), `${l.minutes} min`),
          l.slot ? h("span", { class: "pill purple" }, Icons.el("gamepad", { size: 13 }), "Powers your game") : null,
          l.cross ? h("span", { class: "pill blue" }, Icons.el("globe", { size: 13 }), "Cross-Training") : null)),
      h("span", { class: "pill green" }, `+${l.xp} XP`)));
  }

  function renderChapter(id, main) {
    const ch = Curriculum.chapter(id);
    if (!ch) { Router.go("/learn", true); return; }
    const p = Curriculum.chapterProgress(ch.id);
    const current = Curriculum.current();
    const unlocks = Arcade.games().filter((g) => g.unlock && g.unlock.chapter === ch.id);
    const prevCh = Curriculum.chapters().find((c) => c.number === ch.number - 1);
    const recommendFirst = prevCh && Curriculum.chapterProgress(prevCh.id).done === 0 && p.done === 0;
    const firstOpen = ch.lessons.find((l) => !Curriculum.status(l.id)) || ch.lessons.find((l) => Curriculum.status(l.id) === "skipped") || ch.lessons[0];

    const page = h("div", { class: "page page-narrow" },
      h("p", { class: "eyebrow" }, h("a", { href: "#/learn" }, "Learn"), ` / CHAPTER ${ch.number}`),
      h("div", { class: "page-head" },
        h("div", { class: "grow" }, h("h1", null, ch.title), h("p", { class: "sub" }, ch.plain)),
        h("a", { class: "btn btn-primary btn-big", href: "#/lesson/" + firstOpen.id, "data-pad-default": "" },
          p.done === p.total ? "Review" : p.done ? "Continue" : "Start", Icons.el("arrowRight", { size: 18 }))),
      recommendFirst ? h("div", { class: "callout" }, Icons.el("info"), MD.el(`This chapter builds on **Chapter ${prevCh.number}: ${prevCh.title}**. You can start here anyway.`)) : null,
      h("section", { class: "card" },
        MD.el(ch.intro),
        h("div", { class: "row small mt-1" }, h("strong", null, "Skills you'll use anywhere:"), ch.skills.map((s) => h("span", { class: "pill blue" }, s)))),
      h("div", { class: "mt-2" }, UI.driveChart(ch)),
      h("p", { class: "muted small center mt-1" }, `${p.done} of ${p.total} plays done${p.done === p.total ? " · Touchdown!" : ""}`),
      h("ol", { class: "lesson-list mt-2" }, ch.lessons.map((l) => lessonRow(l, current && current.id))),
      unlocks.length ? h("div", { class: "callout football mt-2" }, Icons.el("gamepad"),
        MD.el(`**Finish this chapter to unlock:** ${unlocks.map((g) => g.title).join(", ")}`)) : null);
    main.append(page);
  }

  function render(params, main) {
    if (params.id) renderChapter(params.id, main);
    else renderList(main);
  }

  return { render };
})();
