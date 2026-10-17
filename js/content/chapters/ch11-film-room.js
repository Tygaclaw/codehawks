/* =========================================================
   Chapter 11: Film Room
   The DOM: change a real web page with JavaScript.
   These lessons run inside a small sandboxed web page.
   ========================================================= */
Curriculum.addChapter({
  id: "c11",
  number: 11,
  title: "Film Room",
  plain: "The DOM: change a real web page with JavaScript",
  skills: ["querySelector", "textContent", "events and listeners", "createElement", "classList", "form inputs", "keyboard events"],
  intro: `
    Everything so far ran without a web page. But JavaScript's most famous job is making **web pages** interactive.

    The browser turns a page into objects your code can read and change. That's the **DOM** (Document Object Model). In this chapter, each lesson has its own mini page, shown in the **Your page** tab. Click around in it after you run your code: it's a real page.
  `,
  lessons: [
    {
      id: "c11-select",
      title: "Find the scoreboard",
      type: "page",
      minutes: 4,
      mission: "Find the score on the page and change it to `7 - 3`.",
      notes: `
        A web page is made of [[element|elements]], like a heading or a paragraph. You can find one with:

        \`document.querySelector("#score")\`

        - \`#score\` means "the element with \`id="score"\`".
        - \`.textContent\` is the text inside it. Set it to change the page.
      `,
      example: { code: `const title = document.querySelector("#title");\ntitle.textContent = "Game Day!";`, caption: "Find it, then change its text." },
      html: `<h1 id="title">Scoreboard</h1>\n<p id="score" class="big">0 - 0</p>`,
      css: `.big { font-size: 40px; font-weight: 800; color: #ffd166; margin: 8px 0; }`,
      task: "Select the element with id `score` and set its `textContent` to `7 - 3`. Then look at **Your page**.",
      starter: `// Find the #score element, then change its text\n`,
      solution: `const score = document.querySelector("#score");\nscore.textContent = "7 - 3";`,
      exports: [],
      tests: [
        { name: "The score on the page says `7 - 3`", run: (t) => t.equal(document.querySelector("#score").textContent, "7 - 3") },
        { name: "The title is unchanged", run: (t) => t.equal(document.querySelector("#title").textContent, "Scoreboard") },
      ],
      hints: [
        "`const score = document.querySelector(\"#score\");`",
        "`score.textContent = \"7 - 3\";`",
      ],
      transfer: "Every live-updating page (scores, prices, chat, notifications) finds elements and changes their text this way.",
      card: {
        title: "querySelector and textContent",
        summary: "`document.querySelector(\"#id\")` finds an element. `.textContent = \"...\"` changes its text.",
        code: `document.querySelector("#score").textContent = "7 - 3";`,
        uses: ["live scores", "updating any page", "messages"],
      },
    },
    {
      id: "c11-click",
      title: "Make a touchdown button",
      type: "page",
      minutes: 5,
      mission: "Make the Touchdown button add 6 points every time it's clicked.",
      notes: `
        Pages react to [[event|events]], like clicks. An [[event listener]] is a function that runs when the event happens:

        \`button.addEventListener("click", () => { ... });\`

        Keep the score in a variable, change it in the listener, then show it on the page.
      `,
      example: { code: `let count = 0;\nconst btn = document.querySelector("#more");\nbtn.addEventListener("click", () => {\n  count += 1;\n  console.log(count);\n});`, caption: "The arrow function runs on every click." },
      html: `<p class="big">Score: <span id="score">0</span></p>\n<button id="td">Touchdown (+6)</button>`,
      css: `.big { font-size: 28px; font-weight: 800; }`,
      task: "When `#td` is clicked, add 6 to `score` and put the new score into `#score`. Run it, then click the button in **Your page**.",
      starter: `let score = 0;\nconst scoreEl = document.querySelector("#score");\nconst tdButton = document.querySelector("#td");\n\n// add a click listener here\n`,
      solution: `let score = 0;\nconst scoreEl = document.querySelector("#score");\nconst tdButton = document.querySelector("#td");\n\ntdButton.addEventListener("click", () => {\n  score += 6;\n  scoreEl.textContent = score;\n});`,
      exports: [],
      tests: [
        { name: "One click shows 6", run: (t) => { document.querySelector("#td").click(); t.equal(document.querySelector("#score").textContent, "6"); } },
        { name: "Two clicks show 12", run: (t) => { const b = document.querySelector("#td"); b.click(); b.click(); t.equal(document.querySelector("#score").textContent, "12"); } },
        { name: "Before any click, it still shows 0", run: (t) => t.equal(document.querySelector("#score").textContent, "0") },
      ],
      hints: [
        "`tdButton.addEventListener(\"click\", () => { ... });`",
        "Inside: `score += 6;` and `scoreEl.textContent = score;`",
      ],
      transfer: "Click listeners run every button on the web: Like, Add to cart, Send, Play.",
      card: {
        title: "Events and listeners",
        summary: "`el.addEventListener(\"click\", fn)` runs fn on every click.",
        code: `btn.addEventListener("click", () => {\n  score += 6;\n  scoreEl.textContent = score;\n});`,
        uses: ["buttons", "menus", "games in the browser"],
      },
    },
    {
      id: "c11-create",
      title: "Build the roster list",
      type: "page",
      minutes: 5,
      mission: "Add a list item to the page for every player in the array.",
      notes: `
        You can make **new** elements with code:

        1. \`const li = document.createElement("li");\` makes a list item.
        2. Set its text: \`li.textContent = "...";\`
        3. Put it on the page: \`list.append(li);\`

        Do that inside a loop, and you've turned **data** into a **page**. That's what most websites do.
      `,
      html: `<h2>Roster</h2>\n<ul id="roster"></ul>`,
      given: `const players = [\n  { name: "Sam", number: 12 },\n  { name: "Kai", number: 22 },\n  { name: "Jo", number: 88 },\n  { name: "Lee", number: 4 },\n];`,
      task: "For each player, add an `<li>` to `#roster` with text like `#12 Sam`.",
      starter: `// players already exists (4 players)\nconst list = document.querySelector("#roster");\n\nfor (const p of players) {\n  // make an li, set its text, append it\n}\n`,
      solution: "const list = document.querySelector(\"#roster\");\n\nfor (const p of players) {\n  const li = document.createElement(\"li\");\n  li.textContent = `#${p.number} ${p.name}`;\n  list.append(li);\n}",
      exports: [],
      tests: [
        { name: "There are 4 list items", run: (t) => t.equal(document.querySelectorAll("#roster li").length, 4) },
        { name: "The first one says `#12 Sam`", run: (t) => { const li = document.querySelector("#roster li"); t.ok(li, "No <li> found inside #roster."); t.equal(li.textContent, "#12 Sam"); } },
        { name: "The last one says `#4 Lee`", run: (t) => { const items = document.querySelectorAll("#roster li"); t.equal(items[items.length - 1] && items[items.length - 1].textContent, "#4 Lee"); } },
      ],
      hints: [
        "Inside the loop: `const li = document.createElement(\"li\");`",
        "Then `li.textContent = `#${p.number} ${p.name}`;` and `list.append(li);`",
      ],
      transfer: "Turning an array into page elements is how every feed, search results page, and shopping grid is built.",
      card: {
        title: "Creating elements",
        summary: "`document.createElement(\"li\")`, set its text, then `parent.append(el)`. Loop to build lists from data.",
        code: `const li = document.createElement("li");\nli.textContent = "#12 Sam";\nlist.append(li);`,
        uses: ["lists from data", "feeds", "tables"],
      },
    },
    {
      id: "c11-classlist",
      title: "Highlight the leader",
      type: "page",
      minutes: 5,
      mission: "Write `highlightLeader(home, away)` that highlights whichever team is winning.",
      notes: `
        Styles live in CSS **classes**. With JavaScript, you can turn classes on and off:

        - \`el.classList.add("leader")\`
        - \`el.classList.remove("leader")\`

        This page's CSS makes \`.leader\` green and bold, so adding the class changes how it looks.
      `,
      html: `<div id="home" class="team">HWK <span>24</span></div>\n<div id="away" class="team">IRN <span>17</span></div>`,
      css: `.team { font-size: 26px; padding: 6px 10px; border-radius: 8px; margin: 6px 0; }\n.leader { color: #69be28; font-weight: 800; background: rgba(105, 190, 40, 0.15); }`,
      task: "Write `highlightLeader(home, away)`:\n- If `home > away`, add `leader` to `#home` and remove it from `#away`.\n- If `away > home`, do the opposite.\n- If they're tied, remove it from both.\n\nThen call `highlightLeader(24, 17);`",
      starter: `function highlightLeader(home, away) {\n  const homeEl = document.querySelector("#home");\n  const awayEl = document.querySelector("#away");\n  // add or remove the "leader" class\n}\n\nhighlightLeader(24, 17);\n`,
      solution: `function highlightLeader(home, away) {\n  const homeEl = document.querySelector("#home");\n  const awayEl = document.querySelector("#away");\n  homeEl.classList.remove("leader");\n  awayEl.classList.remove("leader");\n  if (home > away) homeEl.classList.add("leader");\n  else if (away > home) awayEl.classList.add("leader");\n}\n\nhighlightLeader(24, 17);`,
      exports: ["highlightLeader"],
      tests: [
        { name: "24 to 17: home is highlighted", run: (t) => { t.ok(document.querySelector("#home").classList.contains("leader"), "#home should have the leader class."); t.ok(!document.querySelector("#away").classList.contains("leader"), "#away should not."); } },
        { name: "10 to 20: away is highlighted instead", run: (t, u) => { u.highlightLeader(10, 20); t.ok(document.querySelector("#away").classList.contains("leader")); t.ok(!document.querySelector("#home").classList.contains("leader"), "Remove leader from #home when away leads."); } },
        { name: "A tie: nobody is highlighted", run: (t, u) => { u.highlightLeader(14, 14); t.ok(!document.querySelector("#home").classList.contains("leader") && !document.querySelector("#away").classList.contains("leader"), "On a tie, remove leader from both."); } },
      ],
      hints: [
        "A simple plan: first remove `leader` from both. Then add it to the winner (if there is one).",
        "`if (home > away) homeEl.classList.add(\"leader\"); else if (away > home) awayEl.classList.add(\"leader\");`",
      ],
      transfer: "classList powers dark mode toggles, \"selected\" tabs, error highlights on forms, and open/closed menus.",
      card: {
        title: "classList",
        summary: "Change an element's look by adding or removing CSS classes.",
        code: `el.classList.add("leader");\nel.classList.remove("leader");\nel.classList.toggle("open");`,
        uses: ["themes", "selected states", "form errors"],
      },
    },
    {
      id: "c11-input",
      title: "Welcome a new player",
      type: "page",
      minutes: 5,
      mission: "Read a name from a text box and show a welcome message.",
      notes: `
        Form fields have a \`.value\`: the text the user typed. \`.trim()\` removes extra spaces at the start and end.

        Always handle the empty case: users click buttons before typing all the time.
      `,
      html: `<label>Name: <input id="name" placeholder="Your name"></label>\n<button id="save">Join the team</button>\n<p id="greeting"></p>`,
      task: "When `#save` is clicked:\n- read `#name`'s value and trim it\n- if it's empty, show `Please enter a name.` in `#greeting`\n- otherwise show `Welcome to the team, NAME!`",
      starter: `const input = document.querySelector("#name");\nconst button = document.querySelector("#save");\nconst greeting = document.querySelector("#greeting");\n\nbutton.addEventListener("click", () => {\n  \n});\n`,
      solution: "const input = document.querySelector(\"#name\");\nconst button = document.querySelector(\"#save\");\nconst greeting = document.querySelector(\"#greeting\");\n\nbutton.addEventListener(\"click\", () => {\n  const name = input.value.trim();\n  if (name === \"\") {\n    greeting.textContent = \"Please enter a name.\";\n  } else {\n    greeting.textContent = `Welcome to the team, ${name}!`;\n  }\n});",
      exports: [],
      tests: [
        { name: "Typing Kai and clicking shows the welcome", run: (t) => { document.querySelector("#name").value = "Kai"; document.querySelector("#save").click(); t.equal(document.querySelector("#greeting").textContent, "Welcome to the team, Kai!"); } },
        { name: "Extra spaces are trimmed", run: (t) => { document.querySelector("#name").value = "  Jo  "; document.querySelector("#save").click(); t.equal(document.querySelector("#greeting").textContent, "Welcome to the team, Jo!"); } },
        { name: "An empty box asks for a name", run: (t) => { document.querySelector("#name").value = "   "; document.querySelector("#save").click(); t.equal(document.querySelector("#greeting").textContent, "Please enter a name."); } },
      ],
      hints: [
        "Inside the listener: `const name = input.value.trim();`",
        "Then `if (name === \"\") { ... } else { greeting.textContent = `Welcome to the team, ${name}!`; }`",
      ],
      transfer: "Reading and checking input is the heart of every sign-up form, search box, and chat app.",
      card: {
        title: "Reading form inputs",
        summary: "`input.value` is what the user typed. `.trim()` removes extra spaces. Handle the empty case.",
        code: `const name = input.value.trim();\nif (name === "") { /* ask again */ }`,
        uses: ["forms", "search boxes", "settings"],
      },
    },
    {
      id: "c11-keyboard",
      title: "Keyboard controls on a page",
      type: "page",
      minutes: 5,
      mission: "Count yards with the right arrow key, like the controls in a browser game.",
      notes: `
        Keys fire \`keydown\` events. Listen on the whole \`document\`, then check which key it was with \`event.key\`:

        - \`"ArrowRight"\`, \`"ArrowLeft"\`, \`"ArrowUp"\`, \`"ArrowDown"\`
        - letters are just themselves: \`"a"\`, \`"k"\`
        - the space bar is \`" "\`

        This is how the games in CodeHawks read your keyboard.
      `,
      html: `<p class="big">Yards: <span id="yards">0</span></p>\n<p class="hint">Click here, then press the right arrow key.</p>`,
      css: `.big { font-size: 28px; font-weight: 800; }\n.hint { color: #a9b8c9; }`,
      task: "Listen for `keydown` on `document`. When the key is `ArrowRight`, add 1 to `yards` and show it in `#yards`. Other keys do nothing.",
      starter: `let yards = 0;\nconst yardsEl = document.querySelector("#yards");\n\ndocument.addEventListener("keydown", (event) => {\n  \n});\n`,
      solution: `let yards = 0;\nconst yardsEl = document.querySelector("#yards");\n\ndocument.addEventListener("keydown", (event) => {\n  if (event.key === "ArrowRight") {\n    yards += 1;\n    yardsEl.textContent = yards;\n  }\n});`,
      exports: [],
      tests: [
        { name: "Three right-arrow presses show 3", run: (t) => { for (let i = 0; i < 3; i++) document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" })); t.equal(document.querySelector("#yards").textContent, "3"); } },
        { name: "Other keys don't count", run: (t) => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" })); document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" })); t.equal(document.querySelector("#yards").textContent, "0"); } },
      ],
      hints: [
        "Inside the listener: `if (event.key === \"ArrowRight\") { ... }`",
        "Inside the if: `yards += 1;` and `yardsEl.textContent = yards;`",
      ],
      transfer: "Keyboard shortcuts in apps (Ctrl+S, J/K to move through emails) and every browser game use keydown listeners.",
      card: {
        title: "Keyboard events",
        summary: "`document.addEventListener(\"keydown\", (e) => ...)`. Check `e.key`, like \"ArrowRight\".",
        code: `document.addEventListener("keydown", (e) => {\n  if (e.key === "ArrowRight") moveRight();\n});`,
        uses: ["shortcuts", "browser games", "accessibility"],
      },
    },
    {
      id: "c11-cross-todo",
      title: "Cross-Training: a to-do list",
      type: "page",
      cross: true,
      minutes: 6,
      mission: "Build the classic first web app: a to-do list.",
      notes: `
        Everything from this chapter in one small app: read an input, react to a click, create elements, and clear the box for the next item.
      `,
      html: `<input id="item" placeholder="Something to do">\n<button id="add">Add</button>\n<ul id="list"></ul>`,
      task: "When `#add` is clicked:\n- read and trim `#item`'s value\n- if it's empty, do nothing\n- otherwise add an `<li>` with that text to `#list`, and clear the input",
      starter: `const input = document.querySelector("#item");\nconst addButton = document.querySelector("#add");\nconst list = document.querySelector("#list");\n\naddButton.addEventListener("click", () => {\n  \n});\n`,
      solution: `const input = document.querySelector("#item");\nconst addButton = document.querySelector("#add");\nconst list = document.querySelector("#list");\n\naddButton.addEventListener("click", () => {\n  const text = input.value.trim();\n  if (text === "") return;\n  const li = document.createElement("li");\n  li.textContent = text;\n  list.append(li);\n  input.value = "";\n});`,
      exports: [],
      tests: [
        { name: "Adding two items makes two list items", run: (t) => { const i = document.querySelector("#item"); const b = document.querySelector("#add"); i.value = "Watch film"; b.click(); i.value = "Practice"; b.click(); const items = document.querySelectorAll("#list li"); t.equal(items.length, 2); t.equal(items[0].textContent, "Watch film"); } },
        { name: "The box is cleared after adding", run: (t) => { const i = document.querySelector("#item"); i.value = "Stretch"; document.querySelector("#add").click(); t.equal(i.value, ""); } },
        { name: "Empty items are ignored", run: (t) => { document.querySelector("#item").value = "  "; document.querySelector("#add").click(); t.equal(document.querySelectorAll("#list li").length, 0); } },
      ],
      hints: [
        "Start the listener with `const text = input.value.trim();` and `if (text === \"\") return;`",
        "Create the li, set `li.textContent = text;`, append it, then `input.value = \"\";`",
      ],
      transfer: "A to-do list is the \"hello world\" of web apps. You can now build one from scratch, which means you can build many other small apps too.",
    },
  ],
});
