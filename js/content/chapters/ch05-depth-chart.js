/* =========================================================
   Chapter 5: Depth Chart
   Arrays and loops: lists of things, and repeating steps.
   ========================================================= */
Curriculum.addChapter({
  id: "c5",
  number: 5,
  title: "Depth Chart",
  plain: "Arrays and loops: lists of things, and repeating steps",
  skills: ["arrays", "index", "push and pop", "for loops", "for...of", "map and filter", "2D arrays", "while loops", "modulo"],
  intro: `
    A team's depth chart is a **list**: who starts, who's next. Code keeps lists in **arrays**, and uses **loops** to go through them one item at a time.

    You'll total drive stats, find players, and build the board for LED Football '77 as a grid of rows. Finish the chapter to unlock **QB Challenge**.
  `,
  lessons: [
    {
      id: "c5-array",
      title: "The receivers",
      type: "code",
      minutes: 3,
      mission: "Make an array of 3 receivers. Print the first one and how many there are.",
      notes: `
        An [[array]] is an ordered list in square brackets: \`["Sam", "Jo", "Ari"]\`.

        - Each item has an [[index]] (its position). **Counting starts at 0**, so the first item is \`list[0]\`.
        - \`list.length\` is how many items there are.
      `,
      example: { code: `const downs = ["1st", "2nd", "3rd", "4th"];\nconsole.log(downs[0]);     // 1st\nconsole.log(downs[2]);     // 3rd\nconsole.log(downs.length); // 4`, caption: "Index 0 is the first item." },
      task: "1. Create `const receivers` with 3 names (strings).\n2. Print the first receiver.\n3. Print `receivers.length`.",
      starter: `const receivers = [];\n\n`,
      solution: `const receivers = ["Sam", "Jo", "Ari"];\n\nconsole.log(receivers[0]);\nconsole.log(receivers.length);`,
      exports: ["receivers"],
      tests: [
        { name: "`receivers` has 3 names", run: (t, u) => { t.type(u.receivers, "array"); t.equal(u.receivers.length, 3); t.ok(u.receivers.every((r) => typeof r === "string"), "Each receiver should be a string (in quotes)."); } },
        { name: "You print the first receiver", run: (t, u) => t.logged(u.receivers[0], "Print receivers[0]. The first item is at index 0.") },
        { name: "You print the length, 3", run: (t) => t.logged("3") },
      ],
      hints: [
        "`const receivers = [\"Sam\", \"Jo\", \"Ari\"];` (use any names).",
        "`console.log(receivers[0]);` then `console.log(receivers.length);`",
      ],
      transfer: "Arrays hold almost every list you see on a screen: messages, search results, songs, high scores.",
      card: {
        title: "Arrays",
        summary: "Ordered lists in `[ ]`. Index starts at 0. `.length` is the count.",
        code: `const list = ["a", "b", "c"];\nlist[0];     // "a"\nlist.length; // 3`,
        uses: ["any list", "search results", "inventories"],
      },
    },
    {
      id: "c5-push",
      title: "Make roster moves",
      type: "code",
      minutes: 3,
      mission: "Add two players to the roster with `push`, then cut the last one with `pop`.",
      notes: `
        Arrays can grow and shrink:

        - \`list.push(item)\` adds an item to the **end**.
        - \`list.pop()\` removes the **last** item and gives it back to you.
      `,
      given: `const roster = ["Sam", "Jo", "Ari"];`,
      task: "1. Push `\"Kai\"` and then `\"Lee\"` onto `roster`.\n2. Pop the last player off and store it in `const cut`.\n3. Print `roster.length`.",
      starter: `// roster already exists: ["Sam", "Jo", "Ari"]\n\n`,
      solution: `roster.push("Kai");\nroster.push("Lee");\nconst cut = roster.pop();\nconsole.log(roster.length);`,
      exports: ["roster", "cut"],
      tests: [
        { name: "The roster ends as Sam, Jo, Ari, Kai", run: (t, u) => t.deepEqual(u.roster, ["Sam", "Jo", "Ari", "Kai"]) },
        { name: "`cut` is `\"Lee\"`", run: (t, u) => t.equal(u.cut, "Lee", "pop() removes the last item. Store it: const cut = roster.pop();") },
        { name: "The console shows `4`", run: (t) => t.logged("4") },
      ],
      hints: [
        "`roster.push(\"Kai\");` and `roster.push(\"Lee\");`",
        "`const cut = roster.pop();` then `console.log(roster.length);`",
      ],
      transfer: "push and pop power to-do lists, undo history, and chat logs.",
      card: {
        title: "push and pop",
        summary: "`push(x)` adds to the end. `pop()` removes the last item and returns it.",
        code: `roster.push("Kai");\nconst cut = roster.pop();`,
        uses: ["adding items", "undo stacks", "queues"],
      },
    },
    {
      id: "c5-for",
      title: "Total yards on the drive",
      type: "code",
      minutes: 5,
      mission: "Write `totalYards(plays)` with a `for` loop that adds up every play.",
      notes: `
        A [[for loop]] repeats code with a counter:

        \`for (let i = 0; i < plays.length; i++) { ... }\`

        1. **Start**: \`let i = 0\` (the first index)
        2. **Keep going while**: \`i < plays.length\`
        3. **After each loop**: \`i++\` (add 1 to i)

        Inside, \`plays[i]\` is the current play. To total a list, start a variable at 0 and add each item to it.
      `,
      example: { code: `const scores = [7, 3, 7];\nlet sum = 0;\nfor (let i = 0; i < scores.length; i++) {\n  sum += scores[i];\n}\nconsole.log(sum); // 17`, caption: "The loop runs 3 times: i is 0, then 1, then 2." },
      task: "Write `totalYards(plays)` that returns the sum of all the numbers in `plays`. An empty list gives 0.",
      starter: `function totalYards(plays) {\n  let total = 0;\n  // loop here\n  return total;\n}\n\nconsole.log(totalYards([4, 12, -2, 7]));\n`,
      solution: `function totalYards(plays) {\n  let total = 0;\n  for (let i = 0; i < plays.length; i++) {\n    total += plays[i];\n  }\n  return total;\n}\n\nconsole.log(totalYards([4, 12, -2, 7]));`,
      exports: ["totalYards"],
      tests: [
        { name: "`totalYards([4, 12, -2, 7])` is 21", run: (t, u) => t.equal(u.totalYards([4, 12, -2, 7]), 21) },
        { name: "An empty drive is 0 yards", run: (t, u) => t.equal(u.totalYards([]), 0) },
        { name: "One play: `totalYards([10])` is 10", run: (t, u) => t.equal(u.totalYards([10]), 10) },
        { name: "You used a loop", style: true, run: (t, u, ctx) => t.ok(/for\s*\(/.test(ctx.code), "Use a for loop to visit every play.") },
      ],
      hints: [
        "Loop line: `for (let i = 0; i < plays.length; i++) {`",
        "Inside the loop: `total += plays[i];`",
      ],
      transfer: "Looping and adding up is how apps total carts, count steps, and add up budgets.",
      card: {
        title: "for loops",
        summary: "`for (let i = 0; i < list.length; i++)` visits each index. Use `list[i]` inside.",
        code: `let total = 0;\nfor (let i = 0; i < plays.length; i++) {\n  total += plays[i];\n}`,
        uses: ["totals", "processing lists", "repeating actions"],
      },
    },
    {
      id: "c5-forof",
      title: "The longest play",
      type: "code",
      minutes: 5,
      mission: "Write `longestPlay(plays)` with a `for...of` loop. Handle an empty list.",
      notes: `
        [[for...of]] is a simpler loop when you just want each item (not its index):

        \`for (const play of plays) { ... }\`

        To find the biggest item, keep a "best so far" and replace it when you see something bigger.

        **Edge case:** what if every play lost yards, like \`[-3, -1]\`? If "best" starts at 0, you'd wrongly answer 0. Start with the **first play** instead. And if the list is empty, there is no first play, so return 0.
      `,
      example: { code: `let best = scores[0];\nfor (const s of scores) {\n  if (s > best) best = s;\n}`, caption: "Start with the first item, then look for bigger ones." },
      task: "Write `longestPlay(plays)`:\n- If `plays` is empty, return 0.\n- Otherwise return the biggest number in the list.",
      starter: `function longestPlay(plays) {\n  \n}\n`,
      solution: `function longestPlay(plays) {\n  if (plays.length === 0) return 0;\n  let best = plays[0];\n  for (const play of plays) {\n    if (play > best) best = play;\n  }\n  return best;\n}`,
      exports: ["longestPlay"],
      tests: [
        { name: "`longestPlay([4, 12, -2, 7])` is 12", run: (t, u) => t.equal(u.longestPlay([4, 12, -2, 7]), 12) },
        { name: "All losses: `longestPlay([-3, -1])` is -1", run: (t, u) => t.equal(u.longestPlay([-3, -1]), -1, "Start best at plays[0], not at 0.") },
        { name: "Empty list gives 0", run: (t, u) => t.equal(u.longestPlay([]), 0) },
        { name: "You used `for...of`", style: true, run: (t, u, ctx) => t.ok(/for\s*\(\s*(const|let)\s+\w+\s+of\s/.test(ctx.code), "Write the loop as: for (const play of plays)") },
      ],
      hints: [
        "First line: `if (plays.length === 0) return 0;`",
        "`let best = plays[0];` then loop with `for (const play of plays)` and update best when `play > best`.",
      ],
      transfer: "Finding the max or min is everywhere: the high score, the cheapest flight, the hottest day of the week.",
      card: {
        title: "for...of and finding the max",
        summary: "`for (const item of list)` visits each item. Track \"best so far\". Think about edge cases like empty lists.",
        code: `let best = list[0];\nfor (const x of list) if (x > best) best = x;`,
        uses: ["high scores", "cheapest price", "records"],
      },
    },
    {
      id: "c5-find",
      title: "Find a player by number",
      type: "code",
      minutes: 4,
      mission: "Write `findPlayer(roster, number)` that searches an array of player objects.",
      notes: `
        Arrays can hold objects. Loop through them and check a property:

        - Found it? \`return\` it right away (the loop stops).
        - Checked everyone and didn't find it? Return [[null]] after the loop, meaning "nothing".
      `,
      given: `const roster = [\n  { name: "Sam", number: 12, position: "QB" },\n  { name: "Kai", number: 22, position: "RB" },\n  { name: "Jo", number: 88, position: "WR" },\n];`,
      task: "Write `findPlayer(roster, number)` that returns the player object whose `number` matches, or `null` if nobody has that number.",
      starter: `function findPlayer(roster, number) {\n  \n}\n\nconsole.log(findPlayer(roster, 22));\n`,
      solution: `function findPlayer(roster, number) {\n  for (const player of roster) {\n    if (player.number === number) return player;\n  }\n  return null;\n}\n\nconsole.log(findPlayer(roster, 22));`,
      exports: ["findPlayer", "roster"],
      tests: [
        { name: "Number 12 is Sam", run: (t, u) => { const p = u.findPlayer(u.roster, 12); t.ok(p && p.name === "Sam", "findPlayer(roster, 12) should return Sam's object."); } },
        { name: "Number 88 is Jo", run: (t, u) => { const p = u.findPlayer(u.roster, 88); t.ok(p && p.name === "Jo", "findPlayer(roster, 88) should return Jo's object."); } },
        { name: "Nobody wears 99, so `null`", run: (t, u) => t.equal(u.findPlayer(u.roster, 99), null, "After the loop, return null.") },
      ],
      hints: [
        "Loop: `for (const player of roster) {` and check `if (player.number === number)`.",
        "Inside the if: `return player;`. After the loop: `return null;`",
      ],
      transfer: "Searching a list of objects is how apps find a user by ID, a product by code, or a contact by name.",
      card: {
        title: "Searching an array",
        summary: "Loop, check a property, return the match. Return `null` after the loop if nothing matched.",
        code: `for (const p of roster) {\n  if (p.number === n) return p;\n}\nreturn null;`,
        uses: ["finding users", "looking up items", "search features"],
      },
    },
    {
      id: "c5-filter-map",
      title: "Explosive plays",
      type: "code",
      minutes: 5,
      mission: "Use `filter` and `map` to pick out big plays and label them.",
      notes: `
        Arrays have built-in methods that loop for you. You give them a small function (often an arrow function).

        - [[filter]] keeps only the items where your function returns \`true\`.
        - [[map]] makes a new array by changing every item.

        Neither one changes the original array.
      `,
      example: { code: `const plays = [3, 25, 8, 40];\nconst short = plays.filter((y) => y < 10);   // [3, 8]\nconst doubled = plays.map((y) => y * 2);     // [6, 50, 16, 80]`, caption: "filter picks. map transforms." },
      task: "1. Write `explosivePlays(plays)` that returns only the plays of **20 yards or more**, using `filter`.\n2. Write `playLabels(plays)` that turns each number into text like `\"12 yds\"`, using `map`.",
      starter: `function explosivePlays(plays) {\n  \n}\n\nfunction playLabels(plays) {\n  \n}\n`,
      solution: "function explosivePlays(plays) {\n  return plays.filter((y) => y >= 20);\n}\n\nfunction playLabels(plays) {\n  return plays.map((y) => `${y} yds`);\n}",
      exports: ["explosivePlays", "playLabels"],
      tests: [
        { name: "`explosivePlays([5, 22, 8, 40, 20])` is `[22, 40, 20]`", run: (t, u) => t.deepEqual(u.explosivePlays([5, 22, 8, 40, 20]), [22, 40, 20]) },
        { name: "No big plays gives `[]`", run: (t, u) => t.deepEqual(u.explosivePlays([1, 2]), []) },
        { name: "`playLabels([12, -3])` is `[\"12 yds\", \"-3 yds\"]`", run: (t, u) => t.deepEqual(u.playLabels([12, -3]), ["12 yds", "-3 yds"]) },
        { name: "You used filter and map", style: true, run: (t, u, ctx) => t.ok(/\.filter\s*\(/.test(ctx.code) && /\.map\s*\(/.test(ctx.code), "Use plays.filter(...) and plays.map(...).") },
      ],
      hints: [
        "`return plays.filter((y) => y >= 20);`",
        "`return plays.map((y) => `${y} yds`);`",
      ],
      transfer: "filter and map are used constantly: show only unread emails, turn data into a list of HTML items, convert prices.",
      card: {
        title: "map and filter",
        summary: "`filter(fn)` keeps items where fn is true. `map(fn)` changes every item. Both return a new array.",
        code: `plays.filter((y) => y >= 20);\nplays.map((y) => y + " yds");`,
        uses: ["search filters", "formatting lists", "data cleanup"],
      },
    },
    {
      id: "c5-2d",
      title: "The LED board: a grid",
      type: "code",
      minutes: 6,
      toy: "grid",
      mission: "Write `makeBoard()` that builds the 3-row, 9-column LED Football board as a 2D array.",
      notes: `
        A **2D array** is an array of arrays: a grid. Each inner array is a **row**.

        - \`board[row][col]\` reads one spot.
        - Build it with a loop inside a loop (a **nested loop**): for each row, make an array of columns.

        In LED Football '77, \`"P"\` is you (the bright dot) and \`"D"\` is a defender.
      `,
      example: { code: `const grid = [];\nfor (let r = 0; r < 2; r++) {\n  const row = [];\n  for (let c = 0; c < 3; c++) {\n    row.push(".");\n  }\n  grid.push(row);\n}\n// grid is [[".", ".", "."], [".", ".", "."]]`, caption: "The outer loop makes rows. The inner loop fills each row." },
      task: "Write `makeBoard()`:\n1. Build 3 rows of 9 empty strings `\"\"`.\n2. Put `\"P\"` at row 1, column 0.\n3. Put `\"D\"` at row 0, column 4 and at row 2, column 6.\n4. Return the board. Then press Run and look at the **Preview** tab.",
      starter: `function makeBoard() {\n  const board = [];\n  // build 3 rows of 9 \"\" here\n\n  // place P and D here\n\n  return board;\n}\n`,
      solution: `function makeBoard() {\n  const board = [];\n  for (let r = 0; r < 3; r++) {\n    const row = [];\n    for (let c = 0; c < 9; c++) {\n      row.push("");\n    }\n    board.push(row);\n  }\n  board[1][0] = "P";\n  board[0][4] = "D";\n  board[2][6] = "D";\n  return board;\n}`,
      exports: ["makeBoard"],
      tests: [
        { name: "The board has 3 rows of 9", run: (t, u) => { const b = u.makeBoard(); t.type(b, "array"); t.equal(b.length, 3, "There should be 3 rows."); t.ok(b.every((row) => Array.isArray(row) && row.length === 9), "Each row should be an array with 9 spots."); } },
        { name: "You (`\"P\"`) are at row 1, column 0", run: (t, u) => t.equal(u.makeBoard()[1][0], "P") },
        { name: "Defenders at [0][4] and [2][6]", run: (t, u) => { const b = u.makeBoard(); t.equal(b[0][4], "D"); t.equal(b[2][6], "D"); } },
        { name: "Every other spot is empty", run: (t, u) => { const b = u.makeBoard(); const filled = b.flat().filter((x) => x !== "").length; t.equal(filled, 3, "Only 3 spots should have a letter."); } },
      ],
      hints: [
        "Copy the example's nested loop, but use `r < 3`, `c < 9`, and push `\"\"`.",
        "After the loops: `board[1][0] = \"P\";` and the two defenders.",
      ],
      transfer: "Grids are everywhere: spreadsheets, chess and tic-tac-toe boards, tile maps in games, pixels in an image.",
      football: "Mattel's 1977 Electronic Football used red LED dots on a grid. It's one of the first handheld electronic games ever, and it sold millions.",
      card: {
        title: "2D arrays (grids)",
        summary: "An array of rows. `board[row][col]`. Build with a nested loop.",
        code: `const board = [];\nfor (let r = 0; r < 3; r++) {\n  board.push(new Array(9).fill(""));\n}\nboard[1][0] = "P";`,
        uses: ["game boards", "spreadsheets", "maps"],
      },
    },
    {
      id: "c5-while",
      title: "Plays until the end zone",
      type: "code",
      minutes: 5,
      mission: "Write `playsToScore(yardsPerPlay, startYard)` with a `while` loop.",
      notes: `
        A [[while loop]] repeats **as long as** a condition is true. Use it when you don't know ahead of time how many times to loop.

        Make sure something inside the loop moves you toward the end, or the loop never stops (an [[infinite loop]]). CodeHawks will catch it if that happens.
      `,
      example: { code: `let fuel = 10;\nwhile (fuel > 0) {\n  fuel -= 3;\n}\n// stops when fuel is -2`, caption: "Each loop changes fuel, so the condition eventually becomes false." },
      task: "A team starts at `startYard` and gains `yardsPerPlay` every play. Return how many plays it takes to reach **100** (the goal line).",
      starter: `function playsToScore(yardsPerPlay, startYard) {\n  let yard = startYard;\n  let plays = 0;\n  // while loop here\n  return plays;\n}\n`,
      solution: `function playsToScore(yardsPerPlay, startYard) {\n  let yard = startYard;\n  let plays = 0;\n  while (yard < 100) {\n    yard += yardsPerPlay;\n    plays++;\n  }\n  return plays;\n}`,
      exports: ["playsToScore"],
      tests: [
        { name: "10 yards a play from the 30: 7 plays", run: (t, u) => t.equal(u.playsToScore(10, 30), 7) },
        { name: "25 yards a play from the 75: 1 play", run: (t, u) => t.equal(u.playsToScore(25, 75), 1) },
        { name: "3 yards a play from the 99: 1 play", run: (t, u) => t.equal(u.playsToScore(3, 99), 1) },
        { name: "20 yards a play from the 0: 5 plays", run: (t, u) => t.equal(u.playsToScore(20, 0), 5) },
      ],
      hints: [
        "The loop: `while (yard < 100) {`",
        "Inside: `yard += yardsPerPlay;` and `plays++;`",
      ],
      transfer: "while loops wait for something: keep asking until the answer is valid, keep a game running until the player quits.",
      card: {
        title: "while loops",
        summary: "Repeat while a condition is true. Always change something inside so it can stop.",
        code: `while (yard < 100) {\n  yard += gain;\n  plays++;\n}`,
        uses: ["game loops", "retrying", "unknown counts"],
      },
    },
    {
      id: "c5-modulo",
      title: "Cycle through the receivers",
      type: "code",
      minutes: 4,
      mission: "Write `nextTarget(index, count)` that wraps back to 0 after the last receiver.",
      notes: `
        The [[modulo]] operator \`%\` gives the **remainder** after dividing: \`7 % 3\` is 1.

        It's perfect for wrapping around. With 3 receivers (index 0, 1, 2), going "next" from 2 should loop back to 0. And \`(2 + 1) % 3\` is 0!
      `,
      example: { code: `console.log(4 % 3); // 1\nconsole.log(3 % 3); // 0\nconsole.log(5 % 2); // 1`, caption: "% is the remainder." },
      task: "Write `nextTarget(index, count)` that returns `(index + 1) % count`.",
      starter: `function nextTarget(index, count) {\n  \n}\n`,
      solution: `function nextTarget(index, count) {\n  return (index + 1) % count;\n}`,
      exports: ["nextTarget"],
      tests: [
        { name: "From 0 of 3 go to 1", run: (t, u) => t.equal(u.nextTarget(0, 3), 1) },
        { name: "From 1 of 3 go to 2", run: (t, u) => t.equal(u.nextTarget(1, 3), 2) },
        { name: "From 2 of 3 wrap to 0", run: (t, u) => t.equal(u.nextTarget(2, 3), 0) },
        { name: "From 4 of 5 wrap to 0", run: (t, u) => t.equal(u.nextTarget(4, 5), 0) },
      ],
      hints: [
        "Add 1 first, then take the remainder: parentheses matter.",
        "`return (index + 1) % count;`",
      ],
      transfer: "Modulo makes photo carousels loop, playlists repeat, and turns rotate between players in a game. It also checks even/odd: `n % 2 === 0`.",
      card: {
        title: "Modulo (%) for wrap-around",
        summary: "`a % b` is the remainder. `(i + 1) % count` loops back to 0 after the last index.",
        code: `const next = (i + 1) % items.length;`,
        uses: ["carousels", "turn order", "even / odd checks"],
      },
    },
    {
      id: "c5-debug-offbyone",
      title: "Fix the fumble: off by one",
      type: "debug",
      minutes: 4,
      mission: "Fix the loop so `totalYards([1, 2, 3])` gives 6 instead of NaN.",
      notes: `
        An **off-by-one error** is when a loop runs one time too many or too few. It's one of the most famous bugs in programming.

        Indexes go from 0 to \`length - 1\`. So \`plays[plays.length]\` doesn't exist: it's \`undefined\`, and adding \`undefined\` to a number gives [[NaN]] ("not a number").
      `,
      task: "Run it, see the NaN, and fix the loop condition.",
      starter: `function totalYards(plays) {\n  let total = 0;\n  for (let i = 0; i <= plays.length; i++) {\n    total += plays[i];\n  }\n  return total;\n}\n\nconsole.log(totalYards([1, 2, 3]));\n`,
      solution: `function totalYards(plays) {\n  let total = 0;\n  for (let i = 0; i < plays.length; i++) {\n    total += plays[i];\n  }\n  return total;\n}\n\nconsole.log(totalYards([1, 2, 3]));`,
      exports: ["totalYards"],
      tests: [
        { name: "`totalYards([1, 2, 3])` is 6", run: (t, u) => t.equal(u.totalYards([1, 2, 3]), 6) },
        { name: "`totalYards([5])` is 5", run: (t, u) => t.equal(u.totalYards([5]), 5) },
      ],
      hints: [
        "Look at the loop condition: `i <= plays.length`. What's the last index of a 3-item array?",
        "Change `<=` to `<`.",
      ],
      transfer: "Off-by-one errors show up with dates, pages, and ranges in every language. Asking \"does this include the last one?\" is a pro habit.",
      card: {
        title: "Off-by-one errors",
        summary: "Indexes go from 0 to length - 1. Loop with `i < list.length`, not `<=`.",
        code: `for (let i = 0; i < list.length; i++) { }`,
        uses: ["avoiding loop bugs", "pages and ranges"],
      },
    },
    {
      id: "c5-cross-average",
      title: "Cross-Training: grade average",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `average(scores)` for a grade book app.",
      notes: `
        Same skills, new app: loop to get the total, then divide by how many there are. And handle the empty list, because dividing by 0 gives [[NaN]].
      `,
      task: "Return the average of `scores` (total divided by length). If the list is empty, return 0.",
      starter: `function average(scores) {\n  \n}\n`,
      solution: `function average(scores) {\n  if (scores.length === 0) return 0;\n  let total = 0;\n  for (const s of scores) total += s;\n  return total / scores.length;\n}`,
      exports: ["average"],
      tests: [
        { name: "`average([90, 80, 70])` is 80", run: (t, u) => t.equal(u.average([90, 80, 70]), 80) },
        { name: "`average([1, 2])` is 1.5", run: (t, u) => t.near(u.average([1, 2]), 1.5) },
        { name: "An empty list gives 0", run: (t, u) => t.equal(u.average([]), 0) },
      ],
      hints: [
        "Check for empty first: `if (scores.length === 0) return 0;`",
        "Total with a loop, then `return total / scores.length;`",
      ],
      transfer: "Averages run inside every ratings system, fitness tracker, and grade book.",
    },
  ],
});
