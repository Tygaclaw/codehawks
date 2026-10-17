/* =========================================================
   selftest.js (view): checks every lesson, in the browser.
   For when you write or change lessons. It runs each
   lesson's solution (it should pass) and starter code (it
   should NOT pass yet), the same way a learner's code runs.
   It also checks that the coach's game code passes the
   lessons that power Gridiron Drive.
   Nothing here changes your progress.
   Open it from Settings, or go to #/selftest.
   ========================================================= */
const SelfTestView = (() => {
  const { h } = U;

  const describe = (res) => {
    if (res.error) return `${res.error.name}: ${res.error.message}${res.error.line ? " (line " + res.error.line + ")" : ""}`;
    const bad = (res.results || []).filter((r) => !r.pass);
    return bad.map((r) => `"${r.name}": ${r.message || (r.error && r.error.message) || "failed"}`).join("; ") || "no checks ran";
  };

  function coachCodeFor(lesson) {
    const ids = Array.isArray(lesson.slot) ? lesson.slot : [lesson.slot];
    return ids.map((id) => "function " + Slots.coach[id].toString().replace(/^function\s*/, "")).join("\n");
  }

  function render(params, main) {
    let cancelled = false;
    const bar = h("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0" }, h("i", { style: { width: "0%" } }));
    const status = h("p", { class: "muted", role: "status", "aria-live": "polite" }, "Ready.");
    const results = h("div", { class: "stack mt-2" });
    const startBtn = h("button", { class: "btn btn-primary", type: "button", "data-pad-default": "" }, Icons.el("run", { size: 16 }), "Run the self-test");
    const host = h("div", { "aria-hidden": "true", style: { position: "fixed", left: "-3000px", top: "0", width: "600px", height: "400px" } });
    document.body.appendChild(host);

    async function runAll() {
      startBtn.disabled = true;
      U.clear(results);
      const all = Curriculum.all();
      const problems = [];
      let done = 0;
      const tick = (label) => {
        done++;
        const pct = Math.round((done / all.length) * 100);
        U.$("i", bar).style.width = pct + "%";
        bar.setAttribute("aria-valuenow", String(pct));
        status.textContent = `Checking ${done} of ${all.length}: ${label}`;
      };
      for (const lesson of all) {
        if (cancelled) return;
        try {
          if (lesson.type === "quiz" || lesson.type === "predict") {
            if (!Array.isArray(lesson.options) || !(lesson.answer >= 0 && lesson.answer < lesson.options.length)) problems.push([lesson, "the quiz answer doesn't match an option"]);
          } else if (lesson.type === "play") {
            if (!lesson.event) problems.push([lesson, "a play lesson needs an event"]);
          } else {
            const run = (code, l = lesson) => (l.type === "page" ? Runner.checkPage(l, code, host) : Runner.check(l, code));
            const solution = lesson.type === "order" ? lesson.lines.join("\n") : MD.dedent(lesson.solution || "");
            const starter = lesson.type === "order" ? lesson.lines.slice().reverse().join("\n") : MD.dedent(lesson.starter || "") + "\n";
            const good = await run(solution);
            if (!good.ok) problems.push([lesson, "the solution doesn't pass: " + describe(good)]);
            const bad = await run(starter);
            if (bad.ok) problems.push([lesson, "the starter code already passes, so there's nothing to do"]);
            if (lesson.slot) {
              const coachLesson = Object.assign({}, lesson, { tests: lesson.tests.filter((t) => !t.style) });
              const coach = await run(coachCodeFor(lesson), coachLesson);
              if (!coach.ok) problems.push([lesson, "the coach's game code doesn't pass this lesson: " + describe(coach)]);
            }
          }
        } catch (err) {
          problems.push([lesson, "the self-test crashed: " + err.message]);
        }
        tick(lesson.title);
      }
      status.textContent = problems.length
        ? `Done. ${all.length} lessons checked, ${U.plural(problems.length, "problem")} found.`
        : `Done. All ${all.length} lessons check out.`;
      if (!problems.length) {
        results.append(h("div", { class: "success-card" }, h("h3", null, Icons.el("check", { size: 20 }), "Every lesson works"), MD.el("Every solution passes, every starter still needs work, and the coach's game code matches the lessons.")));
        Sfx.play("success");
      }
      for (const [lesson, msg] of problems) {
        results.append(h("div", { class: "error-card" },
          h("div", { class: "etitle" }, Icons.el("info", { size: 18 }), h("a", { href: "#/lesson/" + lesson.id }, `${lesson.id}: ${lesson.title}`)),
          h("p", { class: "mb-0 small" }, msg)));
      }
      startBtn.disabled = false;
    }
    startBtn.addEventListener("click", runAll);

    main.append(h("div", { class: "page page-narrow" },
      h("p", { class: "eyebrow" }, h("a", { href: "#/settings" }, "Settings"), " / FOR LESSON WRITERS"),
      h("h1", null, "Lesson self-test"),
      MD.el("This checks every lesson the same way your code is checked: each **solution** should pass, each **starter** should not pass yet, and the coach's game code should pass the lessons that power Gridiron Drive. Run it after you add or change lessons (see `docs/ADDING-LESSONS.md`). It takes about 15 seconds and doesn't change your progress."),
      h("div", { class: "row mt-1" }, startBtn),
      h("div", { class: "mt-2" }, bar),
      status,
      results));

    return () => { cancelled = true; host.remove(); };
  }

  return { render };
})();
