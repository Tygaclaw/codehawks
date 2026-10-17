/* =========================================================
   Chapter 1: Kickoff
   Printing, values, variables, math, and template literals.
   ========================================================= */
Curriculum.addChapter({
  id: "c1",
  number: 1,
  title: "Kickoff",
  plain: "Your first code: printing, values, and variables",
  skills: ["console.log", "numbers", "strings", "variables", "math", "template literals", "reading errors"],
  intro: `
    Every program starts with the basics: **values** (like 6 or "Hawks"), **variables** (names that hold values), and **printing** so you can see what's happening.

    By the end of this chapter you'll build the text for a real scoreboard. Finish it to unlock **Field Goal Frenzy** in the Arcade.
  `,
  lessons: [
    {
      id: "c1-hike",
      title: "Hike!",
      type: "code",
      minutes: 2,
      xp: 10,
      mission: "Print the word `Hike!` to the console.",
      notes: `
        A quarterback starts every play by calling for the ball. Your first program starts by **printing** a message.

        - [[console.log]] prints a value to the [[console]] (the Console tab under the editor).
        - Text goes inside quotes. Text in code is called a [[string]].
        - The line ends with a semicolon \`;\`. It's like a period at the end of a sentence.
      `,
      example: { code: `console.log("Ready, set...");`, caption: "This prints: Ready, set..." },
      task: "Write one line that prints exactly `Hike!` (capital H, with the exclamation point). Then press **Run code**.",
      starter: `// Your first line of JavaScript goes below.\n`,
      solution: `console.log("Hike!");`,
      exports: [],
      tests: [
        { name: "The console shows `Hike!`", run: (t) => t.logged("Hike!") },
      ],
      hints: [
        "Start with `console.log(` then put your text in quotes, then close with `);`",
        "The whole line is: `console.log(\"Hike!\");`",
      ],
      transfer: "Every JavaScript developer uses `console.log` all day to check what their code is doing, in websites, phone apps, servers, and games.",
      football: "\"Hike\" is what the quarterback yells to call for the snap. Many QBs use a whole cadence, like \"Blue 42, set, hut!\"",
      card: {
        title: "console.log: print a value",
        summary: "Prints a value so you can see it. The fastest way to check what your code is doing.",
        code: `console.log("Hello!");\nconsole.log(6 + 1); // prints 7`,
        uses: ["checking values while you code", "finding bugs", "showing results"],
      },
    },
    {
      id: "c1-numbers",
      title: "Touchdown math",
      type: "code",
      minutes: 2,
      xp: 10,
      mission: "Let JavaScript add a touchdown (6) and an extra point (1).",
      notes: `
        A [[number]] in code has **no quotes**: \`6\`, \`3\`, \`-5\`, \`2.5\`.

        JavaScript does math with **operators**:
        - \`+\` add, \`-\` subtract
        - \`*\` multiply, \`/\` divide

        You can print the result of math directly. JavaScript does the math first, then prints the answer.
      `,
      example: { code: `console.log(3 + 3); // a field goal plus another field goal`, caption: "This prints 6. JavaScript did the adding." },
      task: "Print the result of **6 + 1**. Type the math, not the answer (don't just type 7).",
      starter: `// A touchdown is 6. An extra point is 1.\n`,
      solution: `console.log(6 + 1);`,
      exports: [],
      tests: [
        { name: "The console shows `7`", run: (t) => t.logged("7") },
        { name: "Your code uses `+` to do the math", run: (t, u, ctx) => t.ok(/6\s*\+\s*1|1\s*\+\s*6/.test(ctx.code), "Let JavaScript do the math: write `6 + 1` inside console.log(...).") },
      ],
      hints: [
        "Put the math inside the parentheses: `console.log(6 + 1);`",
        "No quotes around the numbers. Quotes would make them text.",
      ],
      transfer: "This is how apps total a shopping cart, add up a budget, or count points in any game.",
      football: "After a touchdown (6 points), the team kicks an extra point (1 point) from the 15-yard line. That's a 33-yard kick.",
      card: {
        title: "Numbers and math",
        summary: "Numbers have no quotes. Use `+ - * /` for math. JavaScript works out the answer for you.",
        code: `console.log(6 + 1);  // 7\nconsole.log(3 * 2);  // 6\nconsole.log(10 / 4); // 2.5`,
        uses: ["totals and prices", "scores", "measurements"],
      },
    },
    {
      id: "c1-predict-plus",
      title: "Text or number?",
      type: "predict",
      minutes: 1,
      xp: 10,
      mission: "Predict what this code prints.",
      question: "What does this line print?",
      code: `console.log("6" + 1);`,
      options: [
        { text: "`7`", why: "That's what `6 + 1` would print. But here the 6 has quotes, so it's text." },
        { text: "`61`", why: "Yes! `\"6\"` is a string (text). `+` with a string **joins** text together, so you get \"6\" then \"1\": `61`." },
        { text: "An error", why: "No error here. JavaScript is happy to join text and numbers. That's why this surprises people." },
        { text: "`6 1`", why: "Close, but `+` doesn't add a space when it joins text." },
      ],
      answer: 1,
      explain: "When one side of `+` is a string, JavaScript **joins** them as text. This is one of the most common beginner bugs: numbers stored as text.",
      transfer: "Data from forms and files often arrives as text, even when it looks like a number. Knowing this saves hours of confusion.",
      card: {
        title: "Strings vs numbers",
        summary: "`\"6\"` is text. `6` is a number. `+` adds numbers but **joins** strings.",
        code: `console.log(6 + 1);   // 7\nconsole.log("6" + 1); // "61"`,
        uses: ["reading form inputs", "joining text", "spotting bugs"],
      },
    },
    {
      id: "c1-variables",
      title: "Name your team",
      type: "code",
      minutes: 3,
      mission: "Store your team's name in a variable called `teamName`, then print it.",
      notes: `
        A [[variable]] is a **name that holds a value**, like a labeled box.

        - \`let\` creates a variable.
        - Then the name, then \`=\`, then the value.
        - Later, you just use the name. JavaScript swaps in the value.

        Names can't have spaces. Most JavaScript names use **camelCase**: the first word lowercase, then each new word starts with a capital: \`teamName\`, \`yardsToGo\`.
      `,
      example: { code: `let quarterback = "Sam";\nconsole.log(quarterback); // prints Sam`, caption: "The variable quarterback holds the text \"Sam\"." },
      task: "1. Create a variable named `teamName` with your team's name as a string (any name you like).\n2. Print `teamName` with console.log.",
      starter: `// Create teamName here\n\n// Print it here\n`,
      solution: `let teamName = "Hawks";\nconsole.log(teamName);`,
      exports: ["teamName"],
      tests: [
        { name: "`teamName` exists", run: (t, u) => t.defined(u.teamName, "teamName") },
        { name: "`teamName` is text (a string) that isn't empty", run: (t, u) => { t.type(u.teamName, "string"); t.ok(u.teamName.trim().length > 0, "teamName is an empty string. Put a name between the quotes."); } },
        { name: "The console shows your team name", run: (t, u) => t.logged(u.teamName, "Use console.log(teamName); after you create it.") },
      ],
      hints: [
        "First line: `let teamName = \"YourTeam\";` (put your own name inside the quotes).",
        "Second line: `console.log(teamName);` Notice: no quotes around teamName, because it's a variable name, not text.",
      ],
      transfer: "Variables are everywhere: a user's name in an app, the price of an item, the level in a game. Every program stores things in variables.",
      card: {
        title: "Variables with let",
        summary: "A variable is a name that holds a value. Create it once with `let`, then use the name anywhere.",
        code: `let teamName = "Hawks";\nconsole.log(teamName); // Hawks`,
        uses: ["remembering user input", "storing settings", "keeping score"],
      },
    },
    {
      id: "c1-let-const",
      title: "Points that change",
      type: "code",
      minutes: 3,
      mission: "Use `const` for a value that never changes and `let` for one that does.",
      notes: `
        Some values never change. A touchdown is always worth 6. Some values change all game, like the score.

        - [[const]]: a variable that **can't** get a new value. Use it by default.
        - [[let]]: a variable that **can** change.

        To change a \`let\` variable, write its name, \`=\`, and the new value. **No** \`let\` the second time:
      `,
      example: { code: `let yards = 0;\nyards = yards + 5; // now 5\nyards = yards + 5; // now 10\nconsole.log(yards);`, caption: "yards = yards + 5 means: take the old value, add 5, store it back." },
      task: "1. Create `const touchdownPoints = 6;`\n2. Create `let score = 0;`\n3. Add `touchdownPoints` to `score` **two times** (two touchdowns).\n4. Print `score`. It should be 12.",
      starter: `const touchdownPoints = 6;\nlet score = 0;\n\n// Add a touchdown to score, two times\n\n// Print the score\n`,
      solution: `const touchdownPoints = 6;\nlet score = 0;\nscore = score + touchdownPoints;\nscore = score + touchdownPoints;\nconsole.log(score);`,
      exports: ["touchdownPoints", "score"],
      tests: [
        { name: "`touchdownPoints` is 6", run: (t, u) => t.equal(u.touchdownPoints, 6) },
        { name: "`score` ends at 12", run: (t, u) => t.equal(u.score, 12, "Add touchdownPoints to score two times: score = score + touchdownPoints;") },
        { name: "The console shows `12`", run: (t) => t.logged("12") },
        { name: "`touchdownPoints` is a const", run: (t, u, ctx) => t.ok(/const\s+touchdownPoints/.test(ctx.code), "Create touchdownPoints with const, since it never changes.") },
      ],
      hints: [
        "To change score, write: `score = score + touchdownPoints;` Do it twice.",
        "Don't write `let` again when you change score. `let` is only for creating it.",
      ],
      transfer: "Real apps use `const` for things like tax rates or the number of lives in a game, and `let` for things that change, like a cart total or your health bar.",
      card: {
        title: "let vs const",
        summary: "`const` can't be reassigned (use it by default). `let` can change. Change a variable with `name = newValue` (no `let`).",
        code: `const touchdownPoints = 6;\nlet score = 0;\nscore = score + touchdownPoints; // 6`,
        uses: ["settings that never change", "counters", "totals"],
      },
    },
    {
      id: "c1-math",
      title: "Count the final score",
      type: "code",
      minutes: 3,
      mission: "Calculate a final score from touchdowns, extra points, and field goals.",
      notes: `
        You can do math with variables, not just numbers. JavaScript follows the same order as math class: \`*\` and \`/\` happen **before** \`+\` and \`-\`.

        A team scored:
        - 3 touchdowns (6 points each)
        - 3 extra points (1 point each)
        - 2 field goals (3 points each)
      `,
      example: { code: `const plays = 4;\nconst yardsEach = 5;\nconst totalYards = plays * yardsEach; // 20`, caption: "Multiply count by value. Same idea as points." },
      task: "The starter code has the counts. Create a variable `total` that adds up all the points using `*` and `+`. Then print `total`.",
      starter: `const touchdowns = 3;\nconst extraPoints = 3;\nconst fieldGoals = 2;\n\n// total = ...\n\n`,
      solution: `const touchdowns = 3;\nconst extraPoints = 3;\nconst fieldGoals = 2;\nconst total = touchdowns * 6 + extraPoints * 1 + fieldGoals * 3;\nconsole.log(total);`,
      exports: ["total", "touchdowns", "extraPoints", "fieldGoals"],
      tests: [
        { name: "`total` is 27", run: (t, u) => t.equal(u.total, 27, "3 × 6 = 18, plus 3 × 1 = 3, plus 2 × 3 = 6. 18 + 3 + 6 = 27.") },
        { name: "You used the variables (not just 27)", run: (t, u, ctx) => t.ok(/touchdowns\s*\*/.test(ctx.code) && /fieldGoals\s*\*/.test(ctx.code), "Use the variables: touchdowns * 6, and so on. Then it still works if the counts change.") },
        { name: "The console shows `27`", run: (t) => t.logged("27") },
      ],
      hints: [
        "Start with `const total = touchdowns * 6 + ...` and keep going.",
        "`const total = touchdowns * 6 + extraPoints * 1 + fieldGoals * 3;` then `console.log(total);`",
      ],
      transfer: "This is how a receipt is totaled: count times price for each item, then add them up.",
      football: "27 points is a good day in the NFL. In a typical recent season, teams averaged a little over 20 points per game.",
      card: {
        title: "Math with variables",
        summary: "Use variable names in math. `*` and `/` happen before `+` and `-` (like math class).",
        code: `const total = touchdowns * 6 + fieldGoals * 3;`,
        uses: ["receipts and totals", "game scores", "stats"],
      },
    },
    {
      id: "c1-template",
      title: "Build the scoreboard",
      type: "code",
      minutes: 4,
      mission: "Use a template literal to make the text `HWK 24 - 17 IRN`.",
      notes: `
        Joining text with \`+\` gets messy fast. A [[template literal]] is cleaner:

        - Use **backticks** instead of quotes. A backtick is a small slanted mark. On most keyboards it's on the key to the left of the 1 key.
        - Put a value inside with \`\${ }\`. JavaScript swaps in the value.
      `,
      example: { code: "const down = 3;\nconst toGo = 4;\nconst text = `${down}rd and ${toGo}`;\nconsole.log(text); // 3rd and 4", caption: "Everything inside ${ } is replaced with its value." },
      task: "The variables are already made for you. Create a variable named `scoreText` using a template literal so it equals `HWK 24 - 17 IRN`. Then print it.",
      given: `const home = "HWK";\nconst away = "IRN";\nconst homeScore = 24;\nconst awayScore = 17;`,
      starter: `// home, away, homeScore, and awayScore already exist.\n// Make scoreText with backticks and \${ }.\n\n`,
      solution: "const scoreText = `${home} ${homeScore} - ${awayScore} ${away}`;\nconsole.log(scoreText);",
      exports: ["scoreText"],
      tests: [
        { name: "`scoreText` is `HWK 24 - 17 IRN`", run: (t, u) => t.equal(u.scoreText, "HWK 24 - 17 IRN") },
        { name: "You used a template literal (backticks and ${ })", run: (t, u, ctx) => t.ok(/`[^`]*\$\{[^`]*`/.test(ctx.code), "Use backticks ` and ${ } to build the text.") },
        { name: "The console shows the score", run: (t) => t.logged("HWK 24 - 17 IRN") },
      ],
      hints: [
        "Start with: `const scoreText = ` then a backtick.",
        "Put each variable inside `${ }`: `${home} ${homeScore} - ${awayScore} ${away}` and close with a backtick.",
      ],
      transfer: "Template literals build every message you see in apps: \"Welcome back, Jordan!\" or \"Your order of 3 items is on the way.\"",
      card: {
        title: "Template literals",
        summary: "Backtick strings that can hold values with `${ }`. Cleaner than joining with +.",
        code: "const name = \"Sam\";\nconsole.log(`Nice catch, ${name}!`);",
        uses: ["messages to users", "building web page text", "scoreboards"],
      },
    },
    {
      id: "c1-fix-typo",
      title: "Fix the fumble: a typo",
      type: "debug",
      minutes: 3,
      mission: "Find and fix the bug so the code prints `12`.",
      notes: `
        Errors aren't failures. They're the ref telling you exactly where the problem is.

        Press **Run code** first and read the message. It names the problem and the line. JavaScript is **case-sensitive**: \`Yards\` and \`yards\` are different names. One wrong letter breaks it.
      `,
      task: "Run the code, read the error, and fix the bug. Don't change the number 12.",
      starter: `let yardsGained = 12;\nconsole.log(yardsGaned);\n`,
      solution: `let yardsGained = 12;\nconsole.log(yardsGained);`,
      exports: ["yardsGained"],
      tests: [
        { name: "The code runs without an error", run: (t, u) => t.defined(u.yardsGained, "yardsGained") },
        { name: "The console shows `12`", run: (t) => t.logged("12") },
      ],
      hints: [
        "Read the error: it says a name \"is not defined\". Which name?",
        "Compare the two spellings: `yardsGained` and `yardsGaned`. One is missing a letter.",
      ],
      transfer: "Reading error messages is one of the most valuable skills in programming. Experienced developers see errors all day. They just read them calmly.",
      card: {
        title: "Reading error messages",
        summary: "Errors name the problem and the line. \"X is not defined\" usually means a typo, or using a name before creating it.",
        code: `let yards = 5;\nconsole.log(Yards); // ReferenceError: Yards is not defined`,
        uses: ["debugging anything", "understanding new tools", "asking good questions"],
      },
    },
    {
      id: "c1-quiz-safety",
      title: "Football 101: the safety",
      type: "quiz",
      minutes: 1,
      xp: 10,
      mission: "Answer one football rules question.",
      question: "A running back gets tackled in **his own** end zone. What is that called, and who gets points?",
      options: [
        { text: "A touchback. Nobody scores.", why: "A touchback happens on kicks that go into the end zone and aren't returned. No tackle involved." },
        { text: "A safety. The **defense** gets 2 points.", why: "Correct. A safety is worth 2 points for the defense, and they also get the ball back with a free kick." },
        { text: "A touchdown for the defense: 6 points.", why: "The defense only scores 6 if they get the ball and carry it into the end zone, like a pick six." },
        { text: "A field goal: 3 points.", why: "Field goals are kicks through the goalposts. No tackle involved." },
      ],
      answer: 1,
      explain: "A **safety** is 2 points for the defense, and they get the ball back. You'll code all of the scoring values in Chapter 3. See [Football 101](#/football) for the full scoring table.",
    },
    {
      id: "c1-cross-receipt",
      title: "Cross-Training: the snack receipt",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Use the same skills outside football: total a receipt and print it.",
      notes: `
        **Cross-Training** lessons use the same skills on a problem that has nothing to do with football. This proves the skill is yours, not just the football version.

        At the stadium you buy **2 hot dogs** at **$6** each and **3 drinks** at **$4** each.
      `,
      task: "1. Create `total` as `hotDogs * hotDogPrice + drinks * drinkPrice`.\n2. Print `Total: $24` using a template literal with `total` inside.",
      given: `const hotDogs = 2;\nconst hotDogPrice = 6;\nconst drinks = 3;\nconst drinkPrice = 4;`,
      starter: `// hotDogs, hotDogPrice, drinks, drinkPrice already exist.\n\n`,
      solution: "const total = hotDogs * hotDogPrice + drinks * drinkPrice;\nconsole.log(`Total: $${total}`);",
      exports: ["total"],
      tests: [
        { name: "`total` is 24", run: (t, u) => t.equal(u.total, 24, "2 × 6 = 12, and 3 × 4 = 12. 12 + 12 = 24.") },
        { name: "The console shows `Total: $24`", run: (t) => t.logged("Total: $24", "Inside backticks, a dollar sign followed by ${total} works: `Total: $${total}`") },
      ],
      hints: [
        "`const total = hotDogs * hotDogPrice + drinks * drinkPrice;`",
        "The dollar sign is just text. Then `${total}` puts in the number: `console.log(`Total: $${total}`);`",
      ],
      transfer: "This exact pattern (count × price, then add) runs inside every online store and checkout page.",
    },
  ],
});
