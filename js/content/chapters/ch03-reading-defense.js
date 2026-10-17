/* =========================================================
   Chapter 3: Reading the Defense
   Decisions: booleans, comparisons, if/else, logic, switch.
   ========================================================= */
Curriculum.addChapter({
  id: "c3",
  number: 3,
  title: "Reading the Defense",
  plain: "Decisions: true or false, if/else, and logic",
  skills: ["booleans", "comparisons", "if / else", "else if", "&& and ||", "switch", "ternary"],
  intro: `
    A quarterback reads the defense and decides: run or pass? Code makes decisions too.

    In this chapter you'll write the **rules of football** as code: what counts as a touchdown, a first down, how many points each score is worth, and where the ball is. Gridiron Drive will use your rules. Finish the chapter to unlock **Juke Run**.
  `,
  lessons: [
    {
      id: "c3-booleans",
      title: "Touchdown? True or false",
      type: "code",
      minutes: 3,
      slot: "isTouchdown",
      mission: "Write `isTouchdown(x)` that returns `true` when the ball reaches the goal line (100).",
      notes: `
        A [[boolean]] is a value that's either \`true\` or \`false\`. A [[comparison]] makes one:

        | Code | Means |
        |---|---|
        | \`a === b\` | a equals b |
        | \`a !== b\` | a does not equal b |
        | \`a > b\` / \`a < b\` | greater / less than |
        | \`a >= b\` / \`a <= b\` | greater or equal / less or equal |

        Use **three** equals signs to compare. One \`=\` means "store this value", which is different.
      `,
      example: { code: `const yardLine = 35;\nconsole.log(yardLine > 50);   // false\nconsole.log(yardLine === 35); // true`, caption: "Comparisons produce true or false." },
      task: "Write `isTouchdown(x)` that returns `true` when `x` is **100 or more**, and `false` otherwise. Return the comparison itself.",
      starter: `function isTouchdown(x) {\n  \n}\n`,
      solution: `function isTouchdown(x) {\n  return x >= 100;\n}`,
      exports: ["isTouchdown"],
      tests: [
        { name: "`isTouchdown(100)` is true", run: (t, u) => t.equal(u.isTouchdown(100), true) },
        { name: "`isTouchdown(99)` is false", run: (t, u) => t.equal(u.isTouchdown(99), false) },
        { name: "`isTouchdown(104)` is true (deep in the end zone)", run: (t, u) => t.equal(u.isTouchdown(104), true) },
        { name: "It returns a real boolean", run: (t, u) => t.type(u.isTouchdown(50), "boolean", "Return the comparison, like: return x >= 100;") },
      ],
      hints: [
        "A comparison already is true or false, so you can return it directly.",
        "`return x >= 100;`",
      ],
      transfer: "Booleans answer yes/no questions in every app: Is the user logged in? Is the cart empty? Is the game over?",
      card: {
        title: "Booleans and comparisons",
        summary: "Comparisons (`===`, `!==`, `<`, `>`, `<=`, `>=`) produce `true` or `false`. Use `===`, not `=`, to compare.",
        code: `const x = 102;\nconst scored = x >= 100; // true`,
        uses: ["yes/no checks", "validation", "game rules"],
      },
    },
    {
      id: "c3-firstdown",
      title: "Did we get the first down?",
      type: "code",
      minutes: 3,
      slot: "isFirstDown",
      toy: "downs",
      mission: "Write `isFirstDown(yardsGained, yardsToGo)`. It decides when Gridiron Drive shows FIRST DOWN!",
      notes: `
        On "3rd and 4", the offense needs **4 yards**. If the play gains 4 or more, it's a [[first down]].

        So the rule is: **yards gained is greater than or equal to yards to go.**
      `,
      task: "Write `isFirstDown(yardsGained, yardsToGo)` that returns `true` if `yardsGained` is at least `yardsToGo`. Then try the **Preview** tab.",
      starter: `function isFirstDown(yardsGained, yardsToGo) {\n  \n}\n`,
      solution: `function isFirstDown(yardsGained, yardsToGo) {\n  return yardsGained >= yardsToGo;\n}`,
      exports: ["isFirstDown"],
      tests: [
        { name: "Gaining exactly the distance counts: `isFirstDown(10, 10)`", run: (t, u) => t.equal(u.isFirstDown(10, 10), true) },
        { name: "Gaining more counts: `isFirstDown(12, 4)`", run: (t, u) => t.equal(u.isFirstDown(12, 4), true) },
        { name: "Gaining less doesn't: `isFirstDown(3, 4)`", run: (t, u) => t.equal(u.isFirstDown(3, 4), false) },
        { name: "A loss doesn't: `isFirstDown(-2, 10)`", run: (t, u) => t.equal(u.isFirstDown(-2, 10), false) },
      ],
      hints: [
        "\"At least\" means greater than or equal: `>=`",
        "`return yardsGained >= yardsToGo;`",
      ],
      transfer: "\"Did they reach the goal?\" checks are everywhere: Did the user reach their step goal? Is the download complete? Did the score pass the high score?",
      football: "On TV, the yellow line is the line to gain. It's drawn by computer: it's not really on the field.",
    },
    {
      id: "c3-if-else",
      title: "Read the coverage: run or pass?",
      type: "code",
      minutes: 4,
      mission: "Write `playCall(yardsToGo)`: run on short yardage, pass when it's long.",
      notes: `
        An [[if statement]] runs code only when a condition is true. [[else]] runs when it's false.
      `,
      example: { code: `function weather(temp) {\n  if (temp < 40) {\n    return "cold";\n  } else {\n    return "fine";\n  }\n}`, caption: "Only one of the two returns will happen." },
      task: "Write `playCall(yardsToGo)`. If `yardsToGo` is **3 or less**, return `\"run\"`. Otherwise return `\"pass\"`.",
      starter: `function playCall(yardsToGo) {\n  if () {\n    \n  } else {\n    \n  }\n}\n`,
      solution: `function playCall(yardsToGo) {\n  if (yardsToGo <= 3) {\n    return "run";\n  } else {\n    return "pass";\n  }\n}`,
      exports: ["playCall"],
      tests: [
        { name: "`playCall(1)` is `\"run\"`", run: (t, u) => t.equal(u.playCall(1), "run") },
        { name: "`playCall(3)` is `\"run\"`", run: (t, u) => t.equal(u.playCall(3), "run", "3 counts as short: use <= 3.") },
        { name: "`playCall(4)` is `\"pass\"`", run: (t, u) => t.equal(u.playCall(4), "pass") },
        { name: "`playCall(10)` is `\"pass\"`", run: (t, u) => t.equal(u.playCall(10), "pass") },
      ],
      hints: [
        "The condition goes inside `if ( )`: `yardsToGo <= 3`",
        "Return the strings with quotes: `return \"run\";` and `return \"pass\";`",
      ],
      transfer: "if/else is the most common decision in code: show the login page or the home page, free shipping or not, win screen or lose screen.",
      card: {
        title: "if / else",
        summary: "`if (condition) { ... } else { ... }` runs one path or the other.",
        code: `if (yardsToGo <= 3) {\n  return "run";\n} else {\n  return "pass";\n}`,
        uses: ["choosing what to show", "rules", "validation"],
      },
    },
    {
      id: "c3-points",
      title: "Points for every play",
      type: "code",
      minutes: 5,
      slot: "pointsFor",
      toy: "scoreboard",
      mission: "Write `pointsFor(play)` with an `else if` chain. Gridiron Drive will score every play with it.",
      notes: `
        When there are more than two choices, chain them with \`else if\`. JavaScript checks each condition from the top and stops at the first one that's true.

        | Play | Code | Points |
        |---|---|---|
        | Touchdown | \`"TD"\` | 6 |
        | Field goal | \`"FG"\` | 3 |
        | Extra point | \`"XP"\` | 1 |
        | Two-point conversion | \`"2PT"\` | 2 |
        | Safety | \`"SAFETY"\` | 2 |
        | Anything else | | 0 |
      `,
      example: { code: `function grade(score) {\n  if (score >= 90) return "A";\n  else if (score >= 80) return "B";\n  else return "C";\n}`, caption: "Checked top to bottom. The first true one wins." },
      task: "Write `pointsFor(play)` using the table. Use `===` to compare `play` with each string.",
      starter: `function pointsFor(play) {\n  if (play === "TD") {\n    return 6;\n  } else if () {\n    \n  }\n  // keep going...\n}\n`,
      solution: `function pointsFor(play) {\n  if (play === "TD") {\n    return 6;\n  } else if (play === "FG") {\n    return 3;\n  } else if (play === "XP") {\n    return 1;\n  } else if (play === "2PT") {\n    return 2;\n  } else if (play === "SAFETY") {\n    return 2;\n  } else {\n    return 0;\n  }\n}`,
      exports: ["pointsFor"],
      tests: [
        { name: "Touchdown: `pointsFor(\"TD\")` is 6", run: (t, u) => t.equal(u.pointsFor("TD"), 6) },
        { name: "Field goal: `pointsFor(\"FG\")` is 3", run: (t, u) => t.equal(u.pointsFor("FG"), 3) },
        { name: "Extra point: `pointsFor(\"XP\")` is 1", run: (t, u) => t.equal(u.pointsFor("XP"), 1) },
        { name: "Two-point try: `pointsFor(\"2PT\")` is 2", run: (t, u) => t.equal(u.pointsFor("2PT"), 2) },
        { name: "Safety: `pointsFor(\"SAFETY\")` is 2", run: (t, u) => t.equal(u.pointsFor("SAFETY"), 2) },
        { name: "Anything else is 0: `pointsFor(\"PUNT\")`", run: (t, u) => t.equal(u.pointsFor("PUNT"), 0, "Add a final else that returns 0.") },
      ],
      hints: [
        "Each new choice is `} else if (play === \"FG\") {` with its return inside.",
        "Finish with `} else { return 0; }` so unknown plays score nothing.",
      ],
      transfer: "else-if chains turn categories into values: membership levels into discounts, scores into grades, error codes into messages.",
      football: "The two-point conversion was added to the NFL in 1994. College football had it since 1958.",
      card: {
        title: "else if chains",
        summary: "For many choices: `if ... else if ... else`. Checked top to bottom; the first true one runs. End with `else` for \"anything else\".",
        code: `if (play === "TD") return 6;\nelse if (play === "FG") return 3;\nelse return 0;`,
        uses: ["categories to values", "menus", "game rules"],
      },
    },
    {
      id: "c3-logic",
      title: "Go for it on 4th down?",
      type: "code",
      minutes: 5,
      mission: "Write `goForIt(down, yardsToGo, yardLine)` using `&&` (and) and `||` (or).",
      notes: `
        [[logical operators|Logical operators]] combine true/false values:

        - \`&&\` means **and**: both must be true.
        - \`||\` means **or**: at least one must be true.
        - \`!\` means **not**: flips true and false.

        Use parentheses to group, like math.
      `,
      example: { code: `const canKick = down === 4 && yardLine >= 60;\nconst bigPlay = yards >= 20 || touchdown;`, caption: "&& needs both. || needs one." },
      task: "Return `true` only if it's **4th down**, AND either:\n- 1 yard or less to go, OR\n- 3 yards or less to go AND the ball is at the **60 or beyond** (in field goal territory).",
      starter: `function goForIt(down, yardsToGo, yardLine) {\n  return ;\n}\n`,
      solution: `function goForIt(down, yardsToGo, yardLine) {\n  return down === 4 && (yardsToGo <= 1 || (yardsToGo <= 3 && yardLine >= 60));\n}`,
      exports: ["goForIt"],
      tests: [
        { name: "4th and 1 anywhere: go for it", run: (t, u) => t.equal(u.goForIt(4, 1, 30), true) },
        { name: "4th and 3 at the 65: go for it", run: (t, u) => t.equal(u.goForIt(4, 3, 65), true) },
        { name: "4th and 3 at the 40: no", run: (t, u) => t.equal(u.goForIt(4, 3, 40), false) },
        { name: "4th and 6 at the 80: no", run: (t, u) => t.equal(u.goForIt(4, 6, 80), false) },
        { name: "3rd and 1: it's not 4th down, so false", run: (t, u) => t.equal(u.goForIt(3, 1, 50), false) },
      ],
      hints: [
        "Start with `down === 4 && (` ... `)` so the 4th-down rule applies to everything inside.",
        "Inside the parentheses: `yardsToGo <= 1 || (yardsToGo <= 3 && yardLine >= 60)`",
      ],
      transfer: "Real rules are combinations: \"free shipping if the cart is over $50 AND the address is in the US, OR the user is a member.\"",
      football: "NFL teams go for it on 4th down more than ever. Analytics showed that coaches used to punt too often.",
      card: {
        title: "&& (and), || (or), ! (not)",
        summary: "Combine conditions. `&&` needs both, `||` needs at least one, `!` flips. Group with parentheses.",
        code: `down === 4 && (yardsToGo <= 1 || yardLine >= 60)`,
        uses: ["complex rules", "permissions", "filters"],
      },
    },
    {
      id: "c3-switch",
      title: "Name the down",
      type: "code",
      minutes: 4,
      slot: "downName",
      mission: "Write `downName(down)` with a `switch`. It shows 1st, 2nd, 3rd, 4th in Gridiron Drive.",
      notes: `
        A [[switch]] picks a path based on one value. Each \`case\` is one possible value.

        - \`case 1:\` runs when the value is 1.
        - \`return\` ends the function, so you don't need \`break\` here.
        - \`default:\` runs when no case matches.
      `,
      example: { code: `function quarterName(q) {\n  switch (q) {\n    case 1: return "first";\n    case 2: return "second";\n    default: return "overtime";\n  }\n}`, caption: "One value, many possible answers." },
      task: "Write `downName(down)` so 1 gives `\"1st\"`, 2 gives `\"2nd\"`, 3 gives `\"3rd\"`, 4 gives `\"4th\"`, and anything else gives `\"\"` (an empty string).",
      starter: `function downName(down) {\n  switch (down) {\n    case 1: return "1st";\n    // add the rest\n  }\n}\n`,
      solution: `function downName(down) {\n  switch (down) {\n    case 1: return "1st";\n    case 2: return "2nd";\n    case 3: return "3rd";\n    case 4: return "4th";\n    default: return "";\n  }\n}`,
      exports: ["downName"],
      tests: [
        { name: "1 is `\"1st\"`", run: (t, u) => t.equal(u.downName(1), "1st") },
        { name: "2 is `\"2nd\"`", run: (t, u) => t.equal(u.downName(2), "2nd") },
        { name: "3 is `\"3rd\"`", run: (t, u) => t.equal(u.downName(3), "3rd") },
        { name: "4 is `\"4th\"`", run: (t, u) => t.equal(u.downName(4), "4th") },
        { name: "Anything else is an empty string", run: (t, u) => t.equal(u.downName(5), "", "Add `default: return \"\";` at the end.") },
      ],
      hints: [
        "Copy the `case 1` line and change it for 2, 3, and 4.",
        "End with `default: return \"\";`",
      ],
      transfer: "switch is great for menus, keyboard keys (\"ArrowUp\", \"ArrowDown\"), and states in a game.",
      card: {
        title: "switch",
        summary: "Pick a path by one value. `case value:` for each option, `default:` for everything else.",
        code: `switch (down) {\n  case 1: return "1st";\n  default: return "";\n}`,
        uses: ["menus", "key presses", "states"],
      },
    },
    {
      id: "c3-yardline",
      title: "Where's the ball?",
      type: "code",
      minutes: 5,
      slot: "yardLineLabel",
      toy: "downs",
      mission: "Write `yardLineLabel(yards)` that turns 0-100 into `OWN 25`, `50`, or `OPP 30`.",
      notes: `
        In Gridiron Drive, the ball's position is a number from 0 (your goal line) to 100 (their goal line). Football fans don't say "the 75" though. They say **"the opponent's 25"**.

        - Under 50: you're in your own half: \`OWN\` and the number.
        - Exactly 50: midfield: \`50\`.
        - Over 50: their half. Count back from 100: at 75, it's \`OPP 25\`.
      `,
      task: "Write `yardLineLabel(yards)`:\n- `yards < 50` returns `\"OWN \" + yards`\n- `yards === 50` returns `\"50\"`\n- otherwise returns `\"OPP \" + (100 - yards)`",
      starter: `function yardLineLabel(yards) {\n  \n}\n`,
      solution: `function yardLineLabel(yards) {\n  if (yards < 50) {\n    return "OWN " + yards;\n  } else if (yards === 50) {\n    return "50";\n  } else {\n    return "OPP " + (100 - yards);\n  }\n}`,
      exports: ["yardLineLabel"],
      tests: [
        { name: "25 is `OWN 25`", run: (t, u) => t.equal(u.yardLineLabel(25), "OWN 25") },
        { name: "50 is `50`", run: (t, u) => t.equal(u.yardLineLabel(50), "50") },
        { name: "75 is `OPP 25`", run: (t, u) => t.equal(u.yardLineLabel(75), "OPP 25") },
        { name: "99 is `OPP 1`", run: (t, u) => t.equal(u.yardLineLabel(99), "OPP 1") },
        { name: "1 is `OWN 1`", run: (t, u) => t.equal(u.yardLineLabel(1), "OWN 1") },
      ],
      hints: [
        "Three paths: `if (yards < 50)`, `else if (yards === 50)`, `else`.",
        "For the last one, put the math in parentheses: `\"OPP \" + (100 - yards)`. Without them, the + happens first.",
      ],
      transfer: "Converting an internal number into human-friendly text is everywhere: 3,600 seconds into \"1 hour\", 1,500 bytes into \"1.5 KB\".",
    },
    {
      id: "c3-ternary",
      title: "One-line decisions",
      type: "code",
      minutes: 4,
      mission: "Write `resultText(home, away)` with the ternary operator.",
      notes: `
        The [[ternary]] operator is a one-line if/else that **produces a value**:

        \`condition ? valueIfTrue : valueIfFalse\`

        You can chain them, but more than two gets hard to read. Use if/else for anything bigger.
      `,
      example: { code: `const label = score > 0 ? "on the board" : "scoreless";`, caption: "One line, one value." },
      task: "Return `\"WIN\"` if `home > away`, `\"LOSS\"` if `home < away`, and `\"TIE\"` otherwise. Use ternaries.",
      starter: `function resultText(home, away) {\n  return ;\n}\n`,
      solution: `function resultText(home, away) {\n  return home > away ? "WIN" : home < away ? "LOSS" : "TIE";\n}`,
      exports: ["resultText"],
      tests: [
        { name: "`resultText(24, 17)` is `WIN`", run: (t, u) => t.equal(u.resultText(24, 17), "WIN") },
        { name: "`resultText(10, 13)` is `LOSS`", run: (t, u) => t.equal(u.resultText(10, 13), "LOSS") },
        { name: "`resultText(20, 20)` is `TIE`", run: (t, u) => t.equal(u.resultText(20, 20), "TIE") },
        { name: "You used the ternary `? :`", run: (t, u, ctx) => t.ok(/\?[\s\S]*:/.test(ctx.code), "Use condition ? a : b") },
      ],
      hints: [
        "First check: `home > away ? \"WIN\" : ...`",
        "After the colon, a second ternary: `home < away ? \"LOSS\" : \"TIE\"`",
      ],
      transfer: "Ternaries are perfect for small choices in web pages: show \"1 item\" or \"2 items\", a green or red color, \"Log in\" or \"Log out\".",
      card: {
        title: "The ternary operator",
        summary: "`condition ? a : b` gives `a` when true, `b` when false. Best for small choices.",
        code: `const text = won ? "WIN" : "LOSS";`,
        uses: ["labels", "small choices in templates", "default values"],
      },
    },
    {
      id: "c3-debug-equals",
      title: "Fix the fumble: = vs ===",
      type: "debug",
      minutes: 3,
      mission: "Fix the bug: right now the coach punts on every down.",
      notes: `
        One equals sign \`=\` **stores** a value. Three \`===\` **compares**. Mixing them up is a classic bug.

        Here, \`if (down = 4)\` stores 4 into \`down\`, and 4 counts as "truthy", so the if is always true.
      `,
      task: "Fix `decide(down)` so it returns `\"punt\"` only on 4th down and `\"play\"` on every other down.",
      starter: `function decide(down) {\n  if (down = 4) {\n    return "punt";\n  }\n  return "play";\n}\n`,
      solution: `function decide(down) {\n  if (down === 4) {\n    return "punt";\n  }\n  return "play";\n}`,
      exports: ["decide"],
      tests: [
        { name: "1st down: `\"play\"`", run: (t, u) => t.equal(u.decide(1), "play") },
        { name: "3rd down: `\"play\"`", run: (t, u) => t.equal(u.decide(3), "play") },
        { name: "4th down: `\"punt\"`", run: (t, u) => t.equal(u.decide(4), "punt") },
      ],
      hints: [
        "Look at the `if` line. How many equals signs are there?",
        "Change `down = 4` to `down === 4`.",
      ],
      transfer: "This bug exists in real apps, which is why many code tools warn about it. Now you'll spot it instantly.",
      card: {
        title: "= stores, === compares",
        summary: "`x = 4` puts 4 into x. `x === 4` asks \"is x 4?\". Inside `if ( )` you almost always want `===`.",
        code: `if (down === 4) { /* ... */ }`,
        uses: ["avoiding a classic bug", "reading code reviews"],
      },
    },
    {
      id: "c3-cross-password",
      title: "Cross-Training: password checker",
      type: "code",
      cross: true,
      minutes: 4,
      mission: "Write `passwordStrength(pw)` for a sign-up form.",
      notes: `
        Same skills, new field: an else-if chain on a number.

        Every string has a [[length]]: \`"hike".length\` is 4.
      `,
      task: "Return `\"strong\"` if the password has **12 or more** characters, `\"okay\"` for **8 to 11**, and `\"weak\"` for fewer than 8.",
      starter: `function passwordStrength(pw) {\n  \n}\n`,
      solution: `function passwordStrength(pw) {\n  if (pw.length >= 12) {\n    return "strong";\n  } else if (pw.length >= 8) {\n    return "okay";\n  } else {\n    return "weak";\n  }\n}`,
      exports: ["passwordStrength"],
      tests: [
        { name: "`\"blueberrypancake\"` (16 letters) is strong", run: (t, u) => t.equal(u.passwordStrength("blueberrypancake"), "strong") },
        { name: "`\"football\"` (8 letters) is okay", run: (t, u) => t.equal(u.passwordStrength("football"), "okay") },
        { name: "`\"hike\"` is weak", run: (t, u) => t.equal(u.passwordStrength("hike"), "weak") },
        { name: "Exactly 12 characters is strong", run: (t, u) => t.equal(u.passwordStrength("abcdefghijkl"), "strong") },
      ],
      hints: [
        "Check the biggest case first: `if (pw.length >= 12)`.",
        "Then `else if (pw.length >= 8)`, then `else`.",
      ],
      transfer: "Sign-up forms on real websites run checks just like this one, often right as you type.",
    },
    {
      id: "c3-quiz-downs",
      title: "Football 101: moving the chains",
      type: "quiz",
      minutes: 1,
      mission: "Answer one question about downs.",
      question: "It's **3rd and 4**. The running back gains **6 yards**. What's next?",
      options: [
        { text: "4th and 2", why: "That would be true if he gained only 2 yards. He gained 6, which is more than the 4 needed." },
        { text: "1st and 10", why: "Right! 6 yards is at least the 4 needed, so it's a first down and a fresh 10 yards to go." },
        { text: "3rd and 10", why: "The down never resets to 3rd. A first down resets it to 1st." },
        { text: "Turnover on downs", why: "That only happens when you fail on 4th down." },
      ],
      answer: 1,
      explain: "Your `isFirstDown()` and Chapter 4's `nextDown()` handle exactly this in Gridiron Drive.",
    },
  ],
});
