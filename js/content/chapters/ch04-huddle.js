/* =========================================================
   Chapter 4: The Huddle
   Objects: grouping related data. Properties, methods,
   returning objects, lookup tables, nested objects.
   ========================================================= */
Curriculum.addChapter({
  id: "c4",
  number: 4,
  title: "The Huddle",
  plain: "Objects: keeping related data together",
  skills: ["objects", "properties", "dot and bracket notation", "methods", "this", "returning objects", "nested objects"],
  intro: `
    In the huddle, everything about the next play is together in one place. An **object** does that for data: a player's name, number, and stats live together under one name.

    You'll write the function that **moves the chains** in Gridiron Drive, and you'll **design your own player**, who joins the game as your running back.
  `,
  lessons: [
    {
      id: "c4-object",
      title: "Build a player",
      type: "code",
      minutes: 3,
      mission: "Create an object called `qb` with a `name`, a `number`, and a `position`.",
      notes: `
        An [[object]] groups values under names, in curly braces. Each named value is a [[property]].

        - Write \`name: value\` pairs, separated by commas.
        - Read a property with a dot: \`qb.name\`.
      `,
      example: { code: `const kicker = {\n  name: "Lee",\n  number: 4,\n  position: "K",\n};\nconsole.log(kicker.name); // Lee`, caption: "Three properties, one object." },
      task: "Create `const qb` with:\n- `name`: any name, as a string\n- `number`: `12`\n- `position`: `\"QB\"`\n\nThen print `qb.name`.",
      starter: `const qb = {\n  \n};\n\n`,
      solution: `const qb = {\n  name: "Sam",\n  number: 12,\n  position: "QB",\n};\n\nconsole.log(qb.name);`,
      exports: ["qb"],
      tests: [
        { name: "`qb` is an object", run: (t, u) => { t.defined(u.qb, "qb"); t.type(u.qb, "object"); } },
        { name: "`qb.position` is `\"QB\"`", run: (t, u) => t.equal(u.qb.position, "QB") },
        { name: "`qb.number` is the number 12", run: (t, u) => t.equal(u.qb.number, 12, "Write number: 12 (no quotes).") },
        { name: "`qb.name` is a name, and it's printed", run: (t, u) => { t.type(u.qb.name, "string"); t.ok(u.qb.name.length > 0, "Give the QB a name."); t.logged(u.qb.name, "Print it with console.log(qb.name);"); } },
      ],
      hints: [
        "Inside the braces: `name: \"Sam\",` then `number: 12,` then `position: \"QB\",`",
        "Then: `console.log(qb.name);`",
      ],
      transfer: "Objects describe real things in every app: a user `{ name, email }`, a product `{ title, price }`, a message `{ text, time }`.",
      card: {
        title: "Objects",
        summary: "Group related values: `{ key: value, ... }`. Read with a dot: `obj.key`.",
        code: `const qb = { name: "Sam", number: 12 };\nconsole.log(qb.name);`,
        uses: ["users and profiles", "products", "game characters"],
      },
    },
    {
      id: "c4-dot",
      title: "Update the stats",
      type: "code",
      minutes: 3,
      mission: "Record a 25-yard touchdown run in the `stats` object.",
      notes: `
        You can change a property the same way you change a variable:

        - \`stats.yards = stats.yards + 25;\`
        - Or shorter: \`stats.yards += 25;\`

        \`+=\` means "add to what's already there". Even though \`stats\` was made with \`const\`, its properties can change. \`const\` only stops you from replacing the whole object.
      `,
      given: `const stats = { carries: 0, yards: 0, touchdowns: 0 };`,
      task: "The running back just ran 25 yards for a touchdown. Update `stats`:\n- `carries` goes up by 1\n- `yards` goes up by 25\n- `touchdowns` goes up by 1\n\nThen print `stats.yards`.",
      starter: `// stats already exists: { carries: 0, yards: 0, touchdowns: 0 }\n\n`,
      solution: `stats.carries += 1;\nstats.yards += 25;\nstats.touchdowns += 1;\nconsole.log(stats.yards);`,
      exports: ["stats"],
      tests: [
        { name: "`carries` is 1", run: (t, u) => t.equal(u.stats.carries, 1) },
        { name: "`yards` is 25", run: (t, u) => t.equal(u.stats.yards, 25) },
        { name: "`touchdowns` is 1", run: (t, u) => t.equal(u.stats.touchdowns, 1) },
        { name: "The console shows `25`", run: (t) => t.logged("25") },
      ],
      hints: [
        "`stats.carries += 1;` adds one carry.",
        "Do the same for yards (+= 25) and touchdowns (+= 1), then `console.log(stats.yards);`",
      ],
      transfer: "Updating properties is how apps track state: a cart's item count, a player's health, unread messages.",
      card: {
        title: "Updating properties",
        summary: "Change a property with `obj.key = value` or `obj.key += amount`. A `const` object's properties can still change.",
        code: `stats.yards += 25;\nstats.touchdowns += 1;`,
        uses: ["counters", "game state", "settings"],
      },
    },
    {
      id: "c4-nextdown",
      title: "Moving the chains",
      type: "code",
      minutes: 6,
      slot: "nextDown",
      toy: "downs",
      mission: "Write `nextDown(down, yardsGained, yardsToGo)`. It runs the downs in Gridiron Drive.",
      notes: `
        A function can only return **one** value. But that value can be an object, which can hold many values.

        After every play, the game needs two answers: the next **down** and the **yards to go**. So return them together:

        - First down (gained at least the yards to go): \`{ down: 1, toGo: 10 }\`
        - Failed on 4th down: \`{ turnover: true }\`
        - Otherwise: the next down, with fewer yards to go: \`{ down: down + 1, toGo: yardsToGo - yardsGained }\`
      `,
      example: { code: `function playResult(gain) {\n  return { gain: gain, bigPlay: gain >= 20 };\n}\nconst r = playResult(25);\nconsole.log(r.bigPlay); // true`, caption: "One return, two answers inside an object." },
      task: "Write `nextDown` using the three rules above. Check the first-down rule first, then the 4th-down rule. Then try the **Preview** tab: run plays and watch your downs update.",
      starter: `function nextDown(down, yardsGained, yardsToGo) {\n  // 1. first down?\n\n  // 2. failed on 4th down?\n\n  // 3. next down\n}\n`,
      solution: `function nextDown(down, yardsGained, yardsToGo) {\n  if (yardsGained >= yardsToGo) {\n    return { down: 1, toGo: 10 };\n  }\n  if (down === 4) {\n    return { turnover: true };\n  }\n  return { down: down + 1, toGo: yardsToGo - yardsGained };\n}`,
      exports: ["nextDown"],
      tests: [
        { name: "1st and 10, gain 10: first down `{ down: 1, toGo: 10 }`", run: (t, u) => { const r = u.nextDown(1, 10, 10); t.type(r, "object"); t.equal(r.down, 1); t.equal(r.toGo, 10); } },
        { name: "1st and 10, gain 3: 2nd and 7", run: (t, u) => { const r = u.nextDown(1, 3, 10); t.type(r, "object"); t.equal(r.down, 2); t.equal(r.toGo, 7); } },
        { name: "3rd and 4, gain 2: 4th and 2", run: (t, u) => { const r = u.nextDown(3, 2, 4); t.equal(r.down, 4); t.equal(r.toGo, 2); } },
        { name: "4th and 2, gain 1: `{ turnover: true }`", run: (t, u) => { const r = u.nextDown(4, 1, 2); t.type(r, "object"); t.equal(r.turnover, true, "On 4th down without a first down, return { turnover: true }."); } },
        { name: "4th and 2, gain 5: still a first down", run: (t, u) => { const r = u.nextDown(4, 5, 2); t.equal(r.down, 1, "Check the first-down rule BEFORE the 4th-down rule."); t.equal(r.toGo, 10); } },
        { name: "2nd and 7, lose 3: 3rd and 10", run: (t, u) => { const r = u.nextDown(2, -3, 7); t.equal(r.down, 3); t.equal(r.toGo, 10, "Losing yards makes the distance longer: 7 - (-3) = 10."); } },
      ],
      hints: [
        "Rule 1: `if (yardsGained >= yardsToGo) { return { down: 1, toGo: 10 }; }`",
        "Rule 2: `if (down === 4) { return { turnover: true }; }`. Rule 3 is the last line: `return { down: down + 1, toGo: yardsToGo - yardsGained };`",
        "The order matters: a big gain on 4th down is still a first down, so rule 1 must come first.",
      ],
      transfer: "Returning an object is how functions report several things at once: a login result `{ ok, user }`, a search result `{ items, total }`.",
      football: "The officials on the sideline carry a 10-yard chain to measure first downs. That's where \"moving the chains\" comes from.",
      card: {
        title: "Returning objects",
        summary: "To give back several values, return one object that holds them.",
        code: `return { down: down + 1, toGo: yardsToGo - yardsGained };`,
        uses: ["results with details", "functions that report status", "API responses"],
      },
    },
    {
      id: "c4-lookup",
      title: "The scoring lookup table",
      type: "code",
      minutes: 5,
      slot: "pointsFor",
      toy: "scoreboard",
      mission: "Rewrite `pointsFor` with a lookup table object and bracket notation.",
      notes: `
        Remember your long else-if chain for points? An object can replace it. This is called a [[lookup table]].

        - Store each play's points as a property: \`{ TD: 6, FG: 3, ... }\`
        - Use **bracket notation** to look up a property by a variable: \`POINTS[play]\`
        - Keys like \`"2PT"\` that start with a number need quotes.

        If the key isn't in the object, you get \`undefined\`. \`|| 0\` turns that into 0.
      `,
      example: { code: `const JERSEY = { QB: 12, RB: 22 };\nconst pos = "RB";\nconsole.log(JERSEY[pos]); // 22\nconsole.log(JERSEY["K"] || 0); // 0`, caption: "Brackets let you use a variable as the key." },
      task: "1. Create `const POINTS` with `TD` 6, `FG` 3, `XP` 1, `\"2PT\"` 2, and `SAFETY` 2.\n2. Write `pointsFor(play)` that returns `POINTS[play] || 0`.",
      starter: `const POINTS = {\n  TD: 6,\n  // add the rest\n};\n\nfunction pointsFor(play) {\n  \n}\n`,
      solution: `const POINTS = {\n  TD: 6,\n  FG: 3,\n  XP: 1,\n  "2PT": 2,\n  SAFETY: 2,\n};\n\nfunction pointsFor(play) {\n  return POINTS[play] || 0;\n}`,
      exports: ["pointsFor", "POINTS"],
      tests: [
        { name: "TD 6, FG 3, XP 1", run: (t, u) => { t.equal(u.pointsFor("TD"), 6); t.equal(u.pointsFor("FG"), 3); t.equal(u.pointsFor("XP"), 1); } },
        { name: "2PT 2 and SAFETY 2", run: (t, u) => { t.equal(u.pointsFor("2PT"), 2); t.equal(u.pointsFor("SAFETY"), 2); } },
        { name: "Unknown plays score 0", run: (t, u) => t.equal(u.pointsFor("KNEEL"), 0, "Use || 0 so unknown plays give 0 instead of undefined.") },
        { name: "You used a lookup with brackets", style: true, run: (t, u, ctx) => t.ok(/POINTS\s*\[\s*\w+\s*\]/.test(ctx.code), "Look up the points with POINTS[play].") },
      ],
      hints: [
        "Add the missing lines inside POINTS: `FG: 3,` `XP: 1,` `\"2PT\": 2,` `SAFETY: 2,`",
        "The function is one line: `return POINTS[play] || 0;`",
      ],
      transfer: "Lookup tables are everywhere: country codes to names, keyboard keys to actions, item IDs to prices. They're faster to read than long if chains.",
      card: {
        title: "Bracket notation and lookup tables",
        summary: "`obj[key]` reads a property using a variable. An object of answers replaces a long if/else chain.",
        code: `const POINTS = { TD: 6, FG: 3 };\nreturn POINTS[play] || 0;`,
        uses: ["mapping codes to values", "translations", "settings"],
      },
    },
    {
      id: "c4-methods",
      title: "Give the runner a move",
      type: "code",
      minutes: 5,
      mission: "Add a `run(gain)` method to the `runner` object that adds yards and returns the total.",
      notes: `
        A [[method]] is a function stored inside an object. Inside a method, [[this]] means "the object this method belongs to".

        So inside \`runner.run()\`, \`this.yards\` is the runner's own yards.
      `,
      example: { code: `const kicker = {\n  made: 0,\n  kick() {\n    this.made += 1;\n    return this.made;\n  },\n};\nkicker.kick(); // 1\nkicker.kick(); // 2`, caption: "this.made is the kicker's own made count." },
      task: "Finish `runner`: add a method `run(gain)` that adds `gain` to `this.yards` and returns `this.yards`.",
      starter: `const runner = {\n  name: "Kai",\n  yards: 0,\n  // add run(gain) here\n};\n\nrunner.run(5);\nconsole.log(runner.yards);\n`,
      solution: `const runner = {\n  name: "Kai",\n  yards: 0,\n  run(gain) {\n    this.yards += gain;\n    return this.yards;\n  },\n};\n\nrunner.run(5);\nconsole.log(runner.yards);`,
      exports: ["runner"],
      tests: [
        { name: "`runner.run` is a method", run: (t, u) => { t.defined(u.runner, "runner"); t.isFunction(u.runner.run, "runner.run"); } },
        { name: "Running 5 then 7 makes 12 yards", run: (t, u) => { u.runner.yards = 0; u.runner.run(5); t.equal(u.runner.run(7), 12, "run should add gain to this.yards and return this.yards."); t.equal(u.runner.yards, 12, "Use this.yards so the runner's own yards change."); } },
        { name: "`run` returns the new total", run: (t, u) => { const before = u.runner.yards; t.equal(u.runner.run(3), before + 3); } },
      ],
      hints: [
        "Method shape: `run(gain) { ... },` inside the object.",
        "Two lines inside: `this.yards += gain;` and `return this.yards;`",
      ],
      transfer: "Methods are how objects \"do\" things: `cart.addItem()`, `video.play()`, `player.jump()`. You'll use them constantly.",
      card: {
        title: "Methods and this",
        summary: "A function inside an object is a method. `this` means the object itself.",
        code: `const runner = {\n  yards: 0,\n  run(gain) { this.yards += gain; },\n};`,
        uses: ["objects that act", "game characters", "UI components"],
      },
    },
    {
      id: "c4-nested",
      title: "The game object",
      type: "code",
      minutes: 5,
      mission: "Write `scoreFor(game, side, points)` for a game object that holds two teams.",
      notes: `
        Objects can hold other objects. That's called **nesting**. Read deeper with more dots: \`game.home.score\`.

        Brackets work at any level, so \`game[side]\` picks \`game.home\` or \`game.away\` depending on the value of \`side\`.
      `,
      given: `const game = {\n  home: { abbr: "HWK", score: 0 },\n  away: { abbr: "IRN", score: 0 },\n};`,
      task: "Write `scoreFor(game, side, points)`. It adds `points` to `game[side].score` and returns the new score. `side` will be `\"home\"` or `\"away\"`.",
      starter: `// game already exists: { home: { abbr, score }, away: { abbr, score } }\n\nfunction scoreFor(game, side, points) {\n  \n}\n`,
      solution: `function scoreFor(game, side, points) {\n  game[side].score += points;\n  return game[side].score;\n}`,
      exports: ["scoreFor", "game"],
      tests: [
        { name: "Home scores 7", run: (t, u) => t.equal(u.scoreFor(u.game, "home", 7), 7) },
        { name: "Away scores 3, then 3 more", run: (t, u) => { u.scoreFor(u.game, "away", 3); t.equal(u.scoreFor(u.game, "away", 3), 6); } },
        { name: "It changes the game object", run: (t, u) => { u.scoreFor(u.game, "home", 6); t.equal(u.game.home.score, 6); t.equal(u.game.away.score, 0); } },
      ],
      hints: [
        "`game[side]` is the team object. Its score is `game[side].score`.",
        "`game[side].score += points;` then `return game[side].score;`",
      ],
      transfer: "Real data is nested: a user has an address, which has a city. A game has teams, which have players.",
      card: {
        title: "Nested objects",
        summary: "Objects inside objects. Chain dots (`game.home.score`) or brackets (`game[side].score`).",
        code: `game[side].score += points;`,
        uses: ["profiles with addresses", "game state", "app settings"],
      },
    },
    {
      id: "c4-build",
      title: "Create your player",
      type: "code",
      minutes: 6,
      player: true,
      mission: "Design your own player as an object. They'll join Gridiron Drive as your running back.",
      notes: `
        Old games like Tecmo Super Bowl gave every player **ratings** for speed, power, and more. Now you'll make your own player, with a **20-point budget**.

        - \`speed\`: how fast you run
        - \`power\`: how easily you break tackles
        - \`hands\`: how well you catch

        Each rating is 1 to 10, and the three together can be **at most 20**. Choose wisely: you can't max everything.
      `,
      task: "1. Write `statTotal(p)` that returns `p.speed + p.power + p.hands`.\n2. Create `const myPlayer` with `name` (a string, 12 letters or fewer), `number` (0 to 99), `speed`, `power`, and `hands` (each 1 to 10, total 20 or less).",
      starter: `function statTotal(p) {\n  \n}\n\nconst myPlayer = {\n  name: "",\n  number: 22,\n  speed: 5,\n  power: 5,\n  hands: 5,\n};\n\nconsole.log(statTotal(myPlayer));\n`,
      solution: `function statTotal(p) {\n  return p.speed + p.power + p.hands;\n}\n\nconst myPlayer = {\n  name: "Kai",\n  number: 22,\n  speed: 8,\n  power: 7,\n  hands: 5,\n};\n\nconsole.log(statTotal(myPlayer));`,
      exports: ["statTotal", "myPlayer"],
      tests: [
        { name: "`statTotal` adds the three ratings", run: (t, u) => { t.isFunction(u.statTotal, "statTotal"); t.equal(u.statTotal({ speed: 3, power: 4, hands: 5 }), 12); } },
        { name: "Your player has a name (1 to 12 letters)", run: (t, u) => { t.defined(u.myPlayer, "myPlayer"); t.type(u.myPlayer.name, "string"); t.ok(u.myPlayer.name.trim().length > 0 && u.myPlayer.name.length <= 12, "Give your player a name with 1 to 12 letters."); } },
        { name: "The number is a whole number from 0 to 99", run: (t, u) => t.ok(Number.isInteger(u.myPlayer.number) && u.myPlayer.number >= 0 && u.myPlayer.number <= 99, "Use a whole number like 22 (no quotes).") },
        { name: "Each rating is from 1 to 10", run: (t, u) => { for (const k of ["speed", "power", "hands"]) t.ok(typeof u.myPlayer[k] === "number" && u.myPlayer[k] >= 1 && u.myPlayer[k] <= 10, `${k} must be a number from 1 to 10.`); } },
        { name: "The ratings add up to 20 or less", run: (t, u) => t.ok(u.statTotal(u.myPlayer) <= 20, `Your total is ${u.statTotal(u.myPlayer)}. Lower some ratings so the total is 20 or less.`) },
      ],
      hints: [
        "statTotal is one line: `return p.speed + p.power + p.hands;`",
        "Fill in a name inside the quotes. Then adjust speed, power, and hands so they add up to 20 or less.",
      ],
      transfer: "Validating data with rules (limits, required fields) is a huge part of real apps: sign-up forms, game character creators, checkout pages.",
      football: "In Tecmo Super Bowl (1991), Bo Jackson's ratings were so high that he became a legend of video game history.",
      card: {
        title: "Objects as game data",
        summary: "Describe a thing with an object, then check its rules with a function.",
        code: `const myPlayer = { name: "Kai", speed: 8, power: 7, hands: 5 };\nstatTotal(myPlayer) <= 20;`,
        uses: ["character creators", "form validation", "saved settings"],
      },
    },
    {
      id: "c4-debug-case",
      title: "Fix the fumble: undefined",
      type: "debug",
      minutes: 3,
      mission: "Fix the bug so the console shows `Number: 12` instead of `Number: undefined`.",
      notes: `
        When you ask an object for a property it doesn't have, JavaScript doesn't crash. It gives you [[undefined]].

        So \`undefined\` often means a **spelling mistake** in a property name. Remember: capital letters matter.
      `,
      given: `const player = { name: "Sam", number: 12, position: "QB" };`,
      task: "Run the code and look at the console. Then fix the property name.",
      starter: `console.log("Number: " + player.Number);\n`,
      solution: `console.log("Number: " + player.number);`,
      exports: [],
      tests: [
        { name: "The console shows `Number: 12`", run: (t) => t.logged("Number: 12") },
      ],
      hints: [
        "Compare the property name in the code with the object: `number` or `Number`?",
        "Change `player.Number` to `player.number`.",
      ],
      transfer: "\"Why is this undefined?\" is one of the most common questions in all of programming. Now you know the usual answer.",
    },
    {
      id: "c4-cross-playlist",
      title: "Cross-Training: the stadium playlist",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write two functions for a music app's song objects.",
      notes: `
        Same skills, new app: objects with properties, and functions that read them.
      `,
      given: `const song = { title: "Seven Nation Army", artist: "The White Stripes", seconds: 232 };`,
      task: "1. Write `describeSong(song)` that returns `TITLE by ARTIST`, like `Seven Nation Army by The White Stripes`.\n2. Write `isLong(song)` that returns `true` when the song is longer than 300 seconds.",
      starter: `function describeSong(song) {\n  \n}\n\nfunction isLong(song) {\n  \n}\n`,
      solution: "function describeSong(song) {\n  return `${song.title} by ${song.artist}`;\n}\n\nfunction isLong(song) {\n  return song.seconds > 300;\n}",
      exports: ["describeSong", "isLong"],
      tests: [
        { name: "`describeSong(song)` is `Seven Nation Army by The White Stripes`", run: (t, u) => t.equal(u.describeSong({ title: "Seven Nation Army", artist: "The White Stripes", seconds: 232 }), "Seven Nation Army by The White Stripes") },
        { name: "Works for any song", run: (t, u) => t.equal(u.describeSong({ title: "Song 2", artist: "Blur", seconds: 122 }), "Song 2 by Blur") },
        { name: "A 232-second song isn't long", run: (t, u) => t.equal(u.isLong({ seconds: 232 }), false) },
        { name: "A 400-second song is long", run: (t, u) => t.equal(u.isLong({ seconds: 400 }), true) },
      ],
      hints: [
        "Use a template literal: `${song.title} by ${song.artist}`",
        "isLong: `return song.seconds > 300;`",
      ],
      transfer: "Every music, video, and shopping app works with lists of objects like this.",
    },
    {
      id: "c4-play",
      title: "Play what you built: your running back",
      type: "play",
      minutes: 3,
      game: "drive",
      event: "broke",
      mission: "Break a tackle in Gridiron Drive with your own running back.",
      goal: "Call **HB DIVE** or **TOSS SWEEP** so your player gets the ball. When a defender grabs you, **mash the A button** (or Space) to break free. Your `nextDown()` is moving the chains.",
    },
  ],
});
