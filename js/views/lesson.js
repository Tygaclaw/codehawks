/* =========================================================
   lesson.js: the lesson screen.

   Every lesson uses the same layout, in the same order:
     Mission -> Coach's notes -> Example -> Your task -> Hints
   so you always know where to look.
   ========================================================= */
const LessonView = (() => {
  const { h } = U;

  function render(params, main) {
    const lesson = Curriculum.lesson(params.id);
    if (!lesson) { Router.go("/learn", true); return null; }
    const ch = Curriculum.chapter(lesson.chapterId);
    document.documentElement.classList.add("in-lesson");
    Store.update((s) => { s.lastLesson = lesson.id; });

    const visit = { runs: 0, failed: 0, hints: 0, started: Date.now(), passed: Curriculum.isDone(lesson.id), stuckShown: false };
    const cleanups = [];
    const ctx = { lesson, ch, visit, cleanups };

    const notes = notesColumn(ctx);
    const work = workColumn(ctx);
    const page = h("div", { class: "lesson-page" },
      topBar(ctx),
      h("div", { class: "lesson-body" }, notes, work),
      bottomBar(ctx));
    main.append(page);

    // Stuck helper: check every 30 seconds.
    const stuckTimer = setInterval(() => maybeStuck(ctx), 30000);
    cleanups.push(() => clearInterval(stuckTimer));

    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && ctx.run) { e.preventDefault(); ctx.run(); }
    };
    document.addEventListener("keydown", onKey);
    cleanups.push(() => document.removeEventListener("keydown", onKey));

    return () => {
      cleanups.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
      document.documentElement.classList.remove("in-lesson", "focus-mode");
    };
  }

  /* ---------------- top bar ---------------- */
  function topBar({ lesson, ch }) {
    const speak = UI.speakButton(() => [
      "Mission. " + MD.toSpeech(lesson.mission),
      lesson.notes ? MD.toSpeech(lesson.notes) : "",
      lesson.task ? "Your task. " + MD.toSpeech(lesson.task) : "",
      lesson.question ? MD.toSpeech(lesson.question) : "",
    ].join(" "));
    return h("div", { class: "lesson-top" },
      h("div", null,
        h("div", { class: "crumbs" },
          h("a", { href: "#/learn" }, "Learn"), h("span", { "aria-hidden": "true" }, "/"),
          h("a", { href: "#/learn/" + ch.id }, `Chapter ${ch.number}: ${ch.title}`), h("span", { "aria-hidden": "true" }, "/"),
          h("span", null, `Lesson ${lesson.index + 1} of ${ch.lessons.length}`)),
        h("h1", null, lesson.title)),
      h("div", { class: "grow" }),
      h("div", { class: "row" },
        UI.lessonTypePill(lesson.type),
        h("span", { class: "pill blue" }, Icons.el("clock", { size: 14 }), `about ${lesson.minutes} min`),
        h("span", { class: "pill green" }, `+${lesson.xp} XP`),
        lesson.cross ? h("span", { class: "pill purple" }, Icons.el("globe", { size: 14 }), "Cross-Training") : null,
        speak));
  }

  /* ---------------- notes column ---------------- */
  function notesColumn(ctx) {
    const { lesson } = ctx;
    const col = h("div", { class: "lesson-notes" });

    ctx.missionLabel = h("div", { class: "mission-label" }, ctx.visit.passed ? "MISSION COMPLETE ✓" : "MISSION");
    col.append(h("div", { class: "mission" }, h("div", { class: "mission-inner" }, Icons.el(ctx.visit.passed ? "check" : "target"),
      h("div", null, ctx.missionLabel, h("div", { class: "mission-text", html: MD.inline(lesson.mission) })))));

    ctx.stuckHost = h("div");
    col.append(ctx.stuckHost);

    if (lesson.notes) {
      const parts = [MD.el(lesson.notes)];
      if (lesson.diagram && typeof Diagrams !== "undefined" && Diagrams[lesson.diagram]) {
        parts.push(h("figure", { class: "diagram-figure" }, h("div", { html: Diagrams[lesson.diagram].svg }), h("figcaption", null, Diagrams[lesson.diagram].caption)));
      }
      col.append(section("whistle", "Coach's notes", parts));
    }
    if (lesson.example) {
      col.append(section("code", "Example", CodeEditor.block(lesson.example.code, { caption: lesson.example.caption })));
    }
    if (lesson.task || (lesson.tests && lesson.tests.length && lesson.type !== "quiz" && lesson.type !== "predict")) {
      const parts = [];
      if (lesson.task) parts.push(MD.el(lesson.task));
      if (lesson.tests && lesson.tests.length) {
        ctx.checklist = h("ul", { class: "checklist mt-1", "aria-label": "Checks" }, lesson.tests.map((t) =>
          h("li", null, h("span", { class: "box", "aria-hidden": "true" }), h("span", { html: MD.inline(t.name) }))));
        parts.push(ctx.checklist);
      }
      col.append(section("check", "Your task", parts));
    }
    if (lesson.given) {
      col.append(h("details", { class: "given-block notes-section" },
        h("summary", null, "Code already on your team (you can use it)"),
        CodeEditor.block(lesson.given)));
    }
    if (lesson.transfer) {
      col.append(h("div", { class: "callout transfer" }, Icons.el("globe"),
        h("div", null, h("div", { class: "callout-title" }, "Use it anywhere"), MD.el(lesson.transfer))));
    }
    if (lesson.football) {
      col.append(h("div", { class: "callout football" }, Icons.el("football"),
        h("div", null, h("div", { class: "callout-title" }, "Football fact"), MD.el(lesson.football))));
    }
    if (lesson.hints && lesson.hints.length) col.append(hintsSection(ctx));
    return col;
  }

  function section(icon, title, content) {
    return h("section", { class: "notes-section" }, h("h2", null, Icons.el(icon, { size: 18 }), title), content);
  }

  function hintsSection(ctx) {
    const { lesson, visit } = ctx;
    const list = h("div");
    const btn = h("button", { class: "btn btn-small", type: "button" });
    let shown = 0;
    const total = lesson.hints.length;
    const hasSolution = !!lesson.solution && ["code", "debug", "page"].includes(lesson.type);
    function paintBtn() {
      U.clear(btn);
      if (shown < total) {
        btn.append(Icons.el("hint", { size: 16 }), shown === 0 ? `Show a hint (1 of ${total})` : `Another hint (${shown + 1} of ${total})`);
      } else if (hasSolution) {
        btn.append(Icons.el("eye", { size: 16 }), "Show one solution");
      } else {
        btn.hidden = true;
      }
    }
    btn.addEventListener("click", () => {
      if (shown < total) {
        list.append(h("div", { class: "hint-box" }, h("div", { class: "hint-title" }, `Hint ${shown + 1}`), MD.el(lesson.hints[shown])));
        shown++;
        visit.hints++;
        Sfx.play("pop");
      } else if (hasSolution) {
        showSolution(ctx);
      }
      paintBtn();
    });
    ctx.showHint = () => { if (!btn.hidden) btn.click(); };
    paintBtn();
    return section("hint", "Hints", [h("p", { class: "muted small" }, "Hints are free. Using them is a smart move, not a penalty."), list, btn]);
  }

  function showSolution(ctx) {
    const { lesson } = ctx;
    UI.modal({
      title: "One way to solve it",
      wide: true,
      body: h("div", null,
        MD.el("There are many correct answers. This is one. **Tip:** try typing it yourself instead of pasting it. Your fingers learn too."),
        CodeEditor.block(lesson.solution)),
      actions: [
        { label: "Put it in the editor", onClick: () => { if (ctx.editor) ctx.editor.setValue(MD.dedent(lesson.solution), { undoable: true }); } },
        { label: "I'll type it myself", primary: true },
      ],
    });
  }

  /* ---------------- work column ---------------- */
  function workColumn(ctx) {
    const { lesson } = ctx;
    if (lesson.type === "quiz" || lesson.type === "predict") return quizWork(ctx);
    if (lesson.type === "play") return playWork(ctx);
    if (lesson.type === "order") return orderWork(ctx);
    return codeWork(ctx);
  }

  function makeTabs(defs) {
    const tablist = h("div", { class: "tabs", role: "tablist" });
    const panels = [];
    const tabs = defs.map((d, i) => {
      const panel = h("div", { class: "tab-panel", role: "tabpanel", id: U.uid("tp"), hidden: i !== 0 }, d.content);
      panels.push(panel);
      const tab = h("button", { class: "tab", role: "tab", type: "button", "aria-selected": String(i === 0), "aria-controls": panel.id },
        Icons.el(d.icon, { size: 16 }), d.label, d.count ? h("span", { class: "count" }, "") : null);
      tab.addEventListener("click", () => select(i));
      return tab;
    });
    function select(i) {
      tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
      panels.forEach((p, k) => { p.hidden = k !== i; });
      if (defs[i].onShow) defs[i].onShow();
    }
    tablist.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const j = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[j].focus();
      select(j);
    });
    tablist.append(...tabs);
    return { el: h("div", { class: "output" }, tablist, ...panels), select, tabs, panels };
  }

  function codeWork(ctx) {
    const { lesson } = ctx;
    const saved = Store.get().drafts[lesson.id];
    // Keep an empty line at the end so there's somewhere to start typing.
    const starter = MD.dedent(lesson.starter || "") + "\n";
    const saveDraft = U.debounce((code) => {
      Store.update((s) => { s.drafts[lesson.id] = code; });
      ctx.editor && ctx.editor.flashSaved("Saved");
    }, 500);
    const editor = CodeEditor.create({
      value: typeof saved === "string" ? saved : starter,
      onChange: saveDraft,
      onRun: () => ctx.run(),
      fileName: lesson.file || (lesson.type === "page" ? "page.js" : "play.js"),
    });
    ctx.editor = editor;
    ctx.cleanups.push(() => { saveDraft.flush && saveDraft.flush(editor.getValue()); editor.destroy(); });

    const runBtn = h("button", { class: "btn btn-primary", type: "button", onclick: () => ctx.run() }, Icons.el("run", { size: 16 }), "Run code", h("kbd", null, "Ctrl+Enter"));
    const resetBtn = h("button", { class: "btn btn-ghost", type: "button", onclick: () => {
      UI.modal({
        title: "Start this lesson's code over?",
        body: "Your code will be replaced with the starter code. You can undo with **Ctrl+Z** right after.",
        actions: [
          { label: "Keep my code", ghost: true },
          { label: "Reset code", primary: true, onClick: () => editor.setValue(starter, { undoable: true }) },
        ],
      });
    } }, Icons.el("reset", { size: 16 }), "Reset");
    ctx.status = h("span", { class: "run-status", role: "status", "aria-live": "polite" });
    const runBar = h("div", { class: "run-bar" }, runBtn, resetBtn, h("div", { class: "grow" }), ctx.status);

    ctx.checksPanel = h("div", null, h("p", { class: "console-empty" }, "Press Run code to check your work. You can run as many times as you like."));
    ctx.consolePanel = h("div", null, h("p", { class: "console-empty" }, "Things you console.log() show up here."));
    const defs = [];
    if (lesson.type === "page") {
      ctx.pageHost = h("div", { class: "page-host" }, h("p", { class: "console-empty" }, "Run your code to see your page here."));
      defs.push({ label: "Your page", icon: "globe", content: ctx.pageHost });
    }
    defs.push({ label: "Checks", icon: "check", content: ctx.checksPanel });
    defs.push({ label: "Console", icon: "terminal", content: ctx.consolePanel });
    if (lesson.toy && typeof Toys !== "undefined" && Toys.has(lesson.toy)) {
      ctx.toyHost = h("div", { class: "preview-box" });
      defs.push({ label: "Preview", icon: "gamepad", content: ctx.toyHost, onShow: () => mountToy(ctx) });
    }
    const tabs = makeTabs(defs);
    ctx.tabs = tabs;
    ctx.tabIndex = (label) => defs.findIndex((d) => d.label === label);

    let running = false;
    ctx.run = async () => {
      if (running) return;
      running = true;
      runBtn.disabled = true;
      ctx.status.className = "run-status";
      ctx.status.textContent = "Running...";
      editor.clearMarks();
      const code = editor.getValue();
      let res;
      try {
        res = lesson.type === "page" ? await Runner.checkPage(lesson, code, ctx.pageHost) : await Runner.check(lesson, code);
      } catch (err) {
        res = { ok: false, phase: "internal", error: { name: "Error", message: String(err && err.message || err) }, logs: [], results: [] };
        res.friendly = { title: "CodeHawks had a problem running this", body: "This is a bug in the app, not your code. Try again.", raw: res.error.message };
      }
      visit(ctx).runs++;
      Store.update((s) => { s.stats.runs++; });
      showResult(ctx, res);
      running = false;
      runBtn.disabled = false;
      if (res.ok) onPass(ctx, code);
      else { visit(ctx).failed++; Sfx.play("notyet"); maybeStuck(ctx); }
      if (ctx.toyApi) ctx.toyApi.refresh(code);
    };

    return h("div", { class: "lesson-work" }, editor.el, runBar, tabs.el);
  }

  const visit = (ctx) => ctx.visit;

  function mountToy(ctx) {
    if (ctx.toyApi) return;
    ctx.toyApi = Toys.mount(ctx.lesson.toy, ctx.toyHost, { lesson: ctx.lesson, code: ctx.editor ? ctx.editor.getValue() : "" });
    ctx.cleanups.push(() => ctx.toyApi && ctx.toyApi.destroy());
  }

  /* ---------------- results ---------------- */
  function showResult(ctx, res) {
    const { lesson } = ctx;
    const panel = ctx.checksPanel;
    U.clear(panel);

    // Console
    U.clear(ctx.consolePanel);
    if (res.logs && res.logs.length) {
      ctx.consolePanel.append(h("div", { class: "console-out", role: "log" }, res.logs.map((l) => h("div", { class: "console-line " + l.type }, l.text))));
    } else {
      ctx.consolePanel.append(h("p", { class: "console-empty" }, "Nothing was printed. Use console.log(...) to print values here."));
    }

    const results = res.results || [];
    const passCount = results.filter((r) => r.pass).length;
    const errorCard = (friendly, err, extra) => h("div", { class: "error-card", role: "alert" },
      h("div", { class: "etitle" }, Icons.el("info", { size: 18 }), friendly.title, err && err.line ? h("span", { class: "pill warn" }, `Line ${err.line}`) : null),
      MD.el(friendly.body),
      extra ? MD.el(extra) : null,
      h("div", { class: "eraw" }, friendly.raw));

    if (res.error && res.friendly) {
      panel.append(errorCard(res.friendly, res.error, res.bracketHint ? "**Look here:** " + res.bracketHint : null));
      if (res.error.line) ctx.editor.markError(res.error.line);
    }

    if (results.length) {
      let firstFailShown = false;
      const items = results.map((r) => {
        let msg = null;
        if (!r.pass) {
          if (!firstFailShown) {
            firstFailShown = true;
            if (r.friendly) msg = h("div", { class: "tmsg" }, h("strong", null, r.friendly.title + ". "), h("span", { html: MD.inline(r.friendly.body) }), r.error && r.error.line ? ` (line ${r.error.line})` : "");
            else if (r.message) msg = h("div", { class: "tmsg", html: MD.inline(r.message) });
            if (r.error && r.error.line && !res.error) ctx.editor.markError(r.error.line);
          } else {
            msg = h("div", { class: "tmsg" }, "Not passing yet. Fix the one above first: it may fix this too.");
          }
        }
        return h("li", { class: "test-item " + (r.pass ? "pass" : "fail") },
          h("span", { class: "ticon", "aria-hidden": "true" }, r.pass ? Icons.el("check", { size: 14 }) : Icons.el("minus", { size: 14 })),
          h("div", null, h("div", { class: "tname", html: MD.inline(r.name) }), msg, h("span", { class: "visually-hidden" }, r.pass ? "Passed." : "Not passed yet.")));
      });
      if (!res.error || res.phase === "runtime") panel.append(h("ul", { class: "test-list" }, items));
      // Checklist in the notes column
      if (ctx.checklist) {
        Array.from(ctx.checklist.children).forEach((li, i) => {
          const r = results[i];
          li.classList.toggle("pass", !!(r && r.pass));
          li.classList.toggle("fail", !!(r && !r.pass));
          const box = U.$(".box", li);
          U.clear(box);
          if (r && r.pass) box.append(Icons.el("check", { size: 14 }));
        });
      }
    }

    const st = ctx.status;
    if (res.ok) {
      st.className = "run-status pass";
      st.textContent = "All checks pass!";
    } else if (res.phase === "timeout") {
      st.className = "run-status fail";
      st.textContent = "Stopped: it took too long";
    } else if (res.error && res.phase === "syntax") {
      st.className = "run-status fail";
      st.textContent = "Not quite yet: a typo to fix";
    } else {
      st.className = "run-status fail";
      st.textContent = results.length ? `Not quite yet: ${passCount} of ${results.length} checks pass` : "Not quite yet";
    }
    if (ctx.tabs && !(ctx.lesson.type === "page" && res.ok)) ctx.tabs.select(ctx.tabIndex("Checks"));
  }

  /* ---------------- passing ---------------- */
  function onPass(ctx, code) {
    const { lesson, ch, visit } = ctx;
    const wasChapterDone = Curriculum.isChapterDone(ch.id);
    const first = !Curriculum.isDone(lesson.id);
    Sfx.play("success");
    if (first) Progress.completeLesson(lesson, { runs: visit.runs, hints: visit.hints, firstTry: visit.runs === 1 && visit.hints === 0 });
    visit.passed = true;
    ctx.missionLabel.textContent = "MISSION COMPLETE ✓";

    let slotNote = null;
    if (lesson.slot && code !== undefined) {
      const r = Slots.saveFromLesson(lesson, code);
      slotNote = r.ok
        ? h("div", { class: "callout football mt-1" }, Icons.el("gamepad"), MD.el(`**Your code now powers ${r.names.join(", ")} in Gridiron Drive.** Play it and watch your code run the game.`))
        : h("div", { class: "callout warn mt-1" }, Icons.el("warning"), MD.el(`Your code passed the checks, but the game couldn't load it: ${U.escapeHtml(r.error)}. The game will use the coach's version for now.`));
    }

    if (lesson.player && code !== undefined) {
      const saved = savePlayer(lesson, code);
      if (saved) {
        slotNote = h("div", { class: "callout football mt-1" }, Icons.el("user"),
          MD.el(`**${U.escapeHtml(saved.name)} (#${saved.number}) is now your running back in Gridiron Drive.** Speed ${saved.speed}, power ${saved.power}, hands ${saved.hands}.`));
      }
    }

    const next = Curriculum.next(lesson.id);
    const nextBtn = next
      ? h("a", { class: "btn btn-primary" + (Settings.reducedMotion() ? "" : " pulse"), href: "#/lesson/" + next.id, "data-pad-default": "" }, "Next lesson", Icons.el("arrowRight", { size: 16 }))
      : h("a", { class: "btn btn-primary", href: "#/learn", "data-pad-default": "" }, "Back to chapters");
    const playBtn = lesson.slot ? h("a", { class: "btn", href: "#/play/drive" }, Icons.el("gamepad", { size: 16 }), "Play it now") : null;
    const card = h("div", { class: "success-card", role: "status" },
      h("h3", null, Icons.el("check", { size: 20 }), first ? `Nice work! +${lesson.xp} XP` : "All checks pass. Still got it."),
      lesson.card ? h("p", { class: "mb-0" }, h("strong", null, "You learned: "), lesson.card.title, first ? " (new Playbook card)" : "") : null,
      slotNote,
      h("div", { class: "row mt-1" }, nextBtn, playBtn));
    if (ctx.checksPanel) ctx.checksPanel.prepend(card);
    else if (ctx.resultHost) { U.clear(ctx.resultHost); ctx.resultHost.append(card); }
    if (ctx.nextBottom) { ctx.nextBottom.classList.add("btn-primary"); ctx.nextBottom.setAttribute("data-pad-default", ""); }

    const chapterNowDone = !wasChapterDone && Curriculum.isChapterDone(ch.id);
    if (chapterNowDone) setTimeout(() => chapterTouchdown(ch), 700);
    else UI.celebrate("small");
  }

  /** The "create your player" lesson: your object becomes a real player in the game. */
  function savePlayer(lesson, code) {
    try {
      const p = Runner.compileValue(code, "myPlayer", { prefix: lesson.given || "" });
      if (!p || typeof p !== "object") return null;
      const int = (v, lo, hi, d) => (Number.isFinite(Number(v)) ? U.clamp(Math.round(Number(v)), lo, hi) : d);
      const player = {
        name: String(p.name || "Rookie").slice(0, 14),
        number: int(p.number, 0, 99, 22),
        speed: int(p.speed, 1, 10, 5),
        power: int(p.power, 1, 10, 5),
        hands: int(p.hands, 1, 10, 5),
      };
      Store.update((s) => { s.profile.player = player; }, { reason: "settings" });
      return player;
    } catch (e) {
      return null;
    }
  }

  function chapterTouchdown(ch) {
    Sfx.play("td");
    UI.celebrate("big");
    const unlocked = Arcade.games().filter((g) => g.unlock && g.unlock.chapter === ch.id);
    const nextCh = Curriculum.chapters().find((c) => c.number === ch.number + 1);
    UI.modal({
      title: `TOUCHDOWN! Chapter ${ch.number} complete`,
      body: h("div", null,
        MD.el(`You finished **${ch.title}**. Skills you can now use anywhere: **${ch.skills.join(", ")}**.`),
        unlocked.length ? h("div", { class: "callout football" }, Icons.el("gamepad"), MD.el(`**Unlocked:** ${unlocked.map((g) => g.title).join(", ")}`)) : null),
      actions: [
        unlocked.length ? { label: `Play ${unlocked[0].title}`, icon: "gamepad", onClick: () => Router.go("/play/" + unlocked[0].id) } : { label: "Play Gridiron Drive", icon: "gamepad", onClick: () => Router.go("/play/drive") },
        nextCh ? { label: `Start Chapter ${nextCh.number}`, primary: true, onClick: () => Router.go("/learn/" + nextCh.id) } : { label: "Back to chapters", primary: true, onClick: () => Router.go("/learn") },
      ],
    });
  }

  /* ---------------- quiz and predict ---------------- */
  function quizWork(ctx) {
    const { lesson } = ctx;
    const wrap = h("div", { class: "lesson-work no-editor" });
    const quiz = h("div", { class: "quiz" });
    quiz.append(h("div", { class: "quiz-q", html: MD.render(lesson.question) }));
    if (lesson.code) quiz.append(CodeEditor.block(lesson.code));
    const explain = h("div", { class: "explain", "aria-live": "polite" });
    ctx.resultHost = h("div", { class: "mt-2" });
    const letters = "ABCDEF";
    let solved = false;
    const options = lesson.options.map((opt, i) => {
      const text = typeof opt === "string" ? opt : opt.text;
      const why = typeof opt === "string" ? null : opt.why;
      const btn = h("button", { class: "option", type: "button", "data-pad-default": i === 0 ? "" : null },
        h("span", { class: "letter", "aria-hidden": "true" }, letters[i]),
        h("span", { html: MD.inline(text) }));
      btn.addEventListener("click", () => {
        if (solved) return;
        visit(ctx).runs++;
        U.clear(explain);
        if (i === lesson.answer) {
          solved = true;
          btn.classList.add("correct");
          options.forEach((o) => { o.disabled = true; o.removeAttribute("data-pad-default"); });
          explain.append(h("div", { class: "callout football" }, Icons.el("check"), h("div", null, h("div", { class: "callout-title" }, "Correct!"), MD.el(why || lesson.explain || ""))));
          onPass(ctx);
        } else {
          btn.classList.add("wrong");
          btn.disabled = true;
          Sfx.play("notyet");
          visit(ctx).failed++;
          explain.append(h("div", { class: "callout warn" }, Icons.el("info"), h("div", null, h("div", { class: "callout-title" }, "Not quite. Try another one."), why ? MD.el(why) : null)));
        }
      });
      return btn;
    });
    if (ctx.visit.passed) {
      const right = options[lesson.answer];
      right.classList.add("correct");
      explain.append(h("div", { class: "callout football" }, Icons.el("check"), h("div", null, h("div", { class: "callout-title" }, "You got this one already"), MD.el(lesson.explain || ""))));
    }
    quiz.append(h("div", { class: "options" }, options), explain, ctx.resultHost);
    wrap.append(quiz);
    return wrap;
  }

  /* ---------------- put the lines in order (Parsons) ---------------- */
  function orderWork(ctx) {
    const { lesson } = ctx;
    const lines = lesson.lines.map((l) => l.replace(/\t/g, "  "));
    const saved = Store.get().drafts[lesson.id];
    let order;
    try { order = JSON.parse(saved); } catch (e) { order = null; }
    if (!Array.isArray(order) || order.length !== lines.length) {
      const rand = U.seeded(lesson.id.split("").reduce((a, c) => a + c.charCodeAt(0), 7));
      order = U.shuffle(lines.map((_, i) => i), rand);
      if (order.every((v, i) => v === i)) order.reverse();
    }
    const list = h("ol", { class: "order-list", "aria-label": "Lines of code. Move them into the right order." });
    const save = () => Store.update((s) => { s.drafts[lesson.id] = JSON.stringify(order); });

    function move(from, to) {
      if (to < 0 || to >= order.length) return;
      const [x] = order.splice(from, 1);
      order.splice(to, 0, x);
      save();
      draw(to);
      Sfx.play("click");
    }

    let dragFrom = null;
    function draw(focusIndex = null) {
      U.clear(list);
      order.forEach((lineIdx, pos) => {
        const up = h("button", { class: "btn btn-small btn-ghost", type: "button", "aria-label": `Move line ${pos + 1} up`, onclick: () => move(pos, pos - 1), disabled: pos === 0 }, Icons.el("arrowUp", { size: 16 }));
        const down = h("button", { class: "btn btn-small btn-ghost", type: "button", "aria-label": `Move line ${pos + 1} down`, onclick: () => move(pos, pos + 1), disabled: pos === order.length - 1 }, Icons.el("arrowDown", { size: 16 }));
        const item = h("li", { class: "order-item", draggable: "true", tabindex: "0", "aria-label": `Line ${pos + 1}: ${lines[lineIdx]}. Alt plus arrow keys to move.` },
          h("span", { class: "grip", "aria-hidden": "true" }, Icons.el("grip", { size: 18 })),
          h("code", { html: Tokenizer.highlight(lines[lineIdx]) || "&nbsp;" }),
          h("span", { class: "moves" }, up, down));
        item.addEventListener("keydown", (e) => {
          if (e.altKey && e.key === "ArrowUp") { e.preventDefault(); move(pos, pos - 1); }
          if (e.altKey && e.key === "ArrowDown") { e.preventDefault(); move(pos, pos + 1); }
        });
        item.addEventListener("dragstart", (e) => { dragFrom = pos; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(pos)); });
        item.addEventListener("dragover", (e) => { e.preventDefault(); item.classList.add("drag-over"); });
        item.addEventListener("dragleave", () => item.classList.remove("drag-over"));
        item.addEventListener("drop", (e) => { e.preventDefault(); item.classList.remove("drag-over"); if (dragFrom !== null && dragFrom !== pos) move(dragFrom, pos); dragFrom = null; });
        list.append(item);
      });
      if (focusIndex !== null) {
        const el = list.children[focusIndex];
        if (el) el.focus({ preventScroll: false });
      }
    }
    draw();

    ctx.status = h("span", { class: "run-status", role: "status", "aria-live": "polite" });
    const runBtn = h("button", { class: "btn btn-primary", type: "button", onclick: () => ctx.run() }, Icons.el("run", { size: 16 }), "Check my order");
    ctx.checksPanel = h("div");
    ctx.consolePanel = h("div");
    ctx.editor = { markError() {}, clearMarks() {}, getValue: () => order.map((i) => lines[i]).join("\n"), setValue() {} };
    ctx.run = async () => {
      runBtn.disabled = true;
      ctx.status.textContent = "Checking...";
      const code = order.map((i) => lines[i]).join("\n");
      const res = await Runner.check(lesson, code);
      ctx.visit.runs++;
      showResult(ctx, res);
      runBtn.disabled = false;
      if (res.ok) onPass(ctx, code);
      else { ctx.visit.failed++; Sfx.play("notyet"); }
    };
    ctx.tabs = null;
    const wrap = h("div", { class: "lesson-work no-editor" },
      h("div", { class: "stack" },
        h("p", { class: "muted small mb-0" }, "Drag the lines, or use the arrow buttons (or Alt + arrow keys), until the code is in the right order. Indentation is already correct."),
        list,
        h("div", { class: "row" }, runBtn, ctx.status),
        h("div", { class: "card card-tight" }, h("div", { class: "small muted mb-0" }, "Checks"), ctx.checksPanel),
        h("details", null, h("summary", { class: "small muted" }, "Console output"), ctx.consolePanel)));
    return wrap;
  }

  /* ---------------- play what you built ---------------- */
  function playWork(ctx) {
    const { lesson } = ctx;
    ctx.resultHost = h("div", { class: "mt-2" });
    const launch = h("a", { class: "btn btn-primary btn-big", href: "#/play/" + (lesson.game || "drive"), "data-pad-default": "", onclick: () => {
      Store.update((s) => { s.mission = { lessonId: lesson.id, event: lesson.event, at: Date.now() }; });
    } }, Icons.el("gamepad"), `Launch ${Arcade.get(lesson.game || "drive").title}`);
    const manual = h("button", { class: "btn btn-ghost", type: "button", onclick: () => onPass(ctx) }, Icons.el("check", { size: 16 }), "I did it: mark as done");
    return h("div", { class: "lesson-work no-editor" },
      h("div", { class: "stack", style: { maxWidth: "640px" } },
        h("div", { class: "card" },
          h("h3", null, "Your mission in the game"),
          h("div", { class: "mission-line" }, Icons.el("target"), h("div", { html: MD.inline(lesson.goal || lesson.mission) })),
          h("p", { class: "muted small mt-1" }, "When you complete it, this lesson completes by itself. Keyboard or controller both work."),
          h("div", { class: "row mt-1" }, launch, manual)),
        ctx.resultHost));
  }

  /* ---------------- stuck helper ---------------- */
  function maybeStuck(ctx) {
    const { visit, lesson } = ctx;
    if (!Settings.get("stuckHelper") || visit.passed || visit.stuckShown) return;
    const mins = (Date.now() - visit.started) / 60000;
    if (!((visit.failed >= 3 && mins >= 3) || mins >= 9)) return;
    visit.stuckShown = true;
    const panel = h("div", { class: "stuck-panel", role: "status" },
      h("strong", null, "This one is taking a while. That's normal, and it means you're learning."),
      h("div", { class: "small" }, "Want to try something different for a minute?"),
      h("div", { class: "row" },
        lesson.hints && lesson.hints.length ? h("button", { class: "btn btn-small", type: "button", onclick: () => { ctx.showHint && ctx.showHint(); panel.remove(); } }, Icons.el("hint", { size: 16 }), "Show a hint") : null,
        h("button", { class: "btn btn-small", type: "button", onclick: () => { QuarterTimer.startBreak(5); panel.remove(); } }, Icons.el("coffee", { size: 16 }), "5-minute break"),
        h("a", { class: "btn btn-small", href: "#/play" }, Icons.el("gamepad", { size: 16 }), "Play one game"),
        h("button", { class: "btn btn-small", type: "button", onclick: () => skip(ctx) }, Icons.el("skip", { size: 16 }), "Skip for now"),
        h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => panel.remove() }, "Keep going")));
    U.clear(ctx.stuckHost);
    ctx.stuckHost.append(panel);
  }

  function skip(ctx) {
    Progress.skipLesson(ctx.lesson);
    UI.toast("Punted. It's saved in your Come Back list.", { icon: "skip", kind: "info" });
    const next = Curriculum.next(ctx.lesson.id);
    Router.go(next ? "/lesson/" + next.id : "/learn");
  }

  /* ---------------- bottom bar ---------------- */
  function bottomBar(ctx) {
    const { lesson } = ctx;
    const prev = Curriculum.prev(lesson.id);
    const next = Curriculum.next(lesson.id);
    const done = Curriculum.isDone(lesson.id);
    ctx.nextBottom = next
      ? h("a", { class: "btn" + (done ? " btn-primary" : ""), href: "#/lesson/" + next.id }, done ? "Next lesson" : "Next", Icons.el("arrowRight", { size: 16 }))
      : h("a", { class: "btn", href: "#/learn" }, "All chapters");
    return h("div", { class: "lesson-bottom" },
      prev ? h("a", { class: "btn btn-ghost", href: "#/lesson/" + prev.id }, Icons.el("arrowLeft", { size: 16 }), "Previous") : null,
      h("a", { class: "btn btn-ghost", href: "#/learn/" + lesson.chapterId }, Icons.el("list", { size: 16 }), "Chapter"),
      h("div", { class: "grow" }),
      !done ? h("button", { class: "btn btn-ghost", type: "button", onclick: () => skip(ctx), title: "Skip this lesson for now. It stays in your Come Back list." }, Icons.el("skip", { size: 16 }), "Skip for now") : null,
      ctx.nextBottom);
  }

  // A "play" lesson finishes when the game reports the right event.
  Bus.on("game:event", (ev) => {
    const m = Store.get().mission;
    if (!m || !ev || ev.type !== m.event) return;
    const lesson = Curriculum.lesson(m.lessonId);
    Store.update((s) => { s.mission = null; });
    if (!lesson || Curriculum.isDone(lesson.id)) return;
    Progress.completeLesson(lesson, { runs: 1 });
    Sfx.play("good");
    UI.toast(`Mission complete: ${lesson.title}!`, { icon: "target", kind: "gold", ms: 5000 });
  });

  return { render };
})();
