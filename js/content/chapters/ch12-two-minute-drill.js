/* =========================================================
   Chapter 12: Two-Minute Drill
   JSON, saving data, timers, Promises, async/await, fetch.
   ========================================================= */
Curriculum.addChapter({
  id: "c12",
  number: 12,
  title: "Two-Minute Drill",
  plain: "Timers, async code, JSON, and saving data",
  skills: ["JSON", "localStorage", "setTimeout", "setInterval", "Promises", "async / await", "fetch and APIs"],
  intro: `
    In the two-minute drill, timing is everything. Real apps deal with time too: waiting for a server, counting down, saving your progress for next time.

    This chapter covers the tools for that. They're the last big pieces you need to build your own web apps, like the one you're using right now. (CodeHawks saves your progress with exactly these tools.)
  `,
  lessons: [
    {
      id: "c12-json",
      title: "Save the game as text",
      type: "code",
      minutes: 4,
      mission: "Write `saveGame(game)` and `loadGame(text)` using JSON.",
      notes: `
        [[JSON]] is a text format for data. It looks almost exactly like JavaScript objects, which makes it perfect for saving and sending data.

        - \`JSON.stringify(obj)\` turns an object into text.
        - \`JSON.parse(text)\` turns the text back into an object.
      `,
      example: { code: `const text = JSON.stringify({ down: 3, toGo: 4 });\nconsole.log(text); // {"down":3,"toGo":4}\nconst back = JSON.parse(text);\nconsole.log(back.toGo); // 4`, caption: "Object to text, and back again." },
      task: "1. `saveGame(game)` returns `JSON.stringify(game)`.\n2. `loadGame(text)` returns `JSON.parse(text)`.",
      starter: `function saveGame(game) {\n  \n}\n\nfunction loadGame(text) {\n  \n}\n`,
      solution: `function saveGame(game) {\n  return JSON.stringify(game);\n}\n\nfunction loadGame(text) {\n  return JSON.parse(text);\n}`,
      exports: ["saveGame", "loadGame"],
      tests: [
        { name: "`saveGame` returns text", run: (t, u) => t.type(u.saveGame({ home: 7, away: 3 }), "string") },
        { name: "A full round trip keeps every value", run: (t, u) => { const g = { home: 7, away: 3, quarter: 2, drives: [35, 20] }; t.deepEqual(u.loadGame(u.saveGame(g)), g); } },
        { name: "`loadGame` reads JSON text", run: (t, u) => { const g = u.loadGame("{\"down\":3,\"toGo\":4}"); t.equal(g.down, 3); t.equal(g.toGo, 4); } },
      ],
      hints: [
        "saveGame: `return JSON.stringify(game);`",
        "loadGame: `return JSON.parse(text);`",
      ],
      transfer: "JSON is how almost all web data travels: APIs, config files, save files, and the backup file CodeHawks lets you download.",
      card: {
        title: "JSON",
        summary: "`JSON.stringify(obj)` makes text. `JSON.parse(text)` makes the object again.",
        code: `const text = JSON.stringify(game);\nconst game2 = JSON.parse(text);`,
        uses: ["saving data", "APIs", "config files"],
      },
    },
    {
      id: "c12-storage",
      title: "Remember the high score",
      type: "code",
      minutes: 5,
      mission: "Save a high score in `localStorage` so it's still there next time.",
      notes: `
        [[localStorage]] is a small storage space in the browser that **survives** closing the page.

        - \`localStorage.setItem("best", "20")\` saves text under a name.
        - \`localStorage.getItem("best")\` reads it back (or \`null\` if nothing is saved).

        It only stores **text**, so turn numbers into text when saving (\`String(n)\`), and back into numbers when reading (\`Number(text)\`).
      `,
      task: "1. `getHighScore()` returns the saved `\"best\"` value as a number, or 0 if there isn't one.\n2. `saveHighScore(score)` saves `score` only if it's higher than the current best, and returns the best score.",
      starter: `function getHighScore() {\n  \n}\n\nfunction saveHighScore(score) {\n  \n}\n`,
      solution: `function getHighScore() {\n  return Number(localStorage.getItem("best")) || 0;\n}\n\nfunction saveHighScore(score) {\n  const best = getHighScore();\n  if (score > best) {\n    localStorage.setItem("best", String(score));\n    return score;\n  }\n  return best;\n}`,
      exports: ["getHighScore", "saveHighScore"],
      tests: [
        { name: "Nothing saved yet: 0", run: (t, u) => t.equal(u.getHighScore(), 0) },
        { name: "A first score becomes the best", run: (t, u) => { t.equal(u.saveHighScore(10), 10); t.equal(u.getHighScore(), 10); } },
        { name: "A lower score doesn't replace it", run: (t, u) => { u.saveHighScore(10); t.equal(u.saveHighScore(5), 10); t.equal(u.getHighScore(), 10); } },
        { name: "A higher score replaces it", run: (t, u) => { u.saveHighScore(10); t.equal(u.saveHighScore(20), 20); t.equal(u.getHighScore(), 20); } },
      ],
      hints: [
        "getHighScore: `return Number(localStorage.getItem(\"best\")) || 0;`",
        "saveHighScore: compare with `getHighScore()`, and if it's higher, `localStorage.setItem(\"best\", String(score));`",
      ],
      transfer: "localStorage remembers settings, drafts, and progress in web apps. CodeHawks saves all of your progress this way.",
      card: {
        title: "localStorage",
        summary: "Save text that survives page reloads: `setItem(key, text)`, `getItem(key)`. Convert numbers with String() and Number().",
        code: `localStorage.setItem("best", String(20));\nconst best = Number(localStorage.getItem("best")) || 0;`,
        uses: ["settings", "high scores", "drafts"],
      },
    },
    {
      id: "c12-timeout",
      title: "Snap after a delay",
      type: "code",
      minutes: 5,
      settleMs: 300,
      mission: "Write `delayedHike(callback)` that calls `callback(\"Hike!\")` after 100 milliseconds.",
      notes: `
        [[setTimeout]] runs a function **later**:

        \`setTimeout(() => { ... }, 100);\` runs after 100 milliseconds (0.1 seconds).

        The code after setTimeout doesn't wait: it keeps going right away. That's why we pass in a [[callback]]: a function to call when the time is up.
      `,
      example: { code: `console.log("Set...");\nsetTimeout(() => console.log("Hut!"), 500);\nconsole.log("Waiting");\n// prints: Set... / Waiting / Hut!`, caption: "\"Hut!\" comes last, even though it's written second." },
      task: "Inside `delayedHike`, use `setTimeout` so that after 100 ms it calls `callback(\"Hike!\")`.",
      starter: `function delayedHike(callback) {\n  \n}\n\ndelayedHike((word) => console.log(word));\n`,
      solution: `function delayedHike(callback) {\n  setTimeout(() => {\n    callback("Hike!");\n  }, 100);\n}\n\ndelayedHike((word) => console.log(word));`,
      exports: ["delayedHike"],
      tests: [
        { name: "It calls back with `\"Hike!\"`", run: async (t, u) => { const word = await new Promise((resolve) => u.delayedHike(resolve)); t.equal(word, "Hike!"); } },
        { name: "It waits instead of calling right away", run: (t, u) => { let called = false; u.delayedHike(() => { called = true; }); t.equal(called, false, "Use setTimeout so the callback happens later, not immediately."); } },
      ],
      hints: [
        "`setTimeout(() => { ... }, 100);`",
        "Inside the arrow function: `callback(\"Hike!\");`",
      ],
      transfer: "Delays run toast messages that fade out, auto-save after you stop typing, and \"are you still watching?\" prompts.",
      card: {
        title: "setTimeout and callbacks",
        summary: "`setTimeout(fn, ms)` runs fn later. Other code doesn't wait for it.",
        code: `setTimeout(() => callback("Hike!"), 100);`,
        uses: ["delays", "auto-save", "notifications"],
      },
    },
    {
      id: "c12-promise",
      title: "A promise of a snap",
      type: "code",
      minutes: 5,
      mission: "Write `waitForSnap(ms)` that returns a Promise which resolves to `\"snapped\"`.",
      notes: `
        A [[Promise]] is an object that stands for a value that will arrive **later**. It either resolves (success) or rejects (failure).

        Make one with \`new Promise((resolve) => { ... })\` and call \`resolve(value)\` when the value is ready.
      `,
      example: { code: `function wait(ms) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("done"), ms);\n  });\n}`, caption: "resolve hands over the value when the time is up." },
      task: "`waitForSnap(ms)` returns a new Promise that resolves with `\"snapped\"` after `ms` milliseconds.",
      starter: `function waitForSnap(ms) {\n  return new Promise((resolve) => {\n    \n  });\n}\n`,
      solution: `function waitForSnap(ms) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("snapped"), ms);\n  });\n}`,
      exports: ["waitForSnap"],
      tests: [
        { name: "It returns a Promise", run: (t, u) => { const p = u.waitForSnap(10); t.ok(p && typeof p.then === "function", "Return new Promise(...)."); } },
        { name: "It resolves with `\"snapped\"`", run: async (t, u) => t.equal(await u.waitForSnap(20), "snapped") },
      ],
      hints: [
        "The starter already returns `new Promise((resolve) => { ... })`. You only fill in the inside.",
        "Inside the Promise: `setTimeout(() => resolve(\"snapped\"), ms);`",
      ],
      transfer: "Promises are how JavaScript handles anything slow: loading data, reading files, waiting for permissions.",
      card: {
        title: "Promises",
        summary: "A value that arrives later. Create with `new Promise((resolve) => ...)`.",
        code: `return new Promise((resolve) => {\n  setTimeout(() => resolve("done"), ms);\n});`,
        uses: ["loading data", "timers", "anything slow"],
      },
    },
    {
      id: "c12-async",
      title: "async and await",
      type: "code",
      minutes: 5,
      mission: "Write an `async` function that `await`s the snap.",
      notes: `
        [[await]] pauses an [[async]] function until a Promise finishes, then gives you its value. It lets slow code read top to bottom, like normal code.

        - Put \`async\` before \`function\`.
        - Inside, \`const x = await somePromise;\`
        - An async function always returns a Promise.
      `,
      given: `function waitForSnap(ms) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("snapped"), ms);\n  });\n}`,
      task: "Write `async function runPlay()` that awaits `waitForSnap(30)` and returns the result plus `\"!\"` (so `\"snapped!\"`).",
      starter: `async function runPlay() {\n  \n}\n`,
      solution: `async function runPlay() {\n  const result = await waitForSnap(30);\n  return result + "!";\n}`,
      exports: ["runPlay"],
      tests: [
        { name: "`runPlay()` gives `\"snapped!\"`", run: async (t, u) => t.equal(await u.runPlay(), "snapped!") },
        { name: "It's async (returns a Promise)", run: (t, u) => { const p = u.runPlay(); t.ok(p && typeof p.then === "function", "Put async in front of function."); } },
      ],
      hints: [
        "`const result = await waitForSnap(30);`",
        "`return result + \"!\";`",
      ],
      transfer: "async/await is the modern way to write code that waits for servers, files, and timers.",
      card: {
        title: "async / await",
        summary: "`await` waits for a Promise inside an `async` function, so slow code reads like normal code.",
        code: `async function go() {\n  const x = await waitForSnap(30);\n  return x;\n}`,
        uses: ["loading data", "step-by-step flows", "APIs"],
      },
    },
    {
      id: "c12-fetch",
      title: "Get the roster from a server",
      type: "code",
      minutes: 6,
      api: { "/api/roster": [{ name: "Sam", number: 12, position: "QB" }, { name: "Kai", number: 22, position: "RB" }, { name: "Jo", number: 88, position: "WR" }, { name: "Lee", number: 4, position: "K" }] },
      mission: "Use `fetch` to load the roster from the team's API and return the player names.",
      notes: `
        [[fetch]] asks a server for data. It's how web pages talk to an [[API]]. It returns a Promise, so you \`await\` it:

        1. \`const res = await fetch("/api/roster");\` (the response)
        2. \`const data = await res.json();\` (the JSON turned into objects)

        In this lesson, CodeHawks pretends to be the server, so it works offline.
      `,
      task: "Write `async function getRosterNames()` that fetches `/api/roster` and returns an array of just the names: `[\"Sam\", \"Kai\", \"Jo\", \"Lee\"]`.",
      starter: `async function getRosterNames() {\n  \n}\n`,
      solution: `async function getRosterNames() {\n  const res = await fetch("/api/roster");\n  const players = await res.json();\n  return players.map((p) => p.name);\n}`,
      exports: ["getRosterNames"],
      tests: [
        { name: "It returns the four names in order", run: async (t, u) => t.deepEqual(await u.getRosterNames(), ["Sam", "Kai", "Jo", "Lee"]) },
      ],
      hints: [
        "`const res = await fetch(\"/api/roster\");` then `const players = await res.json();`",
        "`return players.map((p) => p.name);`",
      ],
      transfer: "Weather apps, sports score apps, and social feeds all fetch JSON from APIs. Real sports data APIs work just like this.",
      card: {
        title: "fetch and APIs",
        summary: "`await fetch(url)` then `await res.json()` to get data from a server.",
        code: `const res = await fetch("/api/roster");\nconst data = await res.json();`,
        uses: ["live data", "sports scores", "any web API"],
      },
    },
    {
      id: "c12-interval",
      title: "The play clock countdown",
      type: "code",
      minutes: 6,
      mission: "Write `countdown(from, onTick, onDone)` with `setInterval`, and stop it at 0.",
      notes: `
        [[setInterval]] runs a function **again and again**. It returns an id; pass that id to \`clearInterval(id)\` to stop it. If you forget to stop it, it runs forever.

        The play clock counts down every second. Here it ticks every **10 milliseconds**, so the check is quick.
      `,
      example: { code: `let n = 3;\nconst id = setInterval(() => {\n  n -= 1;\n  if (n === 0) clearInterval(id);\n}, 1000);`, caption: "Save the id so you can stop it." },
      task: "Count down from `from` every 10 ms. Each tick: subtract 1 and call `onTick(n)`. When `n` reaches 0, stop the interval and call `onDone()`.",
      starter: `function countdown(from, onTick, onDone) {\n  let n = from;\n  const id = setInterval(() => {\n    \n  }, 10);\n}\n`,
      solution: `function countdown(from, onTick, onDone) {\n  let n = from;\n  const id = setInterval(() => {\n    n -= 1;\n    onTick(n);\n    if (n <= 0) {\n      clearInterval(id);\n      onDone();\n    }\n  }, 10);\n}`,
      exports: ["countdown"],
      tests: [
        { name: "From 3 it ticks 2, 1, 0, then finishes", run: async (t, u) => { const ticks = await new Promise((resolve) => { const seen = []; u.countdown(3, (n) => seen.push(n), () => resolve(seen)); }); t.deepEqual(ticks, [2, 1, 0]); } },
        { name: "It stops after reaching 0", run: async (t, u, ctx) => { const seen = []; await new Promise((resolve) => u.countdown(2, (n) => seen.push(n), resolve)); await ctx.wait(80); t.equal(seen.length, 2, "Call clearInterval(id) when n reaches 0, or it keeps ticking."); } },
      ],
      hints: [
        "Each tick: `n -= 1;` then `onTick(n);`",
        "Then: `if (n <= 0) { clearInterval(id); onDone(); }`",
      ],
      transfer: "Intervals run clocks, slideshows, auto-refreshing dashboards, and game timers.",
      football: "The NFL play clock is 40 seconds after most plays. If it hits 0 before the snap, it's a delay of game penalty: 5 yards.",
      card: {
        title: "setInterval and clearInterval",
        summary: "`const id = setInterval(fn, ms)` repeats. `clearInterval(id)` stops it.",
        code: `const id = setInterval(tick, 1000);\n// later:\nclearInterval(id);`,
        uses: ["clocks", "slideshows", "polling"],
      },
    },
    {
      id: "c12-debug-await",
      title: "Fix the fumble: forgot to await",
      type: "debug",
      minutes: 4,
      api: { "/api/roster": [{ name: "Sam" }, { name: "Kai" }, { name: "Jo" }, { name: "Lee" }] },
      mission: "Fix `getRosterSize()` so it returns 4.",
      notes: `
        Without \`await\`, you get the **Promise** instead of the value inside it. A Promise doesn't have \`.json()\` or \`.length\`, so things break in confusing ways.

        If an error mentions something "is not a function" or you see \`Promise { <pending> }\`, look for a missing \`await\`.
      `,
      task: "Run it, read the error, and add the missing `await`s.",
      starter: `async function getRosterSize() {\n  const res = fetch("/api/roster");\n  const players = res.json();\n  return players.length;\n}\n`,
      solution: `async function getRosterSize() {\n  const res = await fetch("/api/roster");\n  const players = await res.json();\n  return players.length;\n}`,
      exports: ["getRosterSize"],
      tests: [
        { name: "`getRosterSize()` gives 4", run: async (t, u) => t.equal(await u.getRosterSize(), 4) },
      ],
      hints: [
        "`fetch` and `res.json()` both return Promises.",
        "Put `await` in front of both: `await fetch(...)` and `await res.json()`.",
      ],
      transfer: "Missing await is the number one async bug. You'll recognize it instantly from now on.",
    },
    {
      id: "c12-cross-weather",
      title: "Cross-Training: a weather widget",
      type: "code",
      cross: true,
      minutes: 5,
      api: { "/api/weather": { city: "Seattle", tempF: 52, sky: "Cloudy" } },
      mission: "Fetch the weather and return a short forecast string.",
      notes: `
        Same skills, new app: fetch JSON, read its properties, and format a message.
      `,
      task: "Write `async function getForecast()` that fetches `/api/weather` and returns `CITY: TEMP°F, SKY`, like `Seattle: 52°F, Cloudy`.",
      starter: `async function getForecast() {\n  \n}\n`,
      solution: "async function getForecast() {\n  const res = await fetch(\"/api/weather\");\n  const w = await res.json();\n  return `${w.city}: ${w.tempF}°F, ${w.sky}`;\n}",
      exports: ["getForecast"],
      tests: [
        { name: "It returns `Seattle: 52°F, Cloudy`", run: async (t, u) => t.equal(await u.getForecast(), "Seattle: 52°F, Cloudy") },
      ],
      hints: [
        "Fetch and parse like the roster lesson.",
        "Return a template literal: `${w.city}: ${w.tempF}°F, ${w.sky}`",
      ],
      transfer: "This is a real widget pattern. Swap in a real weather API and you've built a weather app.",
    },
    {
      id: "c12-final-quiz",
      title: "What will you build next?",
      type: "quiz",
      minutes: 2,
      mission: "One last question about using your skills on your own projects.",
      question: "You want to build a **fantasy football tracker** website next. Which skills from CodeHawks would you use?",
      options: [
        { text: "Only the football rules", why: "The rules help, but a website needs much more than that." },
        { text: "Objects and arrays for players, functions for scoring, the DOM for the page, and fetch, JSON, and localStorage for data", why: "Exactly. You already know every piece. That's the point of all the Cross-Training: these skills are yours, for any project." },
        { text: "None. Websites need a different language.", why: "Websites run on JavaScript, the language you just learned." },
        { text: "Only console.log", why: "console.log is great for checking your work, but you know a lot more than that now." },
      ],
      answer: 1,
      explain: `**You did it.** Where to go next:
- Build something small of your own, using the **Playbook** as your cheat sheet.
- [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn) for looking things up.
- [freeCodeCamp](https://www.freecodecamp.org/) and [The Odin Project](https://www.theodinproject.com/) for more free projects.
- Open CodeHawks' own code (the \`js\` folder). Every game in the Arcade uses ideas you now understand.`,
    },
  ],
});
