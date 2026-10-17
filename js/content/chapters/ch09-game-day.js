/* =========================================================
   Chapter 9: Game Day
   State machines, the game clock, event handling.
   ========================================================= */
Curriculum.addChapter({
  id: "c9",
  number: 9,
  title: "Game Day",
  plain: "State machines and the game clock: how a whole play works",
  skills: ["state machines", "events", "formatting time", "Math.floor and %", "padStart", "reducers"],
  intro: `
    A play is always in exactly one **state**: before the snap, live, or dead (after the whistle). Events move it from one state to the next: the snap, a tackle, the ref spotting the ball.

    That pattern is called a **state machine**, and it runs everything from traffic lights to websites. You'll write the one that runs every play in Gridiron Drive, plus the game clock. When you finish, your code runs **every system** in the game.
  `,
  lessons: [
    {
      id: "c9-states-quiz",
      title: "One state at a time",
      type: "quiz",
      minutes: 1,
      mission: "Answer one question about play states.",
      question: "A play can be **presnap** (lined up), **live** (ball in play), or **dead** (whistle blown). The ball is snapped. What state is the play in now?",
      options: [
        { text: "presnap", why: "That's before the snap. The snap moves the play forward." },
        { text: "live", why: "Right. The snap makes the play live until something ends it, like a tackle." },
        { text: "dead", why: "The play just started! It's dead only after the whistle." },
        { text: "Two states at once", why: "A state machine is always in exactly one state. That's what makes it reliable." },
      ],
      answer: 1,
      explain: "Next you'll write the rules that move a play between these three states.",
    },
    {
      id: "c9-state-machine",
      title: "The play state machine",
      type: "code",
      minutes: 6,
      slot: "nextPlayState",
      mission: "Write `nextPlayState(state, event)`. It moves every play in Gridiron Drive from snap to whistle.",
      notes: `
        A [[state machine]] is a list of rules: "in **this** state, **this** event moves you to **that** state". Any other event is ignored, so the state stays the same.

        | State | Event | Next state |
        |---|---|---|
        | presnap | snap | live |
        | live | tackle, outOfBounds, incomplete, touchdown | dead |
        | dead | ready | presnap |
        | anything else | | stays the same |
      `,
      example: { code: `function nextDoor(state, event) {\n  if (state === "closed" && event === "open") return "open";\n  if (state === "open" && event === "close") return "closed";\n  return state; // ignore everything else\n}`, caption: "A two-state machine. The last line keeps the state when nothing matches." },
      task: "Write `nextPlayState(state, event)` using the table. End with `return state;` so unknown events are ignored.",
      starter: `function nextPlayState(state, event) {\n  if (state === "presnap" && event === "snap") return "live";\n  // add the live and dead rules\n\n  return state;\n}\n`,
      solution: `function nextPlayState(state, event) {\n  if (state === "presnap" && event === "snap") return "live";\n  if (state === "live" && (event === "tackle" || event === "outOfBounds" || event === "incomplete" || event === "touchdown")) return "dead";\n  if (state === "dead" && event === "ready") return "presnap";\n  return state;\n}`,
      exports: ["nextPlayState"],
      tests: [
        { name: "presnap + snap = live", run: (t, u) => t.equal(u.nextPlayState("presnap", "snap"), "live") },
        { name: "live + tackle = dead", run: (t, u) => t.equal(u.nextPlayState("live", "tackle"), "dead") },
        { name: "live + outOfBounds, incomplete, touchdown = dead", run: (t, u) => { for (const e of ["outOfBounds", "incomplete", "touchdown"]) t.equal(u.nextPlayState("live", e), "dead", `"${e}" should also end a live play.`); } },
        { name: "dead + ready = presnap", run: (t, u) => t.equal(u.nextPlayState("dead", "ready"), "presnap") },
        { name: "Other events are ignored", run: (t, u) => { t.equal(u.nextPlayState("presnap", "tackle"), "presnap"); t.equal(u.nextPlayState("dead", "snap"), "dead"); t.equal(u.nextPlayState("live", "ready"), "live"); } },
      ],
      hints: [
        "The live rule: `if (state === \"live\" && (event === \"tackle\" || event === \"outOfBounds\" || ...)) return \"dead\";`",
        "The dead rule: `if (state === \"dead\" && event === \"ready\") return \"presnap\";`",
      ],
      transfer: "State machines run vending machines, login flows (logged out, logging in, logged in), video players (playing, paused, buffering), and every game's menus.",
      card: {
        title: "State machines",
        summary: "Always in one state. Each rule: in state S, event E moves to state T. Ignore everything else with `return state;`.",
        code: `if (state === "presnap" && event === "snap") return "live";\nreturn state;`,
        uses: ["game flow", "login flows", "media players"],
      },
    },
    {
      id: "c9-clock",
      title: "The game clock",
      type: "code",
      minutes: 6,
      slot: "formatClock",
      toy: "clock",
      mission: "Write `formatClock(seconds)` to show time like `2:05`. It will run the clock in Gridiron Drive.",
      notes: `
        The game keeps time as **seconds left**, like 125. The scoreboard should show **2:05**.

        1. Minutes: \`Math.floor(seconds / 60)\`. (\`Math.floor\` drops the decimal: 125 / 60 = 2.08, so 2.)
        2. Leftover seconds: \`seconds % 60\`. (125 % 60 is 5.)
        3. Seconds always show two digits: \`String(secs).padStart(2, "0")\` turns "5" into "05".
      `,
      example: { code: `console.log(Math.floor(125 / 60));        // 2\nconsole.log(125 % 60);                    // 5\nconsole.log(String(5).padStart(2, "0"));  // "05"`, caption: "Three pieces. Join them with a colon." },
      task: "Write `formatClock(seconds)` that returns `minutes + \":\" + paddedSeconds`. Then try the **Preview** clock.",
      starter: `function formatClock(seconds) {\n  const minutes = ;\n  const secs = ;\n  return ;\n}\n`,
      solution: `function formatClock(seconds) {\n  const minutes = Math.floor(seconds / 60);\n  const secs = seconds % 60;\n  return minutes + ":" + String(secs).padStart(2, "0");\n}`,
      exports: ["formatClock"],
      tests: [
        { name: "125 seconds is `2:05`", run: (t, u) => t.equal(u.formatClock(125), "2:05") },
        { name: "60 seconds is `1:00`", run: (t, u) => t.equal(u.formatClock(60), "1:00") },
        { name: "9 seconds is `0:09`", run: (t, u) => t.equal(u.formatClock(9), "0:09", "Pad the seconds to 2 digits with padStart.") },
        { name: "0 seconds is `0:00`", run: (t, u) => t.equal(u.formatClock(0), "0:00") },
        { name: "A full NFL quarter: 900 seconds is `15:00`", run: (t, u) => t.equal(u.formatClock(900), "15:00") },
      ],
      hints: [
        "`const minutes = Math.floor(seconds / 60);` and `const secs = seconds % 60;`",
        "`return minutes + \":\" + String(secs).padStart(2, \"0\");`",
      ],
      transfer: "Formatting time is in every timer, video player, workout app, and countdown, including the Quarter Timer at the top of CodeHawks.",
      football: "An NFL quarter is 15 minutes, but the average NFL game lasts over 3 hours in real time.",
      card: {
        title: "Formatting time",
        summary: "Minutes: Math.floor(s / 60). Seconds: s % 60. Two digits: padStart(2, \"0\").",
        code: `const m = Math.floor(s / 60);\nconst sec = String(s % 60).padStart(2, "0");\nreturn m + ":" + sec;`,
        uses: ["timers", "video players", "countdowns"],
      },
    },
    {
      id: "c9-tick",
      title: "Run the clock",
      type: "code",
      minutes: 5,
      mission: "Write `tickClock(clock, dt)` and `isTwoMinuteWarning(before, after)`.",
      notes: `
        Each frame, the clock goes down by \`dt\`. It should never go below 0, and \`Math.max(0, n)\` does exactly that: it returns whichever is bigger.

        The [[two-minute warning]] happens the moment the clock **crosses** 2:00 (120 seconds): it was above 120 before the tick, and is 120 or less after.
      `,
      task: "1. `tickClock(clock, dt)` returns `Math.max(0, clock - dt)`.\n2. `isTwoMinuteWarning(before, after)` returns `true` when `before > 120` and `after <= 120`.",
      starter: `function tickClock(clock, dt) {\n  \n}\n\nfunction isTwoMinuteWarning(before, after) {\n  \n}\n`,
      solution: `function tickClock(clock, dt) {\n  return Math.max(0, clock - dt);\n}\n\nfunction isTwoMinuteWarning(before, after) {\n  return before > 120 && after <= 120;\n}`,
      exports: ["tickClock", "isTwoMinuteWarning"],
      tests: [
        { name: "`tickClock(30, 0.5)` is 29.5", run: (t, u) => t.near(u.tickClock(30, 0.5), 29.5) },
        { name: "The clock stops at 0: `tickClock(0.2, 1)` is 0", run: (t, u) => t.equal(u.tickClock(0.2, 1), 0) },
        { name: "Crossing 2:00 triggers the warning", run: (t, u) => t.equal(u.isTwoMinuteWarning(120.3, 119.9), true) },
        { name: "Already under 2:00: no new warning", run: (t, u) => t.equal(u.isTwoMinuteWarning(100, 99), false) },
        { name: "Still above 2:00: no warning yet", run: (t, u) => t.equal(u.isTwoMinuteWarning(130, 125), false) },
      ],
      hints: [
        "`return Math.max(0, clock - dt);`",
        "`return before > 120 && after <= 120;`",
      ],
      transfer: "\"Did it just cross a line?\" checks fire notifications: low battery, a budget limit, a level-up.",
      card: {
        title: "Math.max and Math.min",
        summary: "`Math.max(a, b)` is the bigger one, `Math.min(a, b)` the smaller. Great for floors and caps.",
        code: `clock = Math.max(0, clock - dt); // never below 0`,
        uses: ["timers", "health", "limits"],
      },
    },
    {
      id: "c9-events",
      title: "React to game events",
      type: "code",
      minutes: 6,
      mission: "Write `handleEvent(game, event)` that updates the game for each kind of event.",
      notes: `
        Big programs often work like this: things happen (**events**), and one function updates the **state** for each event. It's the same idea React and other web tools use (sometimes called a "reducer").

        Each event is an object with a \`type\`, like \`{ type: "TD" }\`. A \`switch\` on \`event.type\` keeps it tidy. Here, each case changes the game and then \`break\`s out of the switch.
      `,
      example: { code: `switch (event.type) {\n  case "TD":\n    game.score += 6;\n    break;\n  default:\n    break;\n}`, caption: "break leaves the switch so the next case doesn't run too." },
      task: "Handle these events, then return `game`:\n- `\"TD\"`: score + 6\n- `\"FG\"`: score + 3\n- `\"FIRST_DOWN\"`: firstDowns + 1\n- `\"TURNOVER\"`: turnovers + 1\n- anything else: change nothing",
      starter: `function handleEvent(game, event) {\n  switch (event.type) {\n    case "TD":\n      game.score += 6;\n      break;\n    // add the other cases\n  }\n  return game;\n}\n`,
      solution: `function handleEvent(game, event) {\n  switch (event.type) {\n    case "TD":\n      game.score += 6;\n      break;\n    case "FG":\n      game.score += 3;\n      break;\n    case "FIRST_DOWN":\n      game.firstDowns += 1;\n      break;\n    case "TURNOVER":\n      game.turnovers += 1;\n      break;\n    default:\n      break;\n  }\n  return game;\n}`,
      exports: ["handleEvent"],
      tests: [
        { name: "A touchdown adds 6", run: (t, u) => { const g = u.handleEvent({ score: 0, firstDowns: 0, turnovers: 0 }, { type: "TD" }); t.equal(g.score, 6); } },
        { name: "A whole drive of events", run: (t, u) => {
          let g = { score: 0, firstDowns: 0, turnovers: 0 };
          for (const e of [{ type: "FIRST_DOWN" }, { type: "FIRST_DOWN" }, { type: "FG" }, { type: "TURNOVER" }, { type: "TD" }]) g = u.handleEvent(g, e);
          t.equal(g.score, 9); t.equal(g.firstDowns, 2); t.equal(g.turnovers, 1);
        } },
        { name: "Unknown events change nothing", run: (t, u) => { const g = u.handleEvent({ score: 3, firstDowns: 1, turnovers: 0 }, { type: "TIMEOUT" }); t.equal(g.score, 3); t.equal(g.firstDowns, 1); t.equal(g.turnovers, 0); } },
      ],
      hints: [
        "Copy the TD case and change it: `case \"FG\": game.score += 3; break;`",
        "Add `case \"FIRST_DOWN\"` and `case \"TURNOVER\"` the same way, each ending with `break;`.",
      ],
      transfer: "This pattern (event in, new state out) is how React apps, Redux, and many games organize everything that can happen.",
      card: {
        title: "Event handlers (reducers)",
        summary: "One function updates state for each event type, usually with a switch.",
        code: `switch (event.type) {\n  case "TD": game.score += 6; break;\n  default: break;\n}`,
        uses: ["web apps", "games", "undo/redo"],
      },
    },
    {
      id: "c9-order",
      title: "Put one full play in order",
      type: "order",
      minutes: 4,
      mission: "Order the events of one play so it ends back at presnap.",
      notes: `
        Your state machine ignores events that don't fit the current state. So the **order** of events matters: a tackle before the snap does nothing.
      `,
      task: "Arrange the lines so `runPlay(\"presnap\")` goes live, then dead, then back to presnap.",
      given: `const trail = [];\nfunction nextPlayState(state, event) {\n  let next = state;\n  if (state === "presnap" && event === "snap") next = "live";\n  if (state === "live" && event === "tackle") next = "dead";\n  if (state === "dead" && event === "ready") next = "presnap";\n  trail.push(next);\n  return next;\n}`,
      lines: [
        "function runPlay(state) {",
        "  state = nextPlayState(state, \"snap\");",
        "  state = nextPlayState(state, \"tackle\");",
        "  state = nextPlayState(state, \"ready\");",
        "  return state;",
        "}",
        "console.log(runPlay(\"presnap\"));",
      ],
      exports: ["runPlay", "trail"],
      tests: [
        { name: "The play goes live, then dead, then presnap", run: (t, u) => t.deepEqual(u.trail.slice(0, 3), ["live", "dead", "presnap"]) },
        { name: "It ends at `presnap`", run: (t) => t.logged("presnap") },
      ],
      hints: [
        "First the snap, then the tackle, then the ref gets the ball ready.",
        "`return state;` goes last inside the function, right before `}`.",
      ],
      transfer: "Thinking in sequences of events helps with testing apps too: \"log in, add to cart, check out\" in that order.",
    },
    {
      id: "c9-debug-clock",
      title: "Fix the fumble: 2:5 on the clock",
      type: "debug",
      minutes: 3,
      mission: "Fix the clock so 125 seconds shows `2:05`, not `2:5`.",
      notes: `
        Numbers don't have leading zeros: 5 is just 5. When text needs a fixed width (like seconds on a clock), you have to add the zeros yourself.
      `,
      task: "Run it and look at the output. Then fix the seconds so they always have two digits.",
      starter: `function formatClock(seconds) {\n  const minutes = Math.floor(seconds / 60);\n  const secs = seconds % 60;\n  return minutes + ":" + secs;\n}\n\nconsole.log(formatClock(125));\n`,
      solution: `function formatClock(seconds) {\n  const minutes = Math.floor(seconds / 60);\n  const secs = seconds % 60;\n  return minutes + ":" + String(secs).padStart(2, "0");\n}\n\nconsole.log(formatClock(125));`,
      exports: ["formatClock"],
      tests: [
        { name: "125 is `2:05`", run: (t, u) => t.equal(u.formatClock(125), "2:05") },
        { name: "9 is `0:09`", run: (t, u) => t.equal(u.formatClock(9), "0:09") },
        { name: "70 is `1:10` (no extra zero)", run: (t, u) => t.equal(u.formatClock(70), "1:10") },
      ],
      hints: [
        "`String(secs).padStart(2, \"0\")` adds a zero only when it's needed.",
        "Replace `secs` at the end with `String(secs).padStart(2, \"0\")`.",
      ],
      transfer: "padStart formats dates (2026-03-05), receipts, and IDs everywhere.",
    },
    {
      id: "c9-cross-traffic",
      title: "Cross-Training: a traffic light",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `nextLight(color)`: the most famous state machine in the world.",
      notes: `
        Same skill, new machine: green → yellow → red → green. For anything unexpected, the safe choice is red.
      `,
      task: "Return the next color: `\"green\"` → `\"yellow\"`, `\"yellow\"` → `\"red\"`, `\"red\"` → `\"green\"`, anything else → `\"red\"`.",
      starter: `function nextLight(color) {\n  \n}\n`,
      solution: `function nextLight(color) {\n  if (color === "green") return "yellow";\n  if (color === "yellow") return "red";\n  if (color === "red") return "green";\n  return "red";\n}`,
      exports: ["nextLight"],
      tests: [
        { name: "green, then yellow", run: (t, u) => t.equal(u.nextLight("green"), "yellow") },
        { name: "yellow, then red", run: (t, u) => t.equal(u.nextLight("yellow"), "red") },
        { name: "red, then green", run: (t, u) => t.equal(u.nextLight("red"), "green") },
        { name: "Something broken? Safe default: red", run: (t, u) => t.equal(u.nextLight("purple"), "red") },
        { name: "A full cycle comes back to green", run: (t, u) => t.equal(u.nextLight(u.nextLight(u.nextLight("green"))), "green") },
      ],
      hints: [
        "Three ifs, one per color, then a final return for the safe default.",
        "`if (color === \"green\") return \"yellow\";` and so on, then `return \"red\";`",
      ],
      transfer: "Safe defaults matter in real systems: when in doubt, choose the option that can't hurt anyone.",
    },
    {
      id: "c9-play",
      title: "Play what you built: game day",
      type: "play",
      minutes: 5,
      game: "drive",
      event: "td",
      mission: "Score a touchdown in Gridiron Drive. Your code now runs every system in the game.",
      goal: "Play **Your Build** in any mode and score a **touchdown**. Your state machine, clock, physics, AI, and rules are all running.",
    },
  ],
});
