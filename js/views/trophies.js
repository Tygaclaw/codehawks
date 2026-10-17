/* =========================================================
   trophies.js (view): level, stats, and the Trophy Case.
   ========================================================= */
const TrophyView = (() => {
  const { h } = U;

  function render(params, main) {
    const st = Store.get();
    const info = Progress.levelInfo(st.xp);
    const got = Achievements.filter((a) => st.achievements[a.id]).length;
    const levels = [];
    for (let n = 1; n <= 13; n++) levels.push({ n, xp: Progress.xpFor(n), title: Progress.levelInfo(Progress.xpFor(n)).title });

    main.append(h("div", { class: "page" },
      h("div", { class: "page-head" },
        h("div", { class: "grow" }, h("h1", null, "Trophy Case"), h("p", { class: "sub" }, `${got} of ${Achievements.length} trophies. Trophies only add up. Nothing is ever taken away.`))),
      h("div", { class: "grid grid-2" },
        h("section", { class: "card" },
          h("div", { class: "eyebrow" }, "YOUR LEVEL"),
          h("h2", null, `Level ${info.level}: ${info.title}`),
          h("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(info.need), "aria-valuenow": String(info.into), "aria-label": "Progress to next level" },
            h("i", { style: { width: Math.round(info.pct * 100) + "%" } })),
          h("p", { class: "muted small mt-1" }, `${st.xp} XP total. ${info.need - info.into} XP to Level ${info.level + 1}.`),
          h("details", null, h("summary", { class: "small" }, "All levels"),
            h("ol", { class: "small" }, levels.map((l) => h("li", null, `${l.title}: ${l.xp} XP`))))),
        h("section", { class: "card" },
          h("div", { class: "eyebrow" }, "SEASON STATS"),
          h("div", { class: "kbd-list" },
            h("strong", null, String(st.stats.lessonsDone)), h("span", null, "lessons finished"),
            h("strong", null, String(st.stats.runs)), h("span", null, "times you ran code"),
            h("strong", null, String(st.streak.best)), h("span", null, "best streak (days)"),
            h("strong", null, String(st.stats.quarters)), h("span", null, "focus quarters"),
            h("strong", null, String(st.stats.minutesFocused)), h("span", null, "minutes focused"),
            h("strong", null, String(st.stats.gamesPlayed)), h("span", null, "games played"),
            h("strong", null, `${Slots.mineCount()}/${Slots.total()}`), h("span", null, "game systems powered by you")))),
      h("h2", { class: "mt-3" }, "Trophies"),
      h("div", { class: "grid grid-auto" }, Achievements.map((a) => {
        const at = st.achievements[a.id];
        return h("div", { class: "trophy" + (at ? " got" : "") },
          h("div", { class: "ticon", "aria-hidden": "true" }, Icons.el(at ? (a.icon || "trophy") : "lock", { size: 24 })),
          h("div", null,
            h("div", { class: "tname" }, a.name, at ? h("span", { class: "visually-hidden" }, " (earned)") : null),
            h("div", { class: "tdesc" }, a.desc),
            at ? h("div", { class: "tiny faint" }, "Earned " + new Date(at).toLocaleDateString()) : null));
      }))));
  }

  return { render };
})();
