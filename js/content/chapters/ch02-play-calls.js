/* =========================================================
   Chapter 2: Play Calls
   Functions: reusable plays. Parameters, return, arrows.
   ========================================================= */
Curriculum.addChapter({
  id: "c2",
  number: 2,
  title: "Play Calls",
  plain: "Functions: reusable plays you can call by name",
  skills: ["functions", "parameters", "return values", "arrow functions", "calling functions"],
  intro: `
    A team doesn't reinvent a play every down. It has a **playbook**: plays with names that it can call again and again.

    In code, a **function** is a play with a name. You write the steps once, then **call** the function whenever you need it. Two of the functions you write here will start running the scoreboard in **Gridiron Drive**.
  `,
  lessons: [
    {
      id: "c2-first-function",
      title: "Your first play call",
      type: "code",
      minutes: 3,
      mission: "Write a function named `hike` that prints `Hike!`, then call it two times.",
      notes: `
        A [[function]] is a set of steps with a name.

        - \`function\` starts it, then the name, then \`()\`.
        - The steps go inside curly braces \`{ }\`.
        - Writing the function does **not** run it. You run it by [[call|calling]] it: \`name()\`.
      `,
      example: { code: `function snap() {\n  console.log("Ball is snapped");\n}\n\nsnap(); // runs it\nsnap(); // runs it again`, caption: "One function, called twice, prints twice." },
      task: "1. Write a function named `hike` that prints `Hike!`.\n2. Call `hike()` two times below it.",
      starter: `// Write the hike function here\n\n\n// Call it two times here\n`,
      solution: `function hike() {\n  console.log("Hike!");\n}\n\nhike();\nhike();`,
      exports: ["hike"],
      tests: [
        { name: "`hike` is a function", run: (t, u) => t.isFunction(u.hike, "hike") },
        { name: "Calling `hike()` prints `Hike!`", run: (t, u, ctx) => { const before = ctx.logs.length; u.hike(); t.ok(ctx.logs.length === before + 1 && ctx.logs[ctx.logs.length - 1] === "Hike!", "When hike() runs, it should print exactly Hike!"); } },
        { name: "You call `hike()` two times", run: (t, u, ctx) => t.equal(ctx.logs.filter((l) => l === "Hike!").length, 2, "Write hike(); on two separate lines, after the function.") },
      ],
      hints: [
        "The shape is: `function hike() {` then the console.log line, then `}`.",
        "After the closing `}`, write `hike();` and then `hike();` again.",
      ],
      transfer: "Functions are the building blocks of every program. A \"Buy now\" button, a \"Send\" button, and a game's jump all call a function.",
      card: {
        title: "Functions",
        summary: "A named set of steps. Define it once, then call it with `name()` as many times as you want.",
        code: `function hike() {\n  console.log("Hike!");\n}\nhike();`,
        uses: ["any repeated task", "button clicks", "game actions"],
      },
    },
    {
      id: "c2-parameters",
      title: "Call the play by name",
      type: "code",
      minutes: 3,
      mission: "Write `announce(player)` that prints `Touchdown, NAME!` with the player's name.",
      notes: `
        A function can take inputs. Inputs are called [[parameter|parameters]].

        - You list parameters inside the \`()\` when you write the function.
        - When you call it, the value you pass in is the [[argument]].
        - Inside the function, the parameter works like a variable.
      `,
      example: { code: "function cheer(team) {\n  console.log(`Go ${team}!`);\n}\n\ncheer(\"Hawks\"); // Go Hawks!\ncheer(\"Bison\"); // Go Bison!", caption: "team is the parameter. \"Hawks\" and \"Bison\" are arguments." },
      task: "Write a function `announce` with one parameter, `player`. It prints `Touchdown, ` then the name, then `!`. For example, `announce(\"Sam\")` prints `Touchdown, Sam!`",
      starter: `function announce(player) {\n  // print the message here\n}\n\nannounce("Sam");\n`,
      solution: "function announce(player) {\n  console.log(`Touchdown, ${player}!`);\n}\n\nannounce(\"Sam\");",
      exports: ["announce"],
      tests: [
        { name: "`announce(\"Sam\")` prints `Touchdown, Sam!`", run: (t, u) => t.logged("Touchdown, Sam!") },
        { name: "`announce(\"Jo\")` prints `Touchdown, Jo!`", run: (t, u, ctx) => { u.announce("Jo"); t.equal(ctx.logs[ctx.logs.length - 1], "Touchdown, Jo!", "Use the player parameter inside the message, not the word Sam."); } },
      ],
      hints: [
        "A template literal works well here: backticks, with `${player}` inside.",
        "Inside the function: `console.log(`Touchdown, ${player}!`);`",
      ],
      transfer: "Parameters make one function work for many cases: `sendEmail(address)`, `playSong(title)`, `jump(height)`.",
      card: {
        title: "Parameters and arguments",
        summary: "Parameters are the input names in the function. Arguments are the values you pass when you call it.",
        code: "function cheer(team) {\n  console.log(`Go ${team}!`);\n}\ncheer(\"Hawks\");",
        uses: ["reusable messages", "reusable calculations", "any function that needs input"],
      },
    },
    {
      id: "c2-return",
      title: "Return the points",
      type: "code",
      minutes: 3,
      toy: "scoreboard",
      mission: "Write `touchdown(score)` that **returns** the score plus 6.",
      notes: `
        Printing shows a value to **you**. [[return|Returning]] hands a value back to the **code** that called the function, so it can use it.

        - \`return\` sends a value out of the function.
        - The function stops at \`return\`.
        - You can store the result: \`const newScore = touchdown(7);\`
      `,
      example: { code: `function fieldGoal(score) {\n  return score + 3;\n}\n\nconst score = fieldGoal(7);\nconsole.log(score); // 10`, caption: "fieldGoal(7) hands back 10, and we store it." },
      task: "Write `touchdown(score)` that returns `score + 6`. Don't print inside the function: return the value. Then check it with the **Preview** tab: the Touchdown button calls your function.",
      starter: `function touchdown(score) {\n  // return the new score\n}\n\nconsole.log(touchdown(0));\n`,
      solution: `function touchdown(score) {\n  return score + 6;\n}\n\nconsole.log(touchdown(0));`,
      exports: ["touchdown"],
      tests: [
        { name: "`touchdown(0)` returns 6", run: (t, u) => t.equal(u.touchdown(0), 6) },
        { name: "`touchdown(14)` returns 20", run: (t, u) => t.equal(u.touchdown(14), 20) },
        { name: "It returns a number (not text)", run: (t, u) => t.type(u.touchdown(3), "number", "Return score + 6, without quotes.") },
      ],
      hints: [
        "Inside the function, one line: `return score + 6;`",
        "If a check says you got `undefined`, the function is missing `return`.",
      ],
      transfer: "Almost every useful function returns something: a total, a yes/no answer, a formatted message. Returning lets functions work together.",
      card: {
        title: "return",
        summary: "`return` hands a value back to whoever called the function, and ends the function. Without it, you get `undefined`.",
        code: `function touchdown(score) {\n  return score + 6;\n}\nconst s = touchdown(7); // 13`,
        uses: ["calculations", "checks that answer yes/no", "building text"],
      },
    },
    {
      id: "c2-predict-return",
      title: "Print or return?",
      type: "predict",
      minutes: 2,
      mission: "Predict what this code prints.",
      question: "What does this code print?",
      code: `function addSix(score) {\n  console.log(score + 6);\n}\n\nconst result = addSix(10);\nconsole.log(result);`,
      options: [
        { text: "`16` and then `16`", why: "The first 16 is right. But addSix doesn't return anything, so result isn't 16." },
        { text: "`16` and then `undefined`", why: "Yes! addSix prints 16, but it never returns a value, so result is `undefined`." },
        { text: "`undefined` and then `16`", why: "The order is backwards: the function prints first, when it's called." },
        { text: "An error", why: "No error. Using a function that returns nothing is allowed. You just get undefined." },
      ],
      answer: 1,
      explain: "This is one of the most common beginner bugs. **Printing is not returning.** If other code needs the value, use `return`.",
    },
    {
      id: "c2-two-params",
      title: "Add any points",
      type: "code",
      minutes: 4,
      toy: "scoreboard",
      mission: "Write `addPoints(score, points)`, then use it to write `fieldGoal(score)`.",
      notes: `
        Functions can have more than one parameter. Separate them with commas.

        Functions can also **call other functions**. Big programs are mostly small functions working together.
      `,
      example: { code: `function yardsGained(start, end) {\n  return end - start;\n}\nconsole.log(yardsGained(25, 32)); // 7`, caption: "Two parameters: start and end." },
      task: "1. Write `addPoints(score, points)` that returns `score + points`.\n2. Write `fieldGoal(score)` that returns `addPoints(score, 3)`. (Call your first function!)",
      given: `function touchdown(score) {\n  return score + 6;\n}`,
      starter: `function addPoints(score, points) {\n  \n}\n\nfunction fieldGoal(score) {\n  \n}\n`,
      solution: `function addPoints(score, points) {\n  return score + points;\n}\n\nfunction fieldGoal(score) {\n  return addPoints(score, 3);\n}`,
      exports: ["addPoints", "fieldGoal"],
      tests: [
        { name: "`addPoints(7, 3)` returns 10", run: (t, u) => t.equal(u.addPoints(7, 3), 10) },
        { name: "`addPoints(0, 2)` returns 2", run: (t, u) => t.equal(u.addPoints(0, 2), 2) },
        { name: "`fieldGoal(7)` returns 10", run: (t, u) => t.equal(u.fieldGoal(7), 10) },
        { name: "`fieldGoal` uses `addPoints`", run: (t, u, ctx) => t.ok(/function\s+fieldGoal[\s\S]*addPoints\s*\(/.test(ctx.code), "Inside fieldGoal, call addPoints(score, 3).") },
      ],
      hints: [
        "addPoints is one line: `return score + points;`",
        "fieldGoal is also one line: `return addPoints(score, 3);`",
      ],
      transfer: "Breaking a problem into small functions that call each other is how professional code is organized. Each function does one job.",
      card: {
        title: "Functions calling functions",
        summary: "Small functions can use each other. Each one does one clear job.",
        code: `function addPoints(score, points) {\n  return score + points;\n}\nfunction fieldGoal(score) {\n  return addPoints(score, 3);\n}`,
        uses: ["organizing big programs", "reusing logic", "keeping code readable"],
      },
    },
    {
      id: "c2-fg-distance",
      title: "How long is the kick?",
      type: "code",
      minutes: 4,
      slot: "fieldGoalDistance",
      mission: "Write `fieldGoalDistance(yardLine)`. Your function will tell Gridiron Drive how long every field goal is.",
      notes: `
        In Gridiron Drive, field position is a number from 0 to 100: how many yards you are from **your own** goal line. At 70, you're 30 yards from scoring.

        A field goal is longer than the distance to the goal line, because:
        - the goalposts are at the **back** of the end zone: **+10 yards**
        - the holder kneels **7 yards** behind the line of scrimmage: **+7 yards**

        So: **kick distance = (100 - yardLine) + 17**
      `,
      example: { code: `// From the 70 (the opponent's 30):\n// (100 - 70) + 17 = 47 yards`, caption: "A 47-yard kick. NFL kickers make most kicks from there." },
      task: "Write `fieldGoalDistance(yardLine)` that returns `(100 - yardLine) + 17`.",
      starter: `function fieldGoalDistance(yardLine) {\n  \n}\n\nconsole.log(fieldGoalDistance(70)); // should be 47\n`,
      solution: `function fieldGoalDistance(yardLine) {\n  return (100 - yardLine) + 17;\n}\n\nconsole.log(fieldGoalDistance(70));`,
      exports: ["fieldGoalDistance"],
      tests: [
        { name: "From the 70, the kick is 47 yards", run: (t, u) => t.equal(u.fieldGoalDistance(70), 47) },
        { name: "From the 85, the kick is 32 yards", run: (t, u) => t.equal(u.fieldGoalDistance(85), 32) },
        { name: "From midfield (50), the kick is 67 yards", run: (t, u) => t.equal(u.fieldGoalDistance(50), 67) },
      ],
      hints: [
        "The yards to the goal line are `100 - yardLine`.",
        "`return (100 - yardLine) + 17;`",
      ],
      transfer: "Turning a rule into a formula (a function that computes it) is what developers do for shipping costs, taxes, game damage, and more.",
      football: "The longest field goal in NFL history is 66 yards (Justin Tucker, 2021). In Gridiron Drive, kicks up to 62 yards are allowed.",
      card: {
        title: "Formulas as functions",
        summary: "Wrap a rule in a function so the whole program uses the same math.",
        code: `function fieldGoalDistance(yardLine) {\n  return (100 - yardLine) + 17;\n}`,
        uses: ["shipping and tax rules", "game rules", "unit conversions"],
      },
    },
    {
      id: "c2-arrow",
      title: "Arrow functions",
      type: "code",
      minutes: 3,
      mission: "Write `yardsToGo` as an arrow function.",
      notes: `
        An [[arrow function]] is a shorter way to write a function. These two do the same thing:

        - \`function double(x) { return x * 2; }\`
        - \`const double = (x) => x * 2;\`

        With the short form, the value after \`=>\` is returned automatically. You'll see arrow functions everywhere in modern JavaScript.
      `,
      example: { code: `const yardsGained = (start, end) => end - start;\nconsole.log(yardsGained(20, 26)); // 6`, caption: "No braces, no return keyword: the value after => comes back." },
      task: "Create `yardsToGo` as an arrow function with two parameters, `ballOn` and `lineToGain`. It returns `lineToGain - ballOn`.",
      starter: `// const yardsToGo = ...\n`,
      solution: `const yardsToGo = (ballOn, lineToGain) => lineToGain - ballOn;`,
      exports: ["yardsToGo"],
      tests: [
        { name: "`yardsToGo(25, 35)` returns 10", run: (t, u) => t.equal(u.yardsToGo(25, 35), 10) },
        { name: "`yardsToGo(32, 35)` returns 3", run: (t, u) => t.equal(u.yardsToGo(32, 35), 3) },
        { name: "It's an arrow function", run: (t, u, ctx) => t.ok(/yardsToGo\s*=\s*\(?[^)]*\)?\s*=>/.test(ctx.code), "Write it like: const yardsToGo = (ballOn, lineToGain) => ...") },
      ],
      hints: [
        "Start with: `const yardsToGo = (ballOn, lineToGain) => `",
        "After the arrow: `lineToGain - ballOn;`",
      ],
      transfer: "Arrow functions are used constantly with arrays (Chapter 5) and in web frameworks like React.",
      card: {
        title: "Arrow functions",
        summary: "A short way to write a function. The value after `=>` is returned.",
        code: `const double = (x) => x * 2;\nconst add = (a, b) => a + b;`,
        uses: ["quick helper functions", "array methods", "event handlers"],
      },
    },
    {
      id: "c2-scoreline",
      title: "The scoreboard function",
      type: "code",
      minutes: 4,
      slot: "scoreLine",
      toy: "scoreboard",
      mission: "Write `scoreLine(homeAbbr, homeScore, awayAbbr, awayScore)`. It will draw the real scoreboard in Gridiron Drive.",
      notes: `
        Time to combine skills: a function with **four parameters** that **returns** text made with a **template literal**.

        The scoreboard shows the home team, its score, a dash, the away score, then the away team:
        **HWK 24 - 17 IRN**
      `,
      task: "Write `scoreLine` so `scoreLine(\"HWK\", 24, \"IRN\", 17)` returns `HWK 24 - 17 IRN`. Return it (don't just print it).",
      starter: `function scoreLine(homeAbbr, homeScore, awayAbbr, awayScore) {\n  \n}\n\nconsole.log(scoreLine("HWK", 24, "IRN", 17));\n`,
      solution: "function scoreLine(homeAbbr, homeScore, awayAbbr, awayScore) {\n  return `${homeAbbr} ${homeScore} - ${awayScore} ${awayAbbr}`;\n}\n\nconsole.log(scoreLine(\"HWK\", 24, \"IRN\", 17));",
      exports: ["scoreLine"],
      tests: [
        { name: "`scoreLine(\"HWK\", 24, \"IRN\", 17)` returns `HWK 24 - 17 IRN`", run: (t, u) => t.equal(u.scoreLine("HWK", 24, "IRN", 17), "HWK 24 - 17 IRN") },
        { name: "Works for other teams: `COM 0 - 3 BIS`", run: (t, u) => t.equal(u.scoreLine("COM", 0, "BIS", 3), "COM 0 - 3 BIS") },
      ],
      hints: [
        "Use one template literal with four `${ }` parts.",
        "Notice the order: home team, home score, dash, away score, away team: `${homeAbbr} ${homeScore} - ${awayScore} ${awayAbbr}`",
      ],
      transfer: "Formatting data into readable text is a daily job for developers: receipts, notifications, chat messages, reports.",
      card: {
        title: "Returning text",
        summary: "Functions can build and return strings. A template literal keeps it readable.",
        code: "function scoreLine(h, hs, a, as) {\n  return `${h} ${hs} - ${as} ${a}`;\n}",
        uses: ["notifications", "labels", "reports"],
      },
    },
    {
      id: "c2-order",
      title: "Put the play in order",
      type: "order",
      minutes: 3,
      mission: "Put the lines in order so the code prints `16`.",
      notes: `
        Code runs **top to bottom**, and a function must be created before you can use its result. Drag the lines (or use the arrow buttons) into an order that works.
      `,
      task: "The finished code should create the function, then print `driveYards(4, 12)`, which is 16.",
      lines: [
        "function driveYards(run, pass) {",
        "  const total = run + pass;",
        "  return total;",
        "}",
        "console.log(driveYards(4, 12));",
      ],
      exports: ["driveYards"],
      tests: [
        { name: "The console shows `16`", run: (t) => t.logged("16") },
        { name: "`driveYards(1, 2)` returns 3", run: (t, u) => t.equal(u.driveYards(1, 2), 3) },
      ],
      hints: [
        "The `function` line comes first and the closing `}` comes after the return.",
        "`return` must come after `const total = ...`, or total doesn't exist yet.",
      ],
      transfer: "Reading code and knowing what order it runs in is a core skill. You'll do it every time you read someone else's code.",
    },
    {
      id: "c2-cross-temp",
      title: "Cross-Training: weather app",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `toCelsius(fahrenheit)` for a weather app.",
      notes: `
        Same skills, no football: a function with a parameter that returns a calculation.

        To convert Fahrenheit to Celsius: **subtract 32, then multiply by 5, then divide by 9.**
        Parentheses make sure the subtraction happens first: \`(f - 32) * 5 / 9\`
      `,
      task: "Write `toCelsius(f)` that returns `(f - 32) * 5 / 9`.",
      starter: `function toCelsius(f) {\n  \n}\n\nconsole.log(toCelsius(212)); // water boils at 100\n`,
      solution: `function toCelsius(f) {\n  return (f - 32) * 5 / 9;\n}\n\nconsole.log(toCelsius(212));`,
      exports: ["toCelsius"],
      tests: [
        { name: "`toCelsius(212)` returns 100", run: (t, u) => t.equal(u.toCelsius(212), 100) },
        { name: "`toCelsius(32)` returns 0", run: (t, u) => t.equal(u.toCelsius(32), 0) },
        { name: "`toCelsius(50)` returns 10", run: (t, u) => t.near(u.toCelsius(50), 10) },
      ],
      hints: [
        "Put the subtraction in parentheses so it happens first.",
        "`return (f - 32) * 5 / 9;`",
      ],
      transfer: "Weather apps, recipe scalers, and currency converters all work this way: a formula wrapped in a function.",
    },
    {
      id: "c2-play",
      title: "Play what you built: the scoreboard",
      type: "play",
      minutes: 3,
      game: "drive",
      event: "firstdown",
      mission: "Get a first down in Gridiron Drive while your `scoreLine()` draws the scoreboard.",
      goal: "Play **Quick Drive** in **Your Build** and get a **first down** (10 yards). Look at the top left: that's your `scoreLine()` running.",
    },
  ],
});
