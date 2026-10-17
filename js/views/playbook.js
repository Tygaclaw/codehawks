/* =========================================================
   playbook.js (view): every concept you've learned, as a
   searchable cheat sheet for future projects.
   ========================================================= */
const PlaybookView = (() => {
  const { h } = U;

  function render(params, main) {
    const cards = Playbook.cards();
    const unlocked = cards.filter((c) => Playbook.isUnlocked(c.id)).length;
    const results = h("div", { class: "grid grid-auto" });
    const input = h("input", { type: "search", placeholder: "Search: loops, objects, return...", "aria-label": "Search the Playbook" });
    let showLocked = false;
    const lockedToggle = UI.toggle(false, (v) => { showLocked = v; draw(); }, "Show cards you haven't unlocked yet");

    function draw() {
      const q = input.value.trim().toLowerCase();
      U.clear(results);
      const list = cards.filter((c) => {
        const open = Playbook.isUnlocked(c.id);
        if (!open && !showLocked) return false;
        if (!q) return true;
        return [c.title, c.summary, c.code, (c.uses || []).join(" ")].join(" ").toLowerCase().includes(q);
      });
      if (!list.length) {
        results.append(h("div", { class: "empty card" }, unlocked === 0
          ? "Finish lessons to collect Playbook cards. Each card is a cheat sheet you can use in any future project."
          : "No cards match that search."));
        return;
      }
      for (const c of list) {
        const open = Playbook.isUnlocked(c.id);
        results.append(h("article", { class: "playcard" + (open ? "" : " locked") },
          h("div", { class: "row row-between" },
            h("span", { class: "pill" }, `Ch ${c.lesson.chapterNumber}`),
            open ? null : h("span", { class: "pill" }, Icons.el("lock", { size: 13 }), "Locked")),
          h("h3", null, c.title),
          h("div", { class: "md small", html: MD.render(c.summary) }),
          c.code ? CodeEditor.block(c.code) : null,
          c.uses ? h("div", { class: "uses" }, h("strong", null, "Use it for: "), c.uses.join(" · ")) : null,
          h("a", { class: "small", href: "#/lesson/" + c.lesson.id }, open ? "Review the lesson" : "Go to the lesson")));
      }
    }
    input.addEventListener("input", draw);

    main.append(h("div", { class: "page" },
      h("div", { class: "page-head" },
        h("div", { class: "grow" },
          h("h1", null, "Your Playbook"),
          h("p", { class: "sub" }, `Your coding cheat sheet: ${unlocked} of ${cards.length} cards collected. These skills work in any JavaScript project, not just football.`))),
      h("div", { class: "row mb-0" },
        h("label", { class: "search grow" }, Icons.el("search", { size: 18 }), input),
        h("label", { class: "row small" }, lockedToggle, "Show locked cards")),
      h("div", { class: "mt-2" }, results)));
    draw();
  }

  return { render };
})();
