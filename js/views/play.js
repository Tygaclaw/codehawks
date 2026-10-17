/* =========================================================
   play.js: the Arcade hub and the game screen.
   ========================================================= */
const PlayView = (() => {
  const { h } = U;

  function renderHub(main) {
    const games = Arcade.games();
    const page = h("div", { class: "page" },
      h("div", { class: "page-head" },
        h("div", { class: "grow" },
          h("h1", null, "Arcade"),
          h("p", { class: "sub" }, "Old-school football games. Keyboard or controller. Gridiron Drive runs on code you write in the lessons."))),
      h("div", { class: "grid grid-auto" }, games.map(gameCard)),
      buildPanel());
    main.append(page);
    // Draw thumbnails after they're in the page.
    requestAnimationFrame(() => {
      U.$$("canvas[data-thumb]", page).forEach((c) => {
        const g = Arcade.get(c.dataset.thumb);
        try { g.module().thumb(c); } catch (e) { /* thumbnails are optional */ }
      });
    });
  }

  function gameCard(g) {
    const unlocked = Arcade.isUnlocked(g);
    const rec = Store.get().games[g.id] || {};
    const canvas = h("canvas", { width: 384, height: 216, "data-thumb": g.id, "aria-hidden": "true" });
    return h("article", { class: "card game-card" },
      h("div", { class: "thumb" }, canvas, !unlocked ? h("div", { class: "lock-overlay" }, h("div", null, Icons.el("lock", { size: 26 }), h("div", null, g.unlockText))) : null),
      h("h3", null, g.title),
      h("p", { class: "muted small mb-0" }, g.tagline),
      h("div", { class: "scores" },
        rec.plays ? h("span", { class: "pill" }, `Played ${rec.plays}x`) : null,
        rec.best ? h("span", { class: "pill gold" }, `Best: ${g.formatBest ? g.formatBest(rec.best) : rec.best}`) : null),
      unlocked
        ? h("a", { class: "btn btn-primary", href: "#/play/" + g.id }, Icons.el("gamepad", { size: 18 }), "Play")
        : h("button", { class: "btn", type: "button", disabled: true }, Icons.el("lock", { size: 16 }), "Locked"));
  }

  function buildPanel() {
    const list = h("ul", { class: "slot-list" });
    const groups = Slots.list();
    for (const s of groups) {
      const mine = Slots.hasMine(s.id);
      const on = Slots.isEnabled(s.id);
      const lesson = Curriculum.lesson(s.lessonId);
      list.append(h("li", { class: "slot-item" + (mine && on ? " mine" : "") },
        h("span", { class: "sicon", "aria-hidden": "true" }, mine ? Icons.el("code", { size: 16 }) : Icons.el("whistle", { size: 16 })),
        h("div", { class: "grow" },
          h("div", { class: "sname" }, s.fn + "()"),
          h("div", { class: "sdesc" }, s.desc),
          !mine && lesson ? h("a", { class: "small", href: "#/lesson/" + lesson.id }, `Write it: ${lesson.title}`) : null),
        mine ? UI.toggle(on, (v) => { Slots.setEnabled(s.id, v); }, `Use my ${s.fn} in the game`) : h("span", { class: "pill" }, "Coach")));
    }
    return h("section", { class: "card mt-3" },
      h("div", { class: "row row-between" },
        h("div", null, h("h2", { class: "mb-0" }, "Your Build"), h("p", { class: "muted small mb-0" }, `${Slots.mineCount()} of ${Slots.total()} game systems use your code. Switch any of yours off to compare with the coach's version.`)),
        h("a", { class: "btn", href: "#/play/drive" }, Icons.el("gamepad", { size: 18 }), "Play Your Build")),
      h("div", { class: "mt-2" }, list));
  }

  function renderGame(id, main) {
    const g = Arcade.get(id);
    if (!g) { Router.go("/play", true); return null; }
    if (!Arcade.isUnlocked(g)) {
      main.append(h("div", { class: "page page-narrow" },
        h("h1", null, g.title),
        h("div", { class: "callout" }, Icons.el("lock"), MD.el(`This game is locked. **${g.unlockText}** to unlock it.`)),
        h("a", { class: "btn btn-primary", href: "#/learn" }, "Go to lessons")));
      return null;
    }
    document.documentElement.classList.add("in-game");
    const frame = h("div", { class: "game-frame", tabindex: "0", "aria-label": `${g.title} game. Use the keyboard or a controller.` });
    const fsBtn = h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
    } }, Icons.el("expand", { size: 16 }), "Full screen");
    const below = h("div", { class: "game-below" });
    const page = h("div", { class: "game-page" },
      h("div", { class: "game-top" },
        h("a", { class: "btn btn-small btn-ghost", href: "#/play" }, Icons.el("arrowLeft", { size: 16 }), "Arcade"),
        h("h1", { style: { fontSize: "1.15em", margin: 0 } }, g.title),
        h("div", { class: "grow" }),
        fsBtn),
      h("div", { class: "game-stage" }, frame),
      below);
    main.append(page);

    const instance = g.module().mount(frame, { below, onExit: () => Router.go("/play") });
    frame.focus({ preventScroll: true });
    return () => {
      if (instance && instance.destroy) instance.destroy();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }

  function render(params, main) {
    if (params.id) return renderGame(params.id, main);
    renderHub(main);
    return null;
  }

  return { render };
})();
