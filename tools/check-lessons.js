/* =========================================================
   check-lessons.js: tests every lesson automatically.

   Run it with:   node tools/check-lessons.js
   It checks that:
   - every lesson's solution passes all of its checks
   - starter code does NOT pass (so there is something to do)
   - "order" lessons pass in the right order only
   - quiz answers point at a real option
   - the coach's game code passes the same checks your code
     has to pass (so the game and the lessons agree)
   Web page lessons (Film Room) need a browser, so they are
   only checked for their fields here.
   ========================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const fakeStore = { lessons: {}, slots: {}, stats: { lessonsDone: 0 }, lastLesson: null, profile: {}, settings: {} };
const context = vm.createContext({
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  window: { matchMedia: () => ({ matches: false }) },
  Store: { get: () => fakeStore, update: () => {} },
  Bus: { on: () => () => {}, emit: () => {} },
});

for (const file of ["js/lib/util.js", "js/lib/markdown.js", "js/code/tokenizer.js", "js/code/guard.js", "js/code/harness.js", "js/content/curriculum.js"]) {
  vm.runInContext(read(file), context, { filename: file });
}
const chapterFiles = fs.readdirSync(path.join(root, "js/content/chapters")).filter((f) => f.endsWith(".js")).sort();
for (const f of chapterFiles) vm.runInContext(read("js/content/chapters/" + f), context, { filename: f });
vm.runInContext(read("js/games/slots.js"), context, { filename: "slots.js" });

const { Curriculum, Harness, Guard, MD, Slots } = vm.runInContext("({ Curriculum, Harness, Guard, MD, Slots })", context);

let problems = 0;
let checked = 0;
const fail = (lesson, msg) => { problems++; console.log(`  ✗ ${lesson.id}: ${msg}`); };

function job(lesson, code) {
  return {
    code: Guard.instrument(code).code,
    prefix: lesson.given ? MD.dedent(lesson.given) : "",
    exports: lesson.exports || [],
    tests: (lesson.tests || []).map((t) => ({ name: t.name, src: t.run.toString() })),
    limit: lesson.loopLimit || 1000000,
    api: lesson.api || null,
    settleMs: 0,
    testTimeout: lesson.testTimeout || 2500,
  };
}

function describe(res) {
  if (res.error) return `${res.phase} error: ${res.error.name}: ${res.error.message}${res.error.line ? " (line " + res.error.line + ")" : ""}`;
  return res.results.filter((r) => !r.pass).map((r) => `"${r.name}" -> ${r.message || (r.error && r.error.message)}`).join("; ");
}

const REQUIRED = ["id", "title", "mission"];

(async () => {
  const ids = new Set();
  for (const ch of Curriculum.chapters()) {
    console.log(`Chapter ${ch.number}: ${ch.title} (${ch.lessons.length} lessons)`);
    if (!ch.plain || !ch.intro || !Array.isArray(ch.skills)) console.log(`  ! chapter ${ch.id} is missing plain/intro/skills`);
    for (const lesson of ch.lessons) {
      checked++;
      if (ids.has(lesson.id)) fail(lesson, "duplicate id");
      ids.add(lesson.id);
      for (const f of REQUIRED) if (!lesson[f]) fail(lesson, `missing field "${f}"`);

      if (lesson.type === "quiz" || lesson.type === "predict") {
        if (!Array.isArray(lesson.options) || lesson.options.length < 2) fail(lesson, "needs at least 2 options");
        else if (!(lesson.answer >= 0 && lesson.answer < lesson.options.length)) fail(lesson, "answer index is out of range");
        if (!lesson.question) fail(lesson, "missing question");
        continue;
      }
      if (lesson.type === "play") {
        if (!lesson.event) fail(lesson, "play lessons need an event");
        continue;
      }
      if (!lesson.tests || !lesson.tests.length) { fail(lesson, "no tests"); continue; }
      if (lesson.type === "page") {
        if (!lesson.html) fail(lesson, "page lessons need html");
        if (!lesson.solution) fail(lesson, "missing solution");
        continue; // needs a real browser DOM
      }

      if (lesson.type === "order") {
        if (!Array.isArray(lesson.lines) || lesson.lines.length < 3) { fail(lesson, "order lessons need 3+ lines"); continue; }
        const right = await Harness.run(job(lesson, lesson.lines.join("\n")));
        if (!right.ok) fail(lesson, "correct order does not pass: " + describe(right));
        const wrong = await Harness.run(job(lesson, lesson.lines.slice().reverse().join("\n")));
        if (wrong.ok) fail(lesson, "reversed order also passes (make the order matter)");
        continue;
      }

      if (!lesson.solution) { fail(lesson, "missing solution"); continue; }
      const sol = await Harness.run(job(lesson, MD.dedent(lesson.solution)));
      if (!sol.ok) fail(lesson, "solution does not pass: " + describe(sol));
      const starter = await Harness.run(job(lesson, MD.dedent(lesson.starter || "")));
      if (starter.ok) fail(lesson, "starter code already passes (nothing to do)");
      if (!lesson.hints || lesson.hints.length < 2) fail(lesson, "needs at least 2 hints");

      // The coach's version must pass the same checks.
      if (lesson.slot) {
        const slots = Array.isArray(lesson.slot) ? lesson.slot : [lesson.slot];
        let coachCode = "";
        for (const s of slots) {
          const fn = Slots.coach[s];
          if (!fn) { fail(lesson, `slot "${s}" has no coach function`); continue; }
          coachCode += "function " + fn.toString().replace(/^function\s*/, "") + "\n";
        }
        const helperNames = (lesson.coachHelpers || []);
        for (const hname of helperNames) coachCode += "function " + Slots.coach[hname].toString().replace(/^function\s*/, "") + "\n";
        // Style checks ("you used brackets") test how YOU wrote it, so the coach skips them.
        const coachLesson = Object.assign({}, lesson, { tests: lesson.tests.filter((t) => !t.style) });
        const coach = await Harness.run(job(coachLesson, coachCode + (lesson.coachExtra || "")));
        if (!coach.ok) fail(lesson, "COACH version fails the lesson checks: " + describe(coach));
      }
    }
  }
  // Every game slot should be taught by some lesson.
  for (const d of Slots.DEFS) {
    const taught = Curriculum.all().some((l) => (Array.isArray(l.slot) ? l.slot.includes(d.id) : l.slot === d.id));
    if (!taught) console.log(`  ! slot ${d.id} is not taught by any lesson yet`);
  }
  console.log(`\nChecked ${checked} lessons. ${problems ? problems + " problem(s) found." : "All good!"}`);
  process.exit(problems ? 1 : 0);
})();
