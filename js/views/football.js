/* =========================================================
   football.js (view): Football 101 and the glossary.
   ========================================================= */
const FootballView = (() => {
  const { h } = U;

  function render(params, main) {
    const cards = Football101.cards.map((c) => {
      const speak = UI.speakButton(() => c.title + ". " + MD.toSpeech(c.md));
      return h("article", { class: "card fb-card", id: "fb-" + c.id },
        h("div", { class: "row row-between" }, h("h3", { class: "mb-0" }, Icons.el(c.icon), c.title), speak),
        c.svg ? h("div", { html: c.svg }) : null,
        MD.el(c.md),
        c.game ? h("div", { class: "callout football" }, Icons.el("gamepad"), MD.el(c.game)) : null,
        c.code ? h("div", { class: "callout transfer" }, Icons.el("code"), MD.el(c.code)) : null);
    });

    const filter = h("input", { type: "search", placeholder: "Find a word: down, sack, array...", "aria-label": "Search the glossary" });
    const kindSeg = UI.segmented([{ value: "", label: "All" }, { value: "football", label: "Football" }, { value: "code", label: "Code" }], "", (v) => { kind = v; drawGloss(); }, "Glossary type");
    let kind = "";
    const glossList = h("div", { class: "glossary-list" });
    function drawGloss() {
      const q = filter.value.trim().toLowerCase();
      U.clear(glossList);
      const items = Glossary.all(kind || null).filter((e) => !q || e.term.toLowerCase().includes(q) || e.def.toLowerCase().includes(q));
      for (const e of items.slice(0, 400)) {
        glossList.append(h("div", { class: "gloss-item" },
          h("div", { class: "row row-between" }, h("span", { class: "term" }, e.term), h("span", { class: "pill " + (e.kind === "football" ? "green" : "blue") }, e.kind === "football" ? "Football" : "Code")),
          h("div", { class: "def" }, e.def)));
      }
      if (!items.length) glossList.append(h("p", { class: "muted" }, "No matches."));
    }
    filter.addEventListener("input", drawGloss);

    main.append(h("div", { class: "page page-narrow" },
      h("div", { class: "page-head" },
        h("div", { class: "grow" }, h("h1", null, "Football 101"),
          h("p", { class: "sub" }, "The real NFL rules (2026 season), in short cards. Press any underlined word to see what it means."))),
      h("nav", { class: "row mb-0", "aria-label": "Jump to a topic" },
        Football101.cards.map((c) => h("a", { class: "pill", href: "#/football", onclick: (e) => { e.preventDefault(); const el = document.getElementById("fb-" + c.id); if (el) el.scrollIntoView({ behavior: Settings.reducedMotion() ? "auto" : "smooth" }); } }, c.title))),
      h("div", { class: "stack mt-2" }, cards),
      h("h2", { class: "mt-3" }, "Glossary"),
      h("div", { class: "row" }, h("label", { class: "search grow" }, Icons.el("search", { size: 18 }), filter), kindSeg),
      h("div", { class: "mt-2" }, glossList)));
    drawGloss();
  }

  return { render };
})();
