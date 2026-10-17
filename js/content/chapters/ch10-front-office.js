/* =========================================================
   Chapter 10: Front Office
   Classes: blueprints, methods, inheritance, sorting.
   ========================================================= */
Curriculum.addChapter({
  id: "c10",
  number: 10,
  title: "Front Office",
  plain: "Classes: blueprints for players and teams",
  skills: ["classes", "constructors", "methods", "extends and super", "getters", "sorting", "organizing bigger programs"],
  intro: `
    The front office manages the whole roster: dozens of players who all share the same kinds of info. Writing each one as a separate object would be a lot of copying.

    A **class** is a blueprint. Write it once, then make as many players as you need with \`new\`. This is how big programs (and game engines) are organized.
  `,
  lessons: [
    {
      id: "c10-class",
      title: "The Player blueprint",
      type: "code",
      minutes: 5,
      mission: "Write a `Player` class with a constructor, then make a QB with `new`.",
      notes: `
        A [[class]] is a blueprint for objects. Its [[constructor]] runs every time you make a new one, and sets up the properties with \`this\`.

        - \`class Player { ... }\` defines the blueprint.
        - \`new Player("Sam", 12, "QB")\` makes one object, called an [[instance]].
      `,
      example: { code: `class Ball {\n  constructor(color) {\n    this.color = color;\n    this.inflated = true;\n  }\n}\n\nconst b = new Ball("brown");\nconsole.log(b.color); // brown`, caption: "The constructor's parameters become the object's properties." },
      task: "1. Finish `class Player` so the constructor stores `name`, `number`, and `position` on `this`.\n2. Create `const qb = new Player(\"Sam\", 12, \"QB\");`",
      starter: `class Player {\n  constructor(name, number, position) {\n    \n  }\n}\n\n`,
      solution: `class Player {\n  constructor(name, number, position) {\n    this.name = name;\n    this.number = number;\n    this.position = position;\n  }\n}\n\nconst qb = new Player("Sam", 12, "QB");`,
      exports: ["Player", "qb"],
      tests: [
        { name: "`Player` is a class", run: (t, u) => { t.isFunction(u.Player, "Player"); t.ok(/^class\b/.test(Function.prototype.toString.call(u.Player)), "Write it with the class keyword."); } },
        { name: "The constructor stores all three properties", run: (t, u) => { const p = new u.Player("Kai", 22, "RB"); t.equal(p.name, "Kai"); t.equal(p.number, 22); t.equal(p.position, "RB"); } },
        { name: "`qb` is Sam, #12, QB", run: (t, u) => { t.ok(u.qb instanceof u.Player, "Make qb with new Player(...)."); t.equal(u.qb.name, "Sam"); t.equal(u.qb.number, 12); } },
      ],
      hints: [
        "Inside the constructor: `this.name = name;` and the same for number and position.",
        "After the class: `const qb = new Player(\"Sam\", 12, \"QB\");`",
      ],
      transfer: "Classes model things in big apps: User, Product, Message, Enemy. Game engines like Phaser and Unity scripts use them everywhere.",
      card: {
        title: "Classes and constructors",
        summary: "A blueprint for objects. `constructor` sets up `this`. Make instances with `new`.",
        code: `class Player {\n  constructor(name) { this.name = name; }\n}\nconst p = new Player("Sam");`,
        uses: ["modeling data", "game entities", "big apps"],
      },
    },
    {
      id: "c10-methods",
      title: "Player methods",
      type: "code",
      minutes: 5,
      mission: "Add `describe()` and `addYards(n)` methods to the `Player` class.",
      notes: `
        Methods in a class are shared by every instance. Inside a method, \`this\` is the player it was called on.
      `,
      task: "1. In the constructor, also set `this.yards = 0;`\n2. `describe()` returns text like `#12 Sam (QB)`.\n3. `addYards(n)` adds `n` to `this.yards` and returns the new total.",
      starter: `class Player {\n  constructor(name, number, position) {\n    this.name = name;\n    this.number = number;\n    this.position = position;\n  }\n\n  describe() {\n    \n  }\n\n  addYards(n) {\n    \n  }\n}\n`,
      solution: "class Player {\n  constructor(name, number, position) {\n    this.name = name;\n    this.number = number;\n    this.position = position;\n    this.yards = 0;\n  }\n\n  describe() {\n    return `#${this.number} ${this.name} (${this.position})`;\n  }\n\n  addYards(n) {\n    this.yards += n;\n    return this.yards;\n  }\n}",
      exports: ["Player"],
      tests: [
        { name: "`describe()` gives `#12 Sam (QB)`", run: (t, u) => t.equal(new u.Player("Sam", 12, "QB").describe(), "#12 Sam (QB)") },
        { name: "New players start with 0 yards", run: (t, u) => t.equal(new u.Player("Kai", 22, "RB").yards, 0) },
        { name: "`addYards` adds up and returns the total", run: (t, u) => { const p = new u.Player("Kai", 22, "RB"); p.addYards(12); t.equal(p.addYards(5), 17); } },
        { name: "Each player keeps their own yards", run: (t, u) => { const a = new u.Player("A", 1, "RB"); const b = new u.Player("B", 2, "RB"); a.addYards(10); t.equal(b.yards, 0); } },
      ],
      hints: [
        "describe: `return `#${this.number} ${this.name} (${this.position})`;`",
        "addYards: `this.yards += n;` then `return this.yards;`. Don't forget `this.yards = 0;` in the constructor.",
      ],
      transfer: "Methods give objects abilities: `account.deposit()`, `video.pause()`, `enemy.attack()`.",
      card: {
        title: "Class methods",
        summary: "Functions inside a class. Every instance can call them, and `this` is that instance.",
        code: `describe() {\n  return \`#\${this.number} \${this.name}\`;\n}`,
        uses: ["object behavior", "formatting", "updating state"],
      },
    },
    {
      id: "c10-extends",
      title: "Receivers are players too",
      type: "code",
      minutes: 6,
      mission: "Make a `Receiver` class that **extends** `Player` and adds catches.",
      notes: `
        [[extends]] makes a class that starts with everything another class has. This is [[inheritance]].

        - \`class Receiver extends Player { ... }\`
        - In the constructor, call \`super(...)\` **first**. It runs the Player constructor.
        - Then add new things, like \`this.catches = 0;\`
      `,
      given: "class Player {\n  constructor(name, number, position) {\n    this.name = name;\n    this.number = number;\n    this.position = position;\n    this.yards = 0;\n  }\n  describe() {\n    return `#${this.number} ${this.name} (${this.position})`;\n  }\n}",
      task: "Write `class Receiver extends Player`:\n1. `constructor(name, number)` calls `super(name, number, \"WR\")` and sets `this.catches = 0`.\n2. `catchBall(yards)` adds 1 to `catches`, adds `yards` to `this.yards`, and returns `this.catches`.",
      starter: `class Receiver extends Player {\n  constructor(name, number) {\n    \n  }\n\n  catchBall(yards) {\n    \n  }\n}\n`,
      solution: `class Receiver extends Player {\n  constructor(name, number) {\n    super(name, number, "WR");\n    this.catches = 0;\n  }\n\n  catchBall(yards) {\n    this.catches += 1;\n    this.yards += yards;\n    return this.catches;\n  }\n}`,
      exports: ["Receiver", "Player"],
      tests: [
        { name: "A Receiver is also a Player", run: (t, u) => { const r = new u.Receiver("Jo", 88); t.ok(r instanceof u.Player, "Use extends Player."); } },
        { name: "Position is set to WR automatically", run: (t, u) => t.equal(new u.Receiver("Jo", 88).position, "WR") },
        { name: "It can use Player's `describe()`", run: (t, u) => t.equal(new u.Receiver("Jo", 88).describe(), "#88 Jo (WR)") },
        { name: "`catchBall(12)` counts the catch and the yards", run: (t, u) => { const r = new u.Receiver("Jo", 88); t.equal(r.catchBall(12), 1); r.catchBall(8); t.equal(r.catches, 2); t.equal(r.yards, 20); } },
      ],
      hints: [
        "Constructor: `super(name, number, \"WR\");` then `this.catches = 0;`",
        "catchBall: `this.catches += 1; this.yards += yards; return this.catches;`",
      ],
      transfer: "Inheritance shares code between similar things: Admin extends User, Boss extends Enemy, PremiumAccount extends Account.",
      card: {
        title: "extends and super",
        summary: "A child class gets everything from its parent. Call `super(...)` first in the constructor.",
        code: `class Receiver extends Player {\n  constructor(name, n) {\n    super(name, n, "WR");\n  }\n}`,
        uses: ["sharing code", "specialized types", "game entities"],
      },
    },
    {
      id: "c10-team",
      title: "Build the team",
      type: "code",
      minutes: 6,
      mission: "Write a `Team` class that holds a roster array, with `add` and `find` methods.",
      notes: `
        Classes can hold arrays of other objects. A team **has** players. (Building objects out of other objects is called **composition**.)

        Arrays have a \`find\` method that returns the first item where your function returns true, or \`undefined\` if none does.
      `,
      example: { code: `const nums = [4, 9, 12];\nconsole.log(nums.find((n) => n > 5)); // 9\nconsole.log(nums.find((n) => n > 50)); // undefined`, caption: "find stops at the first match." },
      task: "Write `class Team`:\n1. `constructor(name)` stores `name` and makes `this.roster = []`.\n2. `add(player)` pushes the player and returns the roster's length.\n3. `find(number)` returns the player with that number, or `null`.",
      starter: `class Team {\n  constructor(name) {\n    \n  }\n\n  add(player) {\n    \n  }\n\n  find(number) {\n    \n  }\n}\n`,
      solution: `class Team {\n  constructor(name) {\n    this.name = name;\n    this.roster = [];\n  }\n\n  add(player) {\n    this.roster.push(player);\n    return this.roster.length;\n  }\n\n  find(number) {\n    return this.roster.find((p) => p.number === number) || null;\n  }\n}`,
      exports: ["Team"],
      tests: [
        { name: "A new team has a name and an empty roster", run: (t, u) => { const team = new u.Team("Hawks"); t.equal(team.name, "Hawks"); t.deepEqual(team.roster, []); } },
        { name: "`add` returns the new roster size", run: (t, u) => { const team = new u.Team("Hawks"); t.equal(team.add({ name: "Sam", number: 12 }), 1); t.equal(team.add({ name: "Kai", number: 22 }), 2); } },
        { name: "`find(22)` returns Kai", run: (t, u) => { const team = new u.Team("Hawks"); team.add({ name: "Sam", number: 12 }); team.add({ name: "Kai", number: 22 }); const p = team.find(22); t.ok(p && p.name === "Kai", "find should return the matching player object."); } },
        { name: "`find(99)` returns null", run: (t, u) => { const team = new u.Team("Hawks"); team.add({ name: "Sam", number: 12 }); t.equal(team.find(99), null); } },
      ],
      hints: [
        "Constructor: `this.name = name;` and `this.roster = [];`",
        "find: `return this.roster.find((p) => p.number === number) || null;`",
      ],
      transfer: "Composition (objects holding objects) models real systems: a cart holds items, a playlist holds songs, a class holds students.",
      card: {
        title: "Classes that hold arrays",
        summary: "A class can manage a list of other objects, with methods to add and find them.",
        code: `class Team {\n  constructor() { this.roster = []; }\n  add(p) { this.roster.push(p); }\n}`,
        uses: ["carts", "playlists", "rosters"],
      },
    },
    {
      id: "c10-sort",
      title: "Sort the depth chart",
      type: "code",
      minutes: 5,
      mission: "Write `depthChart(players)` that sorts players from highest to lowest rating.",
      notes: `
        \`array.sort(compare)\` sorts using your compare function:
        - return a **negative** number if \`a\` should come first
        - a **positive** number if \`b\` should come first

        \`(a, b) => b.rating - a.rating\` puts the higher rating first.

        Careful: \`sort\` changes the original array. To keep the original safe, copy it first with \`.slice()\`.
      `,
      example: { code: `const scores = [10, 30, 20];\nconst high = scores.slice().sort((a, b) => b - a);\n// high is [30, 20, 10], scores is still [10, 30, 20]`, caption: "slice() copies, then sort the copy." },
      task: "Return a **new** array of the players, sorted from highest `rating` to lowest. Don't change the original array.",
      starter: `function depthChart(players) {\n  \n}\n`,
      solution: `function depthChart(players) {\n  return players.slice().sort((a, b) => b.rating - a.rating);\n}`,
      exports: ["depthChart"],
      tests: [
        { name: "Sorted from best to worst", run: (t, u) => { const out = u.depthChart([{ name: "A", rating: 70 }, { name: "B", rating: 92 }, { name: "C", rating: 81 }]); t.deepEqual(out.map((p) => p.name), ["B", "C", "A"]); } },
        { name: "The original array isn't changed", run: (t, u) => { const list = [{ name: "A", rating: 70 }, { name: "B", rating: 92 }]; u.depthChart(list); t.deepEqual(list.map((p) => p.name), ["A", "B"], "Copy with .slice() before sorting."); } },
        { name: "An empty list stays empty", run: (t, u) => t.deepEqual(u.depthChart([]), []) },
      ],
      hints: [
        "`players.slice()` makes a copy.",
        "`return players.slice().sort((a, b) => b.rating - a.rating);`",
      ],
      transfer: "Sorting with a compare function runs leaderboards, \"sort by price\", newest-first feeds, and search rankings.",
      card: {
        title: "Sorting with a compare function",
        summary: "`sort((a, b) => b.x - a.x)` sorts high to low. `slice()` first so the original isn't changed.",
        code: `players.slice().sort((a, b) => b.rating - a.rating);`,
        uses: ["leaderboards", "sort by price", "rankings"],
      },
    },
    {
      id: "c10-getter",
      title: "Computed stats with getters",
      type: "code",
      minutes: 5,
      mission: "Give the `Rusher` class a `yardsPerCarry` getter.",
      notes: `
        A **getter** is a method that you read like a property. Write \`get\` in front of it:

        \`get yardsPerCarry() { ... }\` is read as \`rusher.yardsPerCarry\` (no parentheses).

        Great for values that are **calculated** from other values, so they're always up to date.
      `,
      task: "Finish `Rusher`:\n- `carry(yards)` adds 1 to `carries` and adds `yards` to `yards`.\n- `get yardsPerCarry()` returns `yards / carries`, or 0 if there are no carries yet.",
      starter: `class Rusher {\n  constructor(name) {\n    this.name = name;\n    this.carries = 0;\n    this.yards = 0;\n  }\n\n  carry(yards) {\n    \n  }\n\n  get yardsPerCarry() {\n    \n  }\n}\n`,
      solution: `class Rusher {\n  constructor(name) {\n    this.name = name;\n    this.carries = 0;\n    this.yards = 0;\n  }\n\n  carry(yards) {\n    this.carries += 1;\n    this.yards += yards;\n  }\n\n  get yardsPerCarry() {\n    if (this.carries === 0) return 0;\n    return this.yards / this.carries;\n  }\n}`,
      exports: ["Rusher"],
      tests: [
        { name: "No carries yet: 0 yards per carry", run: (t, u) => t.equal(new u.Rusher("Kai").yardsPerCarry, 0) },
        { name: "Carries of 4, 6, and 2 average 4.0", run: (t, u) => { const r = new u.Rusher("Kai"); r.carry(4); r.carry(6); r.carry(2); t.near(r.yardsPerCarry, 4); } },
        { name: "It updates after every carry", run: (t, u) => { const r = new u.Rusher("Kai"); r.carry(10); t.near(r.yardsPerCarry, 10); r.carry(0); t.near(r.yardsPerCarry, 5); } },
      ],
      hints: [
        "carry: `this.carries += 1;` and `this.yards += yards;`",
        "getter: `if (this.carries === 0) return 0;` then `return this.yards / this.carries;`",
      ],
      transfer: "Getters give always-correct derived values: a cart's total, a user's full name, an average rating.",
      football: "4.0 yards per carry is a common benchmark for a solid NFL running back.",
      card: {
        title: "Getters",
        summary: "`get name() { ... }` is read like a property. Perfect for calculated values.",
        code: `get yardsPerCarry() {\n  return this.carries ? this.yards / this.carries : 0;\n}`,
        uses: ["totals", "averages", "full names"],
      },
    },
    {
      id: "c10-debug-this",
      title: "Fix the fumble: the missing this",
      type: "debug",
      minutes: 3,
      mission: "Fix the `Kicker` class so new kickers remember their name.",
      notes: `
        Inside a constructor, \`name = name\` just copies the parameter onto itself. Nothing is saved on the object. To store it on the object, it has to be \`this.name\`.
      `,
      task: "Run it: the name comes out `undefined`. Fix the constructor.",
      starter: `class Kicker {\n  constructor(name) {\n    name = name;\n    this.made = 0;\n  }\n}\n\nconst k = new Kicker("Lee");\nconsole.log(k.name);\n`,
      solution: `class Kicker {\n  constructor(name) {\n    this.name = name;\n    this.made = 0;\n  }\n}\n\nconst k = new Kicker("Lee");\nconsole.log(k.name);`,
      exports: ["Kicker"],
      tests: [
        { name: "A new Kicker remembers the name", run: (t, u) => t.equal(new u.Kicker("Lee").name, "Lee") },
        { name: "The console shows `Lee`", run: (t) => t.logged("Lee") },
      ],
      hints: [
        "Which line is supposed to store the name on the object?",
        "Change `name = name;` to `this.name = name;`",
      ],
      transfer: "Forgetting `this` is one of the most common class bugs in JavaScript. Now you know what `undefined` is telling you.",
    },
    {
      id: "c10-cross-bank",
      title: "Cross-Training: a bank account",
      type: "code",
      cross: true,
      minutes: 5,
      mission: "Write a `BankAccount` class that can't go below zero.",
      notes: `
        Same skills, new app: a class with state (\`balance\`) and methods that protect it. Refusing a withdrawal that's too big is a **guard**.
      `,
      task: "Write `class BankAccount`:\n- `constructor(owner)`: store `owner`, start `balance` at 0\n- `deposit(amount)`: add to the balance and return the new balance\n- `withdraw(amount)`: if `amount` is more than the balance, return `false` and change nothing. Otherwise subtract it and return `true`.",
      starter: `class BankAccount {\n  constructor(owner) {\n    \n  }\n\n  deposit(amount) {\n    \n  }\n\n  withdraw(amount) {\n    \n  }\n}\n`,
      solution: `class BankAccount {\n  constructor(owner) {\n    this.owner = owner;\n    this.balance = 0;\n  }\n\n  deposit(amount) {\n    this.balance += amount;\n    return this.balance;\n  }\n\n  withdraw(amount) {\n    if (amount > this.balance) return false;\n    this.balance -= amount;\n    return true;\n  }\n}`,
      exports: ["BankAccount"],
      tests: [
        { name: "A new account starts at 0", run: (t, u) => { const a = new u.BankAccount("Jordan"); t.equal(a.owner, "Jordan"); t.equal(a.balance, 0); } },
        { name: "Deposits add up", run: (t, u) => { const a = new u.BankAccount("J"); a.deposit(50); t.equal(a.deposit(25), 75); } },
        { name: "A normal withdrawal works", run: (t, u) => { const a = new u.BankAccount("J"); a.deposit(50); t.equal(a.withdraw(20), true); t.equal(a.balance, 30); } },
        { name: "Too big? Refused, and the balance is safe", run: (t, u) => { const a = new u.BankAccount("J"); a.deposit(10); t.equal(a.withdraw(25), false); t.equal(a.balance, 10); } },
      ],
      hints: [
        "Constructor: `this.owner = owner; this.balance = 0;`",
        "withdraw: `if (amount > this.balance) return false;` then subtract and `return true;`",
      ],
      transfer: "Guards that protect data (no negative balances, no buying out-of-stock items) are essential in real apps.",
    },
  ],
});
