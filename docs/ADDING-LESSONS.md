# Writing your own lessons

Lessons live in `js/content/chapters/`. Each file adds one chapter with `Curriculum.addChapter({ ... })`. To add a chapter, make a new file there and add a `<script>` line for it in `index.html` (next to the other chapters).

After any change, run the checker. It runs every lesson's solution and starter code:

```bash
node tools/check-lessons.js
```

Web-page lessons (`type: "page"`) need a real browser, so the Node checker only checks their fields. For the complete check, open the app and go to **Settings, Run the lesson self-test** (the `#/selftest` page). It runs every lesson, including web pages, exactly the way a learner's code runs.

---

## A chapter

```js
Curriculum.addChapter({
  id: "c13",                 // unique
  number: 13,                // order on the Learn page
  title: "Overtime",         // playful title
  plain: "Recursion: functions that call themselves", // plain-language subtitle (always add one)
  skills: ["recursion", "base cases"],
  intro: `A short Markdown intro.`,
  lessons: [ /* lessons below */ ],
});
```

## A code lesson

```js
{
  id: "c13-countdown",           // unique, used in the address bar
  title: "Count it down",
  type: "code",                  // code | debug | order | predict | quiz | page | play
  minutes: 4,                    // honest time estimate (shown to the learner)
  xp: 20,                        // optional (defaults by type)
  mission: "One sentence: what to do.",
  notes: `Markdown. Short bullets. Explain the idea in plain words.`,
  example: { code: `console.log("worked example");`, caption: "What it shows." },
  task: "Exactly what to write. Numbered steps if there are several.",
  given: `const roster = [];`,   // optional code the learner can use (shown read-only)
  starter: `function countdown(n) {\n  \n}\n`,
  solution: `function countdown(n) {\n  return n <= 0 ? [] : [n, ...countdown(n - 1)];\n}`,
  exports: ["countdown"],        // names the checks need from the learner's code
  tests: [
    { name: "`countdown(3)` is [3, 2, 1]", run: (t, u) => t.deepEqual(u.countdown(3), [3, 2, 1]) },
  ],
  hints: ["A gentle nudge.", "A bigger hint.", "Nearly the answer."],
  transfer: "Where else this skill is used, outside football.",
  football: "Optional football fact.",
  card: { title: "Recursion", summary: "...", code: `...`, uses: ["...", "..."] }, // adds a Playbook card
}
```

### Writing checks

Each check's `run(t, u, ctx)` function is sent to a separate thread, so it can only use its three parameters (and normal JavaScript like `Math` or `JSON`):

- `u` holds the learner's values listed in `exports`, for example `u.countdown`.
- `ctx.logs` is everything the code printed. `ctx.code` is the code text. `ctx.wait(ms)` waits.
- `t` has the checks:

| Check | Use it for |
|---|---|
| `t.equal(actual, expected, hint)` | exact values (numbers, strings, true/false) |
| `t.deepEqual(actual, expected, hint)` | arrays and objects |
| `t.near(actual, expected, tolerance, hint)` | decimals |
| `t.ok(condition, message)` | anything else |
| `t.type(value, "number")` | number, string, boolean, object, array, function |
| `t.isFunction(value, "name")` | "did they write the function?" |
| `t.defined(value, "name")` | "did they create the variable?" |
| `t.logged("text")` | "did they print this?" |

Write check names as plain sentences, and write failure messages as **kind, specific next steps** ("Use `>=` so 10 yards counts"), never as judgments.

Each check runs on a fresh copy of the learner's code, so checks don't affect each other. Checks can be `async` (for Promise lessons).

Mark checks about *style* (like "used a for loop") with `style: true`. The checker skips those when testing the coach's game code.

## Other lesson types

- **debug**: like code, but the starter has a bug to fix.
- **order** (Parsons problem): give `lines: [...]` in the correct order. The app shuffles them. Checks run on the assembled code.
- **predict** and **quiz**: `question`, optional `code`, `options` (strings or `{ text, why }`), `answer` (index), `explain`.
- **page** (a web page lesson): add `html` and optional `css`. Checks can use `document`.
- **play**: a mission in a game. Add `game: "drive"` and `event`, one of `play`, `firstdown`, `td`, `catch`, `run10`, `broke`, `juke`, `fg`, `win`.

## Powering the game ("slots")

To make a lesson's function run part of Gridiron Drive, add `slot: "functionName"` to the lesson. The slot must exist in `js/games/slots.js`, with the coach's version in `coach` and a safety `check` in `DEFS`. The checker confirms the coach's version passes the lesson's checks, so the lesson and the game always agree.

Optional: `toy: "move"` adds a live Preview tab. Toys are in `js/games/toys.js` (`scoreboard`, `downs`, `move`, `throw`, `chase`, `grid`, `clock`).

## Writing style (from the research)

- Plain, literal language. Football words are fine, but put them in `[[double brackets]]` so they link to the glossary.
- Short paragraphs and bullets. No walls of text.
- No italics (they're harder to read). Use **bold** for emphasis.
- Show a worked example with real numbers before asking for code.
- Every lesson should take about 2 to 5 minutes. Split bigger ideas into more lessons.
