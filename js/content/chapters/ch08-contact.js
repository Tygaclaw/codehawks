/* =========================================================
   Chapter 8: Contact
   Collision detection, steering AI, randomness.
   ========================================================= */
Curriculum.addChapter({
  id: "c8",
  number: 8,
  title: "Contact",
  plain: "Collisions and AI: tackles, and defenders who chase you",
  skills: ["rectangle collision", "circle collision", "steering toward a target", "finding the closest", "Math.random", "testable randomness"],
  intro: `
    Football is a contact sport, and so is game programming. How does a game know two players touched? How does a defender decide where to run?

    You'll write the **defense's brain** for Gridiron Drive: when a tackle happens, how defenders chase the ball, and the dice roll that decides if you break a tackle.
  `,
  lessons: [
    {
      id: "c8-rects",
      diagram: "boxes",
      title: "Box collisions",
      type: "code",
      minutes: 6,
      mission: "Write `rectsOverlap(a, b)` to tell if two rectangles overlap.",
      notes: `
        Many games treat things as boxes. A box has \`x\`, \`y\` (its top-left corner), \`w\` (width), and \`h\` (height).

        Two boxes overlap when they overlap on **both** axes:

        - Left-right: \`a.x < b.x + b.w\` **and** \`a.x + a.w > b.x\`
        - Up-down: \`a.y < b.y + b.h\` **and** \`a.y + a.h > b.y\`

        All four must be true. Boxes that only touch at an edge **don't** count.
      `,
      example: { code: `// a covers x 0 to 4. b covers x 2 to 6.\n// 0 < 6 and 4 > 2, so they overlap left-right.`, caption: "Each box's start must be before the other's end." },
      task: "Write `rectsOverlap(a, b)` that returns `true` when the boxes overlap, using all four conditions joined with `&&`.",
      starter: `function rectsOverlap(a, b) {\n  return ;\n}\n`,
      solution: `function rectsOverlap(a, b) {\n  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;\n}`,
      exports: ["rectsOverlap"],
      tests: [
        { name: "Overlapping boxes: true", run: (t, u) => t.equal(u.rectsOverlap({ x: 0, y: 0, w: 4, h: 4 }, { x: 2, y: 2, w: 4, h: 4 }), true) },
        { name: "Far apart: false", run: (t, u) => t.equal(u.rectsOverlap({ x: 0, y: 0, w: 4, h: 4 }, { x: 5, y: 5, w: 2, h: 2 }), false) },
        { name: "Only touching an edge: false", run: (t, u) => t.equal(u.rectsOverlap({ x: 0, y: 0, w: 4, h: 4 }, { x: 4, y: 0, w: 2, h: 2 }), false) },
        { name: "One box inside the other: true", run: (t, u) => t.equal(u.rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 3, y: 3, w: 1, h: 1 }), true) },
        { name: "Side by side but different heights: false", run: (t, u) => t.equal(u.rectsOverlap({ x: 0, y: 0, w: 4, h: 2 }, { x: 1, y: 5, w: 2, h: 2 }), false) },
      ],
      hints: [
        "Start with the left-right pair: `a.x < b.x + b.w && a.x + a.w > b.x`",
        "Then add `&&` and the up-down pair: `a.y < b.y + b.h && a.y + a.h > b.y`",
      ],
      transfer: "Box collision (often called AABB) is in nearly every 2D game, and in apps that check if a dragged item is dropped on a target.",
      card: {
        title: "Rectangle collision",
        summary: "Two boxes overlap when they overlap on x AND on y.",
        code: `a.x < b.x + b.w && a.x + a.w > b.x &&\na.y < b.y + b.h && a.y + a.h > b.y`,
        uses: ["2D games", "drag and drop", "layout"],
      },
    },
    {
      id: "c8-circles",
      diagram: "circles",
      title: "Tackle radius",
      type: "code",
      minutes: 4,
      slot: "circlesTouch",
      toy: "chase",
      mission: "Write `circlesTouch(a, b)`. Gridiron Drive uses it to decide when a defender reaches you.",
      notes: `
        Players are easier to treat as **circles**. Each one has \`x\`, \`y\`, and \`r\` (radius).

        Two circles touch when the distance between their centers is **less than or equal to** the two radii added together:

        **distance ≤ a.r + b.r**
      `,
      example: { code: `// a at (0, 0) with r 1, b at (1.5, 0) with r 1\n// distance 1.5, and 1.5 <= 1 + 1, so they touch.`, caption: "Overlap happens before the centers meet." },
      task: "Write `circlesTouch(a, b)`. Work out the distance with `dx` and `dy` (like your distance function), then compare it with `a.r + b.r`.",
      starter: `function circlesTouch(a, b) {\n  \n}\n`,
      solution: `function circlesTouch(a, b) {\n  const dx = b.x - a.x;\n  const dy = b.y - a.y;\n  return Math.sqrt(dx * dx + dy * dy) <= a.r + b.r;\n}`,
      exports: ["circlesTouch"],
      tests: [
        { name: "Overlapping: true", run: (t, u) => t.equal(u.circlesTouch({ x: 0, y: 0, r: 1 }, { x: 1.5, y: 0, r: 1 }), true) },
        { name: "Apart: false", run: (t, u) => t.equal(u.circlesTouch({ x: 0, y: 0, r: 0.5 }, { x: 2, y: 0, r: 0.5 }), false) },
        { name: "Exactly touching: true", run: (t, u) => t.equal(u.circlesTouch({ x: 0, y: 0, r: 1 }, { x: 0, y: 2, r: 1 }), true) },
        { name: "Diagonal: (0,0) and (3,4) with radii 2 and 3", run: (t, u) => t.equal(u.circlesTouch({ x: 0, y: 0, r: 2 }, { x: 3, y: 4, r: 3 }), true) },
      ],
      hints: [
        "`const dx = b.x - a.x;` `const dy = b.y - a.y;`",
        "`return Math.sqrt(dx * dx + dy * dy) <= a.r + b.r;`",
      ],
      transfer: "Circle collision is used for bullets, coins, planets, and touch targets on phones. It's simple and fast.",
      card: {
        title: "Circle collision",
        summary: "Circles touch when the distance between centers ≤ the sum of the radii.",
        code: `distance(a, b) <= a.r + b.r`,
        uses: ["games", "touch targets", "proximity alerts"],
      },
    },
    {
      id: "c8-chase",
      diagram: "chase",
      title: "Defenders on the hunt",
      type: "code",
      minutes: 7,
      slot: "chase",
      toy: "chase",
      mission: "Write `chase(defender, target, dt)`. Every defender in Gridiron Drive will run with it.",
      notes: `
        To move toward a target, a defender needs a **direction** and a **step size**:

        1. \`dx\`, \`dy\`, and \`dist\`: how far to the target.
        2. \`step = defender.speed * dt\`: how far he can move this frame.
        3. If \`dist <= step\`, he arrives this frame: return the target's position (don't run past it).
        4. Otherwise move along the direction: \`x + (dx / dist) * step\` (and the same for y).

        \`dx / dist\` is the direction with length 1. That's the same idea as your \`normalize\`.
      `,
      example: { code: `// Defender at (0, 0), speed 5. Target at (6, 8). dt = 1.\n// dist = 10, step = 5\n// x = 0 + (6 / 10) * 5 = 3\n// y = 0 + (8 / 10) * 5 = 4`, caption: "Halfway there after one second." },
      task: "Write `chase(defender, target, dt)` that returns the defender's new `{ x, y }`. Then try **Preview**: click the field and try to escape your own defense.",
      starter: `function chase(defender, target, dt) {\n  const dx = target.x - defender.x;\n  const dy = target.y - defender.y;\n  const dist = Math.sqrt(dx * dx + dy * dy);\n  const step = defender.speed * dt;\n  // arrive this frame?\n\n  // otherwise, take one step toward the target\n}\n`,
      solution: `function chase(defender, target, dt) {\n  const dx = target.x - defender.x;\n  const dy = target.y - defender.y;\n  const dist = Math.sqrt(dx * dx + dy * dy);\n  const step = defender.speed * dt;\n  if (dist <= step) {\n    return { x: target.x, y: target.y };\n  }\n  return {\n    x: defender.x + (dx / dist) * step,\n    y: defender.y + (dy / dist) * step,\n  };\n}`,
      exports: ["chase"],
      tests: [
        { name: "Straight ahead: (0, 0) moves to (5, 0)", run: (t, u) => { const p = u.chase({ x: 0, y: 0, speed: 5 }, { x: 10, y: 0 }, 1); t.near(p.x, 5); t.near(p.y, 0); } },
        { name: "Half a second covers half the distance", run: (t, u) => { const p = u.chase({ x: 0, y: 0, speed: 5 }, { x: 10, y: 0 }, 0.5); t.near(p.x, 2.5); } },
        { name: "Diagonal: (0, 0) toward (6, 8) moves to (3, 4)", run: (t, u) => { const p = u.chase({ x: 0, y: 0, speed: 5 }, { x: 6, y: 8 }, 1); t.near(p.x, 3); t.near(p.y, 4); } },
        { name: "Close target: stop on it, don't run past", run: (t, u) => { const p = u.chase({ x: 0, y: 0, speed: 10 }, { x: 3, y: 4 }, 1); t.near(p.x, 3); t.near(p.y, 4); } },
        { name: "Already there: stay put (no dividing by 0)", run: (t, u) => { const p = u.chase({ x: 2, y: 2, speed: 5 }, { x: 2, y: 2 }, 1); t.near(p.x, 2); t.near(p.y, 2); } },
      ],
      hints: [
        "Arrive check: `if (dist <= step) { return { x: target.x, y: target.y }; }`. It also handles dist being 0.",
        "Otherwise: `x: defender.x + (dx / dist) * step` and `y: defender.y + (dy / dist) * step`.",
      ],
      transfer: "\"Move toward a target\" is the core of game AI: enemies, followers, homing missiles, and cursor-following animations.",
      football: "Good defenders don't run at the ball carrier. They take a **pursuit angle** to where he's going. Gridiron Drive aims your chase() at a lead point for that reason.",
      card: {
        title: "Steering toward a target",
        summary: "Direction = (dx, dy) / dist. Step = speed × dt. Don't overshoot: if dist ≤ step, arrive.",
        code: `if (dist <= step) return target;\nreturn { x: d.x + dx / dist * step, y: d.y + dy / dist * step };`,
        uses: ["enemy AI", "followers", "smooth animation"],
      },
    },
    {
      id: "c8-closest",
      title: "Who makes the tackle?",
      type: "code",
      minutes: 5,
      mission: "Write `closestDefender(defenders, carrier)` that finds the nearest defender.",
      notes: `
        Finding the closest item is one of the most common algorithms in programming:

        1. Start with "best = nothing" and "best distance = Infinity" (bigger than any number).
        2. Loop through the list. If an item is closer than the best so far, it becomes the new best.
        3. Return the best (or \`null\` if the list was empty).
      `,
      given: `function distance(a, b) {\n  const dx = b.x - a.x;\n  const dy = b.y - a.y;\n  return Math.sqrt(dx * dx + dy * dy);\n}`,
      task: "Write `closestDefender(defenders, carrier)` that returns the defender object closest to the carrier, or `null` if there are no defenders.",
      starter: `function closestDefender(defenders, carrier) {\n  let best = null;\n  let bestDist = Infinity;\n  // loop here\n  return best;\n}\n`,
      solution: `function closestDefender(defenders, carrier) {\n  let best = null;\n  let bestDist = Infinity;\n  for (const d of defenders) {\n    const dist = distance(d, carrier);\n    if (dist < bestDist) {\n      bestDist = dist;\n      best = d;\n    }\n  }\n  return best;\n}`,
      exports: ["closestDefender"],
      tests: [
        { name: "Finds the closest of three", run: (t, u) => { const ds = [{ id: "LB", x: 10, y: 0 }, { id: "CB", x: 3, y: 4 }, { id: "S", x: 20, y: 20 }]; const c = u.closestDefender(ds, { x: 0, y: 0 }); t.ok(c && c.id === "CB", "The CB at (3, 4) is only 5 yards away."); } },
        { name: "One defender: that's the one", run: (t, u) => { const c = u.closestDefender([{ id: "DL", x: 50, y: 50 }], { x: 0, y: 0 }); t.ok(c && c.id === "DL"); } },
        { name: "No defenders: `null`", run: (t, u) => t.equal(u.closestDefender([], { x: 0, y: 0 }), null) },
      ],
      hints: [
        "Loop with `for (const d of defenders)` and get `const dist = distance(d, carrier);`",
        "`if (dist < bestDist) { bestDist = dist; best = d; }`",
      ],
      transfer: "\"Find the closest\" powers store locators, ride-share matching, autocomplete, and enemy targeting.",
      card: {
        title: "Finding the closest",
        summary: "Track the best item and its distance. Start the best distance at Infinity.",
        code: `let best = null, bestDist = Infinity;\nfor (const d of list) {\n  const dist = distance(d, me);\n  if (dist < bestDist) { bestDist = dist; best = d; }\n}`,
        uses: ["nearest store", "matching", "AI targets"],
      },
    },
    {
      id: "c8-random",
      title: "Break the tackle",
      type: "code",
      minutes: 5,
      slot: "breaksTackle",
      mission: "Write `breaksTackle(power, mashes, roll)`. It decides tackle breaks in Gridiron Drive.",
      notes: `
        [[Math.random]] gives a random decimal from 0 up to (but not including) 1. A "40% chance" means: \`Math.random() < 0.4\`.

        In Tecmo Bowl, mashing buttons helped you break tackles. Here's the rule:
        - chance = \`power * 0.05 + mashes * 0.04\`
        - but never more than **0.8** (an 80% cap): use \`Math.min(chance, 0.8)\`
        - you break free if \`roll < chance\`

        **Why is \`roll\` a parameter** instead of calling Math.random() inside? Because random code is hard to test. The game passes in \`Math.random()\`, but the checks can pass in exact numbers. This trick is called making randomness **testable**.
      `,
      example: { code: `// power 6, 5 mashes:\n// chance = 6 * 0.05 + 5 * 0.04 = 0.3 + 0.2 = 0.5\n// roll 0.4: 0.4 < 0.5, so he breaks free`, caption: "A 50% chance." },
      task: "Write `breaksTackle(power, mashes, roll)` that returns `true` when `roll` is less than the capped chance.",
      starter: `function breaksTackle(power, mashes, roll) {\n  \n}\n`,
      solution: `function breaksTackle(power, mashes, roll) {\n  const chance = Math.min(power * 0.05 + mashes * 0.04, 0.8);\n  return roll < chance;\n}`,
      exports: ["breaksTackle"],
      tests: [
        { name: "50% chance, roll 0.4: breaks free", run: (t, u) => t.equal(u.breaksTackle(6, 5, 0.4), true) },
        { name: "50% chance, roll 0.6: tackled", run: (t, u) => t.equal(u.breaksTackle(6, 5, 0.6), false) },
        { name: "The cap: even huge mashing is at most 80%", run: (t, u) => { t.equal(u.breaksTackle(10, 20, 0.79), true); t.equal(u.breaksTackle(10, 20, 0.85), false, "Use Math.min(chance, 0.8) so the chance never goes above 0.8."); } },
        { name: "No mashing, low power: a tiny 5% chance", run: (t, u) => { t.equal(u.breaksTackle(1, 0, 0.04), true); t.equal(u.breaksTackle(1, 0, 0.06), false); } },
      ],
      hints: [
        "`const chance = Math.min(power * 0.05 + mashes * 0.04, 0.8);`",
        "`return roll < chance;`",
      ],
      transfer: "Game loot drops, A/B tests on websites, and simulations all use random numbers. Passing the random number in (instead of creating it inside) is how pros test that code.",
      card: {
        title: "Random chances (testable)",
        summary: "`Math.random() < p` happens with probability p. Pass the random number in as a parameter so you can test it.",
        code: `function breaks(power, roll) {\n  return roll < Math.min(power * 0.05, 0.8);\n}\nbreaks(6, Math.random());`,
        uses: ["loot drops", "simulations", "A/B tests"],
      },
    },
    {
      id: "c8-predict-random",
      title: "Roll the dice",
      type: "predict",
      minutes: 1,
      mission: "Predict what kind of number this code makes.",
      question: "What can this print?",
      code: `console.log(Math.floor(Math.random() * 6) + 1);`,
      options: [
        { text: "A decimal between 0 and 6", why: "Math.floor removes the decimal part, so the result is always a whole number." },
        { text: "A whole number from 1 to 6", why: "Yes! random × 6 is 0 to 5.99. floor makes it 0 to 5. Then + 1 makes it 1 to 6, like a die." },
        { text: "Always 6", why: "Math.random() changes every time, so the result changes too." },
        { text: "A whole number from 0 to 5", why: "Close! That's before the + 1." },
      ],
      answer: 1,
      explain: "`Math.floor(Math.random() * n) + 1` is the classic recipe for \"a random whole number from 1 to n\". Save it in your Playbook brain.",
    },
    {
      id: "c8-debug-chase",
      title: "Fix the fumble: the defender runs away",
      type: "debug",
      minutes: 4,
      mission: "Fix the chase code: right now defenders run AWAY from the ball carrier.",
      notes: `
        When something moves the exact wrong way, look for a **sign** bug: a subtraction done in the wrong order. \`a - b\` and \`b - a\` are opposites.

        Direction to a target is always **target minus start**.
      `,
      task: "Run it, check the results, and fix the direction.",
      starter: `function chase(defender, target, dt) {\n  const dx = defender.x - target.x;\n  const dy = defender.y - target.y;\n  const dist = Math.sqrt(dx * dx + dy * dy);\n  const step = defender.speed * dt;\n  if (dist <= step) return { x: target.x, y: target.y };\n  return {\n    x: defender.x + (dx / dist) * step,\n    y: defender.y + (dy / dist) * step,\n  };\n}\n`,
      solution: `function chase(defender, target, dt) {\n  const dx = target.x - defender.x;\n  const dy = target.y - defender.y;\n  const dist = Math.sqrt(dx * dx + dy * dy);\n  const step = defender.speed * dt;\n  if (dist <= step) return { x: target.x, y: target.y };\n  return {\n    x: defender.x + (dx / dist) * step,\n    y: defender.y + (dy / dist) * step,\n  };\n}`,
      exports: ["chase"],
      tests: [
        { name: "Moves toward a target on the right", run: (t, u) => { const p = u.chase({ x: 0, y: 0, speed: 5 }, { x: 10, y: 0 }, 1); t.near(p.x, 5, 0.001, "The defender should move to x = 5, toward the target."); } },
        { name: "Moves toward a target above", run: (t, u) => { const p = u.chase({ x: 0, y: 10, speed: 2 }, { x: 0, y: 0 }, 1); t.near(p.y, 8); } },
      ],
      hints: [
        "Look at the first two lines. Which point should come first in the subtraction?",
        "Change them to `target.x - defender.x` and `target.y - defender.y`.",
      ],
      transfer: "Sign bugs flip things: a scroll goes the wrong way, a balance goes negative. Checking \"which minus which\" is a great debugging habit.",
    },
    {
      id: "c8-cross-hit",
      title: "Cross-Training: is the mouse on the button?",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `isInside(point, rect)` for clicking on buttons in an app.",
      notes: `
        Same skill as box collision, simpler: is one **point** inside a **rectangle**? This time, being exactly on the edge counts as inside.
      `,
      task: "Return `true` when `point.x` is between `rect.x` and `rect.x + rect.w`, and `point.y` is between `rect.y` and `rect.y + rect.h` (edges included).",
      starter: `function isInside(point, rect) {\n  \n}\n`,
      solution: `function isInside(point, rect) {\n  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;\n}`,
      exports: ["isInside"],
      tests: [
        { name: "A click in the middle of the button", run: (t, u) => t.equal(u.isInside({ x: 50, y: 20 }, { x: 10, y: 10, w: 100, h: 30 }), true) },
        { name: "A click outside", run: (t, u) => t.equal(u.isInside({ x: 5, y: 20 }, { x: 10, y: 10, w: 100, h: 30 }), false) },
        { name: "A click exactly on the corner counts", run: (t, u) => t.equal(u.isInside({ x: 110, y: 40 }, { x: 10, y: 10, w: 100, h: 30 }), true) },
      ],
      hints: [
        "Four conditions with `&&`, using `>=` and `<=` so edges count.",
        "`point.x >= rect.x && point.x <= rect.x + rect.w && ...` and the same for y.",
      ],
      transfer: "This \"hit test\" is how every app knows which button you clicked or tapped.",
    },
    {
      id: "c8-play",
      title: "Play what you built: juke the defense",
      type: "play",
      minutes: 3,
      game: "drive",
      event: "juke",
      mission: "Make a defender miss with a juke while your `chase()` runs the defense.",
      goal: "Get the ball on a run play. When a defender is about to reach you, press **A** (or Space) to **juke**. Make one miss! Your `chase()`, `circlesTouch()`, and `breaksTackle()` are running the contact.",
    },
  ],
});
