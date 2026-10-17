/* =========================================================
   Chapter 6: On the Field
   Coordinates, velocity, delta time, vectors, the game loop.
   ========================================================= */
Curriculum.addChapter({
  id: "c6",
  number: 6,
  title: "On the Field",
  plain: "Coordinates and movement: making a player run",
  skills: ["coordinates", "velocity", "delta time", "vectors", "normalizing", "clamping", "the game loop"],
  intro: `
    Every video game is made of the same pieces: **positions** (x and y), **speed**, and a **game loop** that updates and redraws many times per second.

    In this chapter, your code takes over the running in Gridiron Drive: how the ball carrier moves, why running diagonally isn't faster, and how players stay inside the sidelines.
  `,
  lessons: [
    {
      id: "c6-coords",
      title: "Screen coordinates",
      type: "quiz",
      minutes: 1,
      mission: "Answer one question about screen coordinates.",
      question: "On a screen, **x** grows to the right and **y** grows **downward**. A player at `{ x: 10, y: 5 }` moves to `{ x: 10, y: 8 }`. Which way did they move?",
      options: [
        { text: "Up", why: "In math class, bigger y means up. On screens it's the opposite: y counts down from the top." },
        { text: "Down", why: "Right! On screens, y starts at 0 at the top and grows as you go down." },
        { text: "Left", why: "x didn't change (it's still 10), so there was no left or right movement." },
        { text: "Right", why: "x didn't change, so the player didn't move right." },
      ],
      answer: 1,
      explain: "Screens put (0, 0) at the **top left**. This is true in web pages, canvas drawing, and almost every game engine.",
    },
    {
      id: "c6-velocity",
      title: "Speed times time",
      type: "code",
      minutes: 4,
      mission: "Write `newX(x, speed, dt)`: where a player is after `dt` seconds.",
      notes: `
        [[velocity|Velocity]] is speed with a direction. If a runner moves **8 yards per second**, then in half a second he moves 4 yards.

        Games update about 60 times per second. The time since the last update is called [[delta time|delta time]], or **dt**. It's usually about 0.016 seconds.

        **new position = old position + speed × dt**
      `,
      example: { code: `// 8 yards per second, for 0.5 seconds:\nconst x = 10 + 8 * 0.5; // 14`, caption: "Distance = speed × time." },
      task: "Write `newX(x, speed, dt)` that returns `x + speed * dt`.",
      starter: `function newX(x, speed, dt) {\n  \n}\n`,
      solution: `function newX(x, speed, dt) {\n  return x + speed * dt;\n}`,
      exports: ["newX"],
      tests: [
        { name: "`newX(10, 8, 0.5)` is 14", run: (t, u) => t.equal(u.newX(10, 8, 0.5), 14) },
        { name: "One frame at 60 FPS: `newX(0, 8, 1/60)` is about 0.133", run: (t, u) => t.near(u.newX(0, 8, 1 / 60), 0.1333, 0.001) },
        { name: "Negative speed moves left: `newX(5, -2, 1)` is 3", run: (t, u) => t.equal(u.newX(5, -2, 1), 3) },
      ],
      hints: [
        "Multiplication happens before addition, so no parentheses are needed.",
        "`return x + speed * dt;`",
      ],
      transfer: "Every animation, physics engine, and game uses this exact line, in every language.",
      card: {
        title: "Velocity and delta time",
        summary: "new position = position + speed × dt. dt is the seconds since the last frame.",
        code: `x = x + speed * dt;`,
        uses: ["animation", "games", "simulations"],
      },
    },
    {
      id: "c6-move",
      title: "Run with the controller",
      type: "code",
      minutes: 5,
      slot: "movePlayer",
      toy: "move",
      mission: "Write `movePlayer(player, input, dt)`. It will move the ball carrier in Gridiron Drive.",
      notes: `
        Now in two directions. The controller's stick (or the arrow keys) gives an **input** direction:

        - \`input.x\`: -1 is full left, 1 is full right, 0 is none
        - \`input.y\`: -1 is up, 1 is down

        The player has \`x\`, \`y\`, and \`speed\` (yards per second). Move each direction separately:

        - new x = \`player.x + input.x * player.speed * dt\`
        - new y = \`player.y + input.y * player.speed * dt\`

        Return the new position as an object: \`{ x: ..., y: ... }\`.
      `,
      task: "Write `movePlayer(player, input, dt)` that returns `{ x, y }` for the new position. Then open **Preview**, click the field, and run around with the arrow keys or your controller.",
      starter: `function movePlayer(player, input, dt) {\n  return {\n    x: ,\n    y: ,\n  };\n}\n`,
      solution: `function movePlayer(player, input, dt) {\n  return {\n    x: player.x + input.x * player.speed * dt,\n    y: player.y + input.y * player.speed * dt,\n  };\n}`,
      exports: ["movePlayer"],
      tests: [
        { name: "Right for half a second: from (10, 20) to (14, 20)", run: (t, u) => { const p = u.movePlayer({ x: 10, y: 20, speed: 8 }, { x: 1, y: 0 }, 0.5); t.near(p.x, 14); t.near(p.y, 20); } },
        { name: "Up for 1 second: y goes down by the speed", run: (t, u) => { const p = u.movePlayer({ x: 0, y: 0, speed: 6 }, { x: 0, y: -1 }, 1); t.near(p.x, 0); t.near(p.y, -6); } },
        { name: "No input means no movement", run: (t, u) => { const p = u.movePlayer({ x: 3, y: 4, speed: 9 }, { x: 0, y: 0 }, 0.1); t.near(p.x, 3); t.near(p.y, 4); } },
        { name: "Half-tilted stick moves at half speed", run: (t, u) => { const p = u.movePlayer({ x: 0, y: 0, speed: 8 }, { x: 0.5, y: 0 }, 1); t.near(p.x, 4); } },
      ],
      hints: [
        "x: `player.x + input.x * player.speed * dt`",
        "y is the same, with `.y` instead of `.x`.",
      ],
      transfer: "This is how characters move in nearly every game: Mario, Fortnite, and your football game all multiply input by speed and time.",
      card: {
        title: "Moving in 2D",
        summary: "Update x and y separately: position + input × speed × dt.",
        code: `return {\n  x: p.x + input.x * p.speed * dt,\n  y: p.y + input.y * p.speed * dt,\n};`,
        uses: ["game characters", "drag and drop", "animations"],
      },
    },
    {
      id: "c6-normalize",
      diagram: "triangle",
      title: "Fair diagonal speed",
      type: "code",
      minutes: 6,
      slot: "normalize",
      toy: "move",
      mission: "Write `normalize(x, y)` so running diagonally isn't faster than running straight.",
      notes: `
        Hold **right** and **down** on a keyboard and the input is \`{ x: 1, y: 1 }\`. That's a problem: the player now moves 1 yard right **and** 1 yard down per step, which is about **1.41 yards** diagonally. Running diagonally is 41% faster!

        The fix is to **[[normalize]]** the direction: keep its direction, but make its length exactly 1.

        1. Find the length with the Pythagorean theorem: \`Math.sqrt(x * x + y * y)\`
        2. Divide both x and y by the length.
        3. If the length is 0 (no input), return \`{ x: 0, y: 0 }\`, since you can't divide by 0.
      `,
      example: { code: `// The classic 3-4-5 triangle:\nconst length = Math.sqrt(3 * 3 + 4 * 4); // 5\nconsole.log(3 / length, 4 / length);       // 0.6 0.8`, caption: "(0.6, 0.8) points the same way as (3, 4), with length 1." },
      task: "Write `normalize(x, y)` that returns `{ x, y }` with length 1, or `{ x: 0, y: 0 }` for zero input. In the **Preview**, the speed readout warns you when diagonal running is too fast.",
      starter: `function normalize(x, y) {\n  const length = ;\n  \n}\n`,
      solution: `function normalize(x, y) {\n  const length = Math.sqrt(x * x + y * y);\n  if (length === 0) return { x: 0, y: 0 };\n  return { x: x / length, y: y / length };\n}`,
      exports: ["normalize"],
      tests: [
        { name: "`normalize(3, 4)` is (0.6, 0.8)", run: (t, u) => { const v = u.normalize(3, 4); t.near(v.x, 0.6); t.near(v.y, 0.8); } },
        { name: "Diagonal `normalize(1, 1)` is about (0.707, 0.707)", run: (t, u) => { const v = u.normalize(1, 1); t.near(v.x, 0.7071); t.near(v.y, 0.7071); } },
        { name: "Zero input stays zero (no dividing by 0)", run: (t, u) => { const v = u.normalize(0, 0); t.equal(v.x, 0, "Return { x: 0, y: 0 } when the length is 0."); t.equal(v.y, 0); } },
        { name: "`normalize(-5, 0)` is (-1, 0)", run: (t, u) => { const v = u.normalize(-5, 0); t.near(v.x, -1); t.near(v.y, 0); } },
      ],
      hints: [
        "`const length = Math.sqrt(x * x + y * y);`",
        "`if (length === 0) return { x: 0, y: 0 };` then `return { x: x / length, y: y / length };`",
      ],
      transfer: "Normalizing vectors is used in every 2D and 3D game, in robotics, and in graphics. It's one of the most useful bits of math in programming.",
      card: {
        title: "Normalizing a vector",
        summary: "Divide x and y by the length (√(x² + y²)) to get the same direction with length 1. Guard against length 0.",
        code: `const len = Math.sqrt(x * x + y * y);\nif (len === 0) return { x: 0, y: 0 };\nreturn { x: x / len, y: y / len };`,
        uses: ["fair movement", "aiming", "physics"],
      },
    },
    {
      id: "c6-clamp",
      title: "Stay in bounds",
      type: "code",
      minutes: 4,
      slot: "clamp",
      toy: "move",
      mission: "Write `clamp(value, min, max)`. Gridiron Drive uses it to keep players on the field.",
      notes: `
        To [[clamp]] a number means to keep it inside a range. If it's too small, use the minimum. If it's too big, use the maximum. Otherwise, leave it alone.

        The field is 53⅓ yards wide, so a defender's y is clamped between the sidelines.
      `,
      task: "Write `clamp(value, min, max)`:\n- below `min`: return `min`\n- above `max`: return `max`\n- otherwise: return `value`",
      starter: `function clamp(value, min, max) {\n  \n}\n`,
      solution: `function clamp(value, min, max) {\n  if (value < min) return min;\n  if (value > max) return max;\n  return value;\n}`,
      exports: ["clamp"],
      tests: [
        { name: "Inside the range stays the same: `clamp(5, 0, 10)` is 5", run: (t, u) => t.equal(u.clamp(5, 0, 10), 5) },
        { name: "Too small: `clamp(-3, 0, 10)` is 0", run: (t, u) => t.equal(u.clamp(-3, 0, 10), 0) },
        { name: "Too big: `clamp(14, 0, 10)` is 10", run: (t, u) => t.equal(u.clamp(14, 0, 10), 10) },
        { name: "The field: `clamp(60, 0.4, 53)` is 53", run: (t, u) => t.equal(u.clamp(60, 0.4, 53), 53) },
      ],
      hints: [
        "Two ifs and a final return.",
        "`if (value < min) return min;` `if (value > max) return max;` `return value;`",
      ],
      transfer: "Clamping keeps volume between 0 and 100, a character on the screen, and a progress bar from going past full.",
      card: {
        title: "clamp",
        summary: "Keep a number inside a range: min if too small, max if too big.",
        code: `function clamp(v, min, max) {\n  return Math.min(max, Math.max(min, v));\n}`,
        uses: ["sliders", "screen edges", "health bars"],
      },
    },
    {
      id: "c6-loop",
      title: "Put the game loop in order",
      type: "order",
      minutes: 4,
      mission: "Order the game loop: read input, update, then draw.",
      notes: `
        Every frame, a [[game loop]] does three things, always in this order:

        1. **Read input**: what is the player pressing?
        2. **Update**: move things based on that input.
        3. **Draw**: show the new positions on the screen.

        If you draw before you update, the screen is always one frame behind.
      `,
      task: "Arrange the lines so `frame` reads input, moves the player, and then draws. The function is called once at the end.",
      given: `const calls = [];\nlet player = { x: 0, y: 0, speed: 6 };\nfunction readInput() { calls.push("read"); return { x: 1, y: 0 }; }\nfunction movePlayer(p, input, dt) { calls.push("move"); return { x: p.x + input.x * p.speed * dt, y: p.y, speed: p.speed }; }\nfunction draw(p) { calls.push("draw"); }`,
      lines: [
        "function frame(dt) {",
        "  const input = readInput();",
        "  player = movePlayer(player, input, dt);",
        "  draw(player);",
        "}",
        "frame(1 / 60);",
      ],
      exports: ["frame", "calls", "player"],
      tests: [
        { name: "The frame reads, then moves, then draws", run: (t, u) => t.deepEqual(u.calls.slice(0, 3), ["read", "move", "draw"]) },
        { name: "The player moved a little to the right", run: (t, u) => t.near(u.player.x, 0.1, 0.001) },
      ],
      hints: [
        "The `function frame(dt) {` line comes first and `}` closes it.",
        "Inside: readInput, then movePlayer (which needs input), then draw.",
      ],
      transfer: "Web browsers, phone apps, and game consoles all run loops like this. Animation in a web page uses requestAnimationFrame to call a frame function about 60 times a second.",
      card: {
        title: "The game loop",
        summary: "Every frame: read input, update the world, draw it. Repeat about 60 times per second.",
        code: `function frame(dt) {\n  const input = readInput();\n  update(input, dt);\n  draw();\n}`,
        uses: ["games", "animations", "simulations"],
      },
    },
    {
      id: "c6-dt-quiz",
      title: "Why multiply by dt?",
      type: "quiz",
      minutes: 1,
      mission: "Answer one question about delta time.",
      question: "A game moves the player **5 pixels every frame** and does **not** use dt. A fast laptop runs at 60 frames per second. A slow one runs at 30. What happens?",
      options: [
        { text: "The player moves at the same speed on both.", why: "They'd only match if movement used dt (time), not frames." },
        { text: "The player moves twice as fast on the fast laptop.", why: "Right. 60 frames × 5 pixels = 300 pixels per second, but 30 × 5 is only 150. Multiplying by dt fixes this." },
        { text: "The player moves twice as fast on the slow laptop.", why: "Backwards: fewer frames means fewer steps." },
        { text: "The game crashes on the slow laptop.", why: "No crash, just unfair speed." },
      ],
      answer: 1,
      explain: "That's why game code multiplies by **dt** (seconds since the last frame). Speed then means \"per second\" instead of \"per frame\", so it's fair on every computer.",
    },
    {
      id: "c6-turbo",
      title: "Turbo!",
      type: "code",
      minutes: 4,
      mission: "Write `currentSpeed(baseSpeed, turbo, stamina)` like NFL Blitz's turbo button.",
      notes: `
        In NFL Blitz, holding **turbo** makes you sprint, but only while you have stamina left. Two conditions, joined with \`&&\`.
      `,
      task: "Return `baseSpeed * 1.3` if `turbo` is true **and** `stamina` is more than 0. Otherwise return `baseSpeed`.",
      starter: `function currentSpeed(baseSpeed, turbo, stamina) {\n  \n}\n`,
      solution: `function currentSpeed(baseSpeed, turbo, stamina) {\n  if (turbo && stamina > 0) {\n    return baseSpeed * 1.3;\n  }\n  return baseSpeed;\n}`,
      exports: ["currentSpeed"],
      tests: [
        { name: "Turbo with stamina: `currentSpeed(8, true, 0.5)` is 10.4", run: (t, u) => t.near(u.currentSpeed(8, true, 0.5), 10.4) },
        { name: "Out of stamina: `currentSpeed(8, true, 0)` is 8", run: (t, u) => t.equal(u.currentSpeed(8, true, 0), 8) },
        { name: "No turbo: `currentSpeed(8, false, 1)` is 8", run: (t, u) => t.equal(u.currentSpeed(8, false, 1), 8) },
      ],
      hints: [
        "`if (turbo && stamina > 0) {`",
        "Inside: `return baseSpeed * 1.3;` and after the if: `return baseSpeed;`",
      ],
      transfer: "Power-ups, sale prices, and bonus multipliers all follow this pattern: change a value only when the conditions are met.",
      football: "NFL Blitz (1997) turned football into arcade action: 7 players per side, no penalties, and a turbo button.",
    },
    {
      id: "c6-cross-progress",
      title: "Cross-Training: a progress bar",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `percent(done, total)` for an app's progress bar.",
      notes: `
        Same skills, new app: math, a guard against dividing by 0, and clamping.

        \`Math.round(n)\` rounds to the nearest whole number.
      `,
      task: "Return the whole-number percent, `Math.round(done / total * 100)`, but:\n- if `total` is 0, return 0\n- never return more than 100 or less than 0",
      starter: `function percent(done, total) {\n  \n}\n`,
      solution: `function percent(done, total) {\n  if (total === 0) return 0;\n  const p = Math.round((done / total) * 100);\n  return Math.min(100, Math.max(0, p));\n}`,
      exports: ["percent"],
      tests: [
        { name: "`percent(1, 4)` is 25", run: (t, u) => t.equal(u.percent(1, 4), 25) },
        { name: "`percent(1, 3)` is 33", run: (t, u) => t.equal(u.percent(1, 3), 33) },
        { name: "Too many done is still 100", run: (t, u) => t.equal(u.percent(5, 4), 100) },
        { name: "Nothing to do: `percent(0, 0)` is 0", run: (t, u) => t.equal(u.percent(0, 0), 0) },
      ],
      hints: [
        "Guard first: `if (total === 0) return 0;`",
        "Then clamp: `Math.min(100, Math.max(0, p))`",
      ],
      transfer: "Downloads, video players, games, and your CodeHawks XP bar all compute a percent like this.",
    },
    {
      id: "c6-play",
      title: "Play what you built: run the ball",
      type: "play",
      minutes: 3,
      game: "drive",
      event: "run10",
      mission: "Run for 10 or more yards on one play, using your own movement code.",
      goal: "Pick a run play (**HB DIVE** or **TOSS SWEEP**) and gain **10+ yards** on one carry. Your `movePlayer()`, `normalize()`, and `clamp()` are doing the moving.",
    },
  ],
});
