/* =========================================================
   Chapter 7: Air It Out
   Physics: gravity, distance, angles, leading the receiver.
   ========================================================= */
Curriculum.addChapter({
  id: "c7",
  number: 7,
  title: "Air It Out",
  plain: "Physics: gravity, distance, angles, and leading the receiver",
  skills: ["simulation", "gravity", "distance formula", "angles and radians", "Math.sin / Math.cos", "predicting motion"],
  intro: `
    A great quarterback doesn't throw to where the receiver **is**. He throws to where the receiver **will be**. That's physics, and you're about to code it.

    Your functions will fly every pass in Gridiron Drive: the arc of the ball, the lead, and whether it can be caught.

    **About the math:** every formula here is shown with a real-number example first. You don't need to memorize anything. The Playbook keeps every formula for you.
  `,
  lessons: [
    {
      id: "c7-gravity-quiz",
      title: "What goes up",
      type: "quiz",
      minutes: 1,
      mission: "Answer one question about gravity in games.",
      question: "Each frame, gravity takes a little bit away from the ball's **upward speed** (called `vz`). A ball is thrown upward. What happens over time?",
      options: [
        { text: "It keeps going up forever.", why: "Gravity keeps subtracting, so the upward speed can't last." },
        { text: "It rises slower and slower, stops at the top, then falls faster and faster.", why: "Exactly. vz shrinks to 0 at the top, then turns negative, so the ball falls." },
        { text: "It floats at the same height.", why: "That would need vz to stay the same, but gravity changes it every frame." },
        { text: "It falls right away.", why: "It starts with upward speed, so it rises first." },
      ],
      answer: 1,
      explain: "That arc is called a **parabola**. Every thrown or kicked ball in every game follows this rule. Next, you'll code it.",
    },
    {
      id: "c7-update-ball",
      diagram: "arc",
      title: "Ball flight",
      type: "code",
      minutes: 7,
      slot: "updateBall",
      toy: "throw",
      mission: "Write `updateBall(ball, dt)`: one frame of a pass in flight. It will fly every pass in Gridiron Drive.",
      notes: `
        The ball has a position and a velocity in 3D:

        - \`x\`, \`y\`: where it is over the field
        - \`z\`: its **height** above the ground
        - \`vx\`, \`vy\`, \`vz\`: its speed in each direction
        - \`g\`: the strength of [[gravity]]

        Each frame, do these steps **in this order**:

        1. Gravity lowers the upward speed: \`vz = ball.vz - ball.g * dt\`
        2. Height uses the **new** vz: \`z = ball.z + vz * dt\`
        3. Across the field: \`x = ball.x + ball.vx * dt\` and \`y = ball.y + ball.vy * dt\`

        Return a new object with all of them: \`{ x, y, z, vx, vy, vz }\`. (vx and vy don't change. Only gravity, pulling down, changes vz.)
      `,
      example: { code: `// One frame of 0.5 seconds:\n// ball: z = 2, vz = 5, g = 12\n// vz = 5 - 12 * 0.5 = -1   (now falling)\n// z  = 2 + (-1) * 0.5 = 1.5`, caption: "With real numbers. Notice step 2 uses the NEW vz (-1)." },
      task: "Write `updateBall(ball, dt)` following the three steps. Then try **Preview**: press Throw and watch your arc in the height strip.",
      starter: `function updateBall(ball, dt) {\n  const vz = ;\n  return {\n    x: ,\n    y: ,\n    z: ,\n    vx: ball.vx,\n    vy: ball.vy,\n    vz: vz,\n  };\n}\n`,
      solution: `function updateBall(ball, dt) {\n  const vz = ball.vz - ball.g * dt;\n  return {\n    x: ball.x + ball.vx * dt,\n    y: ball.y + ball.vy * dt,\n    z: ball.z + vz * dt,\n    vx: ball.vx,\n    vy: ball.vy,\n    vz: vz,\n  };\n}`,
      exports: ["updateBall"],
      tests: [
        { name: "Gravity: vz goes from 5 to -1 in half a second", run: (t, u) => { const b = u.updateBall({ x: 0, y: 0, z: 2, vx: 10, vy: 0, vz: 5, g: 12 }, 0.5); t.near(b.vz, -1); } },
        { name: "Height uses the new vz: z becomes 1.5", run: (t, u) => { const b = u.updateBall({ x: 0, y: 0, z: 2, vx: 10, vy: 0, vz: 5, g: 12 }, 0.5); t.near(b.z, 1.5, 0.001, "Compute vz first, then z = ball.z + vz * dt with the new vz."); } },
        { name: "It moves across the field: x becomes 5", run: (t, u) => { const b = u.updateBall({ x: 0, y: 0, z: 2, vx: 10, vy: 0, vz: 5, g: 12 }, 0.5); t.near(b.x, 5); t.near(b.y, 0); } },
        { name: "A short frame: y moves 0.4 and z rises to 0.48", run: (t, u) => { const b = u.updateBall({ x: 1, y: 2, z: 0, vx: 0, vy: 4, vz: 6, g: 12 }, 0.1); t.near(b.y, 2.4); t.near(b.z, 0.48); t.near(b.vz, 4.8); t.near(b.x, 1); } },
        { name: "vx and vy stay the same", run: (t, u) => { const b = u.updateBall({ x: 0, y: 0, z: 1, vx: 7, vy: -3, vz: 0, g: 12 }, 0.2); t.near(b.vx, 7); t.near(b.vy, -3); } },
      ],
      hints: [
        "`const vz = ball.vz - ball.g * dt;`",
        "`x: ball.x + ball.vx * dt,` and `y: ball.y + ball.vy * dt,`",
        "`z: ball.z + vz * dt,` (this vz is the new one you just made, with no `ball.` in front).",
      ],
      transfer: "This is a real physics simulation. Angry Birds, basketball games, and even rocket simulators update velocity and position this way every frame.",
      football: "An NFL pass can leave the QB's hand at about 50 to 60 miles per hour.",
      card: {
        title: "Simulating gravity",
        summary: "Each frame: velocity changes from gravity, then position changes from velocity.",
        code: `const vz = ball.vz - ball.g * dt;\nconst z = ball.z + vz * dt;`,
        uses: ["thrown objects", "jumping", "falling and bouncing"],
      },
    },
    {
      id: "c7-distance",
      diagram: "distance",
      title: "How far apart?",
      type: "code",
      minutes: 5,
      slot: "distance",
      mission: "Write `distance(a, b)`. The game uses it to measure space between players and the ball.",
      notes: `
        Two points: \`a\` and \`b\`, each with \`x\` and \`y\`. The straight-line distance between them comes from the **Pythagorean theorem** (the same idea as in \`normalize\`):

        1. \`dx = b.x - a.x\` (how far apart left-right)
        2. \`dy = b.y - a.y\` (how far apart up-down)
        3. distance = \`Math.sqrt(dx * dx + dy * dy)\`

        It doesn't matter if dx is negative: squaring makes it positive.
      `,
      example: { code: `// a at (0, 0), b at (3, 4):\n// dx = 3, dy = 4\n// Math.sqrt(9 + 16) = Math.sqrt(25) = 5`, caption: "The 3-4-5 triangle again." },
      task: "Write `distance(a, b)` that returns the straight-line distance.",
      starter: `function distance(a, b) {\n  \n}\n`,
      solution: `function distance(a, b) {\n  const dx = b.x - a.x;\n  const dy = b.y - a.y;\n  return Math.sqrt(dx * dx + dy * dy);\n}`,
      exports: ["distance"],
      tests: [
        { name: "(0, 0) to (3, 4) is 5", run: (t, u) => t.near(u.distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5) },
        { name: "Same spot is 0", run: (t, u) => t.near(u.distance({ x: 7, y: 7 }, { x: 7, y: 7 }), 0) },
        { name: "Works with negative numbers: (-1, -1) to (2, 3) is 5", run: (t, u) => t.near(u.distance({ x: -1, y: -1 }, { x: 2, y: 3 }), 5) },
        { name: "Order doesn't matter: (10, 0) to (4, 0) is 6", run: (t, u) => t.near(u.distance({ x: 10, y: 0 }, { x: 4, y: 0 }), 6) },
      ],
      hints: [
        "`const dx = b.x - a.x;` and `const dy = b.y - a.y;`",
        "`return Math.sqrt(dx * dx + dy * dy);`",
      ],
      transfer: "Distance checks run maps (\"3.2 miles away\"), game AI, touch screens, and recommendation systems.",
      card: {
        title: "The distance formula",
        summary: "√(dx² + dy²). Works for any two points.",
        code: `const dx = b.x - a.x;\nconst dy = b.y - a.y;\nMath.sqrt(dx * dx + dy * dy);`,
        uses: ["maps", "collisions", "closest item"],
      },
    },
    {
      id: "c7-angles",
      diagram: "angles",
      title: "Aim with angles",
      type: "code",
      minutes: 6,
      mission: "Write `throwVelocity(speed, angleDeg)` to turn an angle into `vx` and `vy`.",
      notes: `
        A QB aims in a **direction**. Directions are angles, and \`Math.cos\` and \`Math.sin\` turn an angle into x and y parts:

        - \`vx = Math.cos(angle) * speed\`
        - \`vy = Math.sin(angle) * speed\`

        One catch: JavaScript's \`Math.cos\` and \`Math.sin\` use [[radians]], not degrees. To convert: **radians = degrees × π ÷ 180**. (\`Math.PI\` is π, about 3.14159.)

        | Angle | Direction | cos | sin |
        |---|---|---|---|
        | 0° | right | 1 | 0 |
        | 90° | down (screen y) | 0 | 1 |
        | 30° | right and a bit down | 0.866 | 0.5 |
      `,
      example: { code: `const r = 30 * Math.PI / 180;   // 30 degrees in radians\nconsole.log(Math.cos(r) * 20);  // 17.32\nconsole.log(Math.sin(r) * 20);  // 10`, caption: "A 20-yard-per-second throw at 30°." },
      task: "Write `throwVelocity(speed, angleDeg)`:\n1. Convert `angleDeg` to radians.\n2. Return `{ vx: Math.cos(r) * speed, vy: Math.sin(r) * speed }`.",
      starter: `function throwVelocity(speed, angleDeg) {\n  const r = ;\n  return { vx: , vy: };\n}\n`,
      solution: `function throwVelocity(speed, angleDeg) {\n  const r = angleDeg * Math.PI / 180;\n  return { vx: Math.cos(r) * speed, vy: Math.sin(r) * speed };\n}`,
      exports: ["throwVelocity"],
      tests: [
        { name: "0° goes straight right: (10, 0)", run: (t, u) => { const v = u.throwVelocity(10, 0); t.near(v.vx, 10); t.near(v.vy, 0); } },
        { name: "90° goes straight down the screen: (0, 10)", run: (t, u) => { const v = u.throwVelocity(10, 90); t.near(v.vx, 0); t.near(v.vy, 10); } },
        { name: "30° at speed 20: (17.32, 10)", run: (t, u) => { const v = u.throwVelocity(20, 30); t.near(v.vx, 17.3205, 0.001, "Remember to convert degrees to radians first."); t.near(v.vy, 10); } },
      ],
      hints: [
        "`const r = angleDeg * Math.PI / 180;`",
        "`return { vx: Math.cos(r) * speed, vy: Math.sin(r) * speed };`",
      ],
      transfer: "Angles to directions is how games aim, how robots turn, and how charts draw pie slices.",
      card: {
        title: "Angles to directions",
        summary: "Convert degrees to radians (× π / 180). Then x = cos(angle) × speed, y = sin(angle) × speed.",
        code: `const r = deg * Math.PI / 180;\nconst vx = Math.cos(r) * speed;\nconst vy = Math.sin(r) * speed;`,
        uses: ["aiming", "rotation", "circular motion"],
      },
    },
    {
      id: "c7-lead",
      title: "Lead the receiver",
      type: "code",
      minutes: 5,
      slot: "leadTarget",
      toy: "throw",
      mission: "Write `leadTarget(receiver, flightTime)`: throw to where the receiver will be.",
      notes: `
        A pass takes time to arrive. If it's in the air for 1 second and the receiver runs 8 yards per second, he'll be **8 yards further** by the time it gets there.

        So the future position is: **position + velocity × time**

        - \`x: receiver.x + receiver.vx * flightTime\`
        - \`y: receiver.y + receiver.vy * flightTime\`
      `,
      example: { code: `// Receiver at x 20, running 8 yards/sec to the right.\n// The ball takes 1 second.\n// Throw to x = 20 + 8 * 1 = 28`, caption: "Aim 8 yards ahead of him." },
      task: "Write `leadTarget(receiver, flightTime)` that returns `{ x, y }` of the receiver's future position. In **Preview**, compare your throws to the no-lead throws.",
      starter: `function leadTarget(receiver, flightTime) {\n  \n}\n`,
      solution: `function leadTarget(receiver, flightTime) {\n  return {\n    x: receiver.x + receiver.vx * flightTime,\n    y: receiver.y + receiver.vy * flightTime,\n  };\n}`,
      exports: ["leadTarget"],
      tests: [
        { name: "Running right: lead 8 yards ahead", run: (t, u) => { const p = u.leadTarget({ x: 20, y: 10, vx: 8, vy: 0 }, 1); t.near(p.x, 28); t.near(p.y, 10); } },
        { name: "Running up the screen for half a second", run: (t, u) => { const p = u.leadTarget({ x: 30, y: 20, vx: 0, vy: -6 }, 0.5); t.near(p.x, 30); t.near(p.y, 17); } },
        { name: "A receiver standing still: throw right at him", run: (t, u) => { const p = u.leadTarget({ x: 5, y: 5, vx: 0, vy: 0 }, 2); t.near(p.x, 5); t.near(p.y, 5); } },
      ],
      hints: [
        "Same pattern as movement: position + speed × time.",
        "`return { x: receiver.x + receiver.vx * flightTime, y: receiver.y + receiver.vy * flightTime };`",
      ],
      transfer: "Predicting where something will be is used in sports games, missile and drone guidance, and even scrolling (\"where will the page be when the user lets go?\").",
      football: "Throwing before the receiver turns around is called **throwing with anticipation**. It's what separates great quarterbacks.",
      card: {
        title: "Predicting motion",
        summary: "future = position + velocity × time.",
        code: `x: r.x + r.vx * t,\ny: r.y + r.vy * t,`,
        uses: ["leading targets", "AI prediction", "animation"],
      },
    },
    {
      id: "c7-catch",
      title: "Can he catch it?",
      type: "code",
      minutes: 5,
      slot: "isCatchable",
      toy: "throw",
      mission: "Write `isCatchable(ball, receiver)`. It decides catches in Gridiron Drive.",
      notes: `
        A pass is catchable when **both** are true:

        1. The ball is low enough to reach: \`ball.z <= 2.5\` (yards high)
        2. The ball is close enough: distance between the ball and the receiver is \`<= receiver.reach\`

        Your \`distance\` function is already on the team (see "Code already on your team" below), so you can call it.
      `,
      given: `function distance(a, b) {\n  const dx = b.x - a.x;\n  const dy = b.y - a.y;\n  return Math.sqrt(dx * dx + dy * dy);\n}`,
      task: "Write `isCatchable(ball, receiver)` that returns `true` only when both rules pass. Use `&&` and `distance(ball, receiver)`.",
      starter: `function isCatchable(ball, receiver) {\n  \n}\n`,
      solution: `function isCatchable(ball, receiver) {\n  return ball.z <= 2.5 && distance(ball, receiver) <= receiver.reach;\n}`,
      exports: ["isCatchable"],
      tests: [
        { name: "Low and close: catchable", run: (t, u) => t.equal(u.isCatchable({ x: 10, y: 10, z: 1.5 }, { x: 10.5, y: 10, reach: 1.2 }), true) },
        { name: "Too high: not catchable", run: (t, u) => t.equal(u.isCatchable({ x: 10, y: 10, z: 4 }, { x: 10, y: 10, reach: 1.2 }), false) },
        { name: "Too far: not catchable", run: (t, u) => t.equal(u.isCatchable({ x: 10, y: 10, z: 1 }, { x: 13, y: 10, reach: 1.2 }), false) },
        { name: "Right at the edge of his reach: catchable", run: (t, u) => t.equal(u.isCatchable({ x: 0, y: 0, z: 2.5 }, { x: 0.6, y: 0.8, reach: 1 }), true) },
      ],
      hints: [
        "Two conditions joined with `&&`.",
        "`return ball.z <= 2.5 && distance(ball, receiver) <= receiver.reach;`",
      ],
      transfer: "Combining a helper function with a condition is everyday code: `isNearby(store) && store.isOpen`.",
      card: {
        title: "Helper functions in conditions",
        summary: "Call your own functions inside conditions to keep them short and readable.",
        code: `return ball.z <= 2.5 && distance(ball, wr) <= wr.reach;`,
        uses: ["readable rules", "game checks", "filters"],
      },
    },
    {
      id: "c7-debug-radians",
      title: "Fix the fumble: upside-down math",
      type: "debug",
      minutes: 4,
      mission: "Fix `toRadians` so 180 degrees becomes π (about 3.14).",
      notes: `
        A formula can be written perfectly and still be wrong if the pieces are swapped. Always test with a number you know the answer to.

        180° is half a circle, which is exactly π radians.
      `,
      task: "Run it and compare the output with π (3.14159). Fix the formula.",
      starter: `function toRadians(deg) {\n  return deg * 180 / Math.PI;\n}\n\nconsole.log(toRadians(180));\n`,
      solution: `function toRadians(deg) {\n  return deg * Math.PI / 180;\n}\n\nconsole.log(toRadians(180));`,
      exports: ["toRadians"],
      tests: [
        { name: "180° is π", run: (t, u) => t.near(u.toRadians(180), Math.PI, 0.0001) },
        { name: "90° is π / 2", run: (t, u) => t.near(u.toRadians(90), Math.PI / 2, 0.0001) },
        { name: "0° is 0", run: (t, u) => t.near(u.toRadians(0), 0) },
      ],
      hints: [
        "Right now it multiplies by 180 and divides by π. It should be the other way around.",
        "`return deg * Math.PI / 180;`",
      ],
      transfer: "\"Test with a value you know\" is the fastest way to catch math bugs in spreadsheets, finance code, and physics.",
    },
    {
      id: "c7-cross-delivery",
      title: "Cross-Training: delivery time",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `deliveryMinutes(store, home, speed)` for a food delivery app.",
      notes: `
        Same skill, new app: the distance formula. \`Math.ceil(n)\` rounds **up** to the next whole number, so 2.5 minutes becomes 3.
      `,
      given: `function distance(a, b) {\n  const dx = b.x - a.x;\n  const dy = b.y - a.y;\n  return Math.sqrt(dx * dx + dy * dy);\n}`,
      task: "Return `Math.ceil(distance(store, home) / speed)`. Speed is in blocks per minute.",
      starter: `function deliveryMinutes(store, home, speed) {\n  \n}\n`,
      solution: `function deliveryMinutes(store, home, speed) {\n  return Math.ceil(distance(store, home) / speed);\n}`,
      exports: ["deliveryMinutes"],
      tests: [
        { name: "5 blocks at 2 per minute rounds up to 3 minutes", run: (t, u) => t.equal(u.deliveryMinutes({ x: 0, y: 0 }, { x: 3, y: 4 }, 2), 3) },
        { name: "6 blocks at 3 per minute is 2 minutes", run: (t, u) => t.equal(u.deliveryMinutes({ x: 0, y: 0 }, { x: 0, y: 6 }, 3), 2) },
      ],
      hints: [
        "First the distance, then divide by speed, then round up.",
        "`return Math.ceil(distance(store, home) / speed);`",
      ],
      transfer: "Ride-share, maps, and delivery apps estimate arrival times with distance math like this (plus traffic data).",
    },
    {
      id: "c7-play",
      title: "Play what you built: air it out",
      type: "play",
      minutes: 3,
      game: "drive",
      event: "catch",
      mission: "Complete a pass in Gridiron Drive with your own physics.",
      goal: "Call **SLANTS** or **DEEP SHOT**, then press the button shown over a receiver to throw. Your `updateBall()`, `leadTarget()`, and `isCatchable()` fly the ball.",
    },
  ],
});
