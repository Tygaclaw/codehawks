# CodeHawks

**Learn to code. Build the game. Play what you built.**

CodeHawks is your own boot.dev-style coding school with an arcade football game inside. You learn real JavaScript in short lessons. Many lessons build a piece of **Gridiron Drive**, a Tecmo Bowl-style football game, and when your code passes, **your code runs the game**. Then you play it with a controller.

It's 100% free, runs on your computer, and needs no internet.

**New here?** The [step-by-step guide](docs/GUIDE.md) walks you through opening CodeHawks, connecting your controller, and every tab.

---

## Start it

1. Double-click **`start.bat`**.
2. Your browser opens CodeHawks at `http://127.0.0.1:1212`.
3. Keep the small black window open while you use it. Close it when you're done.

Use **Chrome** or **Edge**. (`start.bat` uses Node.js, which is already installed on this PC. If Node is ever missing it tries Python, and if both are missing it opens the file directly.)

**Other way:** double-click `index.html`. This works in Chrome and Edge, but your progress is saved separately from the `start.bat` version, and controllers are most reliable with `start.bat`. Pick one way and stick with it. (You can move progress between them with **Settings, Your data, Download backup / Restore a backup**.)

---

## Using a controller

Xbox, PlayStation, and Switch Pro controllers all work (USB or Bluetooth).

1. Plug it in or pair it.
2. **Press any button.** Browsers hide controllers until you press one, to protect your privacy.
3. The controller icon at the top turns green.

**Anywhere in the app**

| Button | What it does |
|---|---|
| D-pad or left stick | Move between buttons |
| A | Select |
| B | Back |
| LB / RB | Switch sections (Home, Learn, Play...) |
| Start (Menu) | Jump to the main menu, or pause a game |
| Right stick | Scroll |

**In Gridiron Drive**

| Button | What it does |
|---|---|
| A / B / X / Y | Pick one of the 4 plays (or move the highlight with the D-pad, then A) |
| A | Hike the ball |
| Button over a receiver | Throw to him |
| B (as QB) | Throw it away |
| Right trigger (hold) | Turbo |
| A (while running) | Juke |
| Y (while running) | Dive |
| Mash A | Break a tackle |
| LB / RB on 4th down | Punt / field goal |
| Start | Pause |

Press **Full screen** above any game to play on a TV. **Settings, Controller** has a live button tester, button labels (Xbox / PlayStation / Nintendo), vibration on/off, and a stick dead zone slider (raise it if your player drifts).

Keyboard works too: arrows or WASD to move, Space or K = A, L = B, J = X, I = Y, Shift = turbo, Esc = pause.

---

## What's inside

**Learn**: 12 chapters, 115 lessons. Most take 2 to 5 minutes.

| # | Chapter | You learn |
|---|---|---|
| 1 | Kickoff | console.log, numbers, strings, variables, math, template literals, reading errors |
| 2 | Play Calls | functions, parameters, return, arrow functions |
| 3 | Reading the Defense | booleans, if/else, else if, && and \|\|, switch, ternary |
| 4 | The Huddle | objects, methods, `this`, lookup tables, design your own player |
| 5 | Depth Chart | arrays, loops, map/filter, 2D arrays, while loops, modulo |
| 6 | On the Field | coordinates, velocity, delta time, vectors, the game loop |
| 7 | Air It Out | gravity, the distance formula, angles, leading the receiver |
| 8 | Contact | collisions, chasing AI, finding the closest, random chances |
| 9 | Game Day | state machines, the game clock, event handlers |
| 10 | Front Office | classes, inheritance, getters, sorting |
| 11 | Film Room | the DOM: real web pages, clicks, inputs, keyboard |
| 12 | Two-Minute Drill | JSON, localStorage, timers, Promises, async/await, fetch |

Lesson types rotate so it never gets stale: write code, fix the bug ("Fix the fumble"), put lines in order, predict the output, quick quizzes, build a web page, and "play what you built" missions. Every chapter has a **Cross-Training** lesson that uses the same skill outside football (receipts, passwords, weather apps, a to-do list), so the skills are yours for any project.

**Your Build**: Gridiron Drive has **20 game systems** (scoring, downs, the scoreboard, running, passing physics, the defense's AI, tackle breaking, the clock, and more). Each one runs on the coach's code until you pass the lesson for it. Then it runs on **your** code. The Play page shows which systems are yours, and you can switch any of them back to the coach's version to compare. If your code ever breaks during a game, the coach covers for it and tells you what happened. The game never crashes.

**Arcade**: five games.
- **Gridiron Drive**: 7-on-7 Tecmo-style football. Quick Drive, Two-Minute Drill, or a Full Game, with 5 levels from High School to Championship.
- **LED Football '77**: a tribute to the 1977 handheld (unlocks after your first lesson).
- **Field Goal Frenzy**: the classic kick meter (finish Chapter 1).
- **Juke Run**: a side-scroller with a 60-second clock, where your 4 downs are your lives (finish Chapter 3).
- **QB Challenge**: hit receivers in stride (finish Chapter 5).

**Practice Field**: a free coding space for your own projects, with no checks and no rules. Two kinds of project:
- **Console**: plain JavaScript, with the output in the Console.
- **Web page**: HTML, CSS, and JavaScript together, shown live. Press **Download** to save it as a real `.html` file you can open in any browser or share.

Every new project starts from a working template, so you never face a blank page: a scratchpad, a drive stats calculator, a scoreboard web page, **your own canvas football game** (game loop, arrow keys, a defender that chases you), and a **controller tester** that reads your gamepad the same way CodeHawks does. Projects save as you type.

**Playbook**: every concept you learn becomes a card: what it is, the code shape, and where else it's used. It's your cheat sheet for future projects.

**Football 101**: the real NFL rules (2026 season) in short cards, plus a glossary. Press any underlined word in a lesson to see what it means.

---

## Made for how your brain works

CodeHawks was designed from research on ADHD, autism, AuDHD, and learning differences. The full research and every decision it led to are in [docs/RESEARCH.md](docs/RESEARCH.md). The short version:

- **Fast rewards**: feedback on every Run, short lessons, games that unlock early.
- **One clear next step**: the big Continue button. Your code saves as you type.
- **The same layout every lesson**, with the mission always on screen.
- **Kind feedback**: no red X's, no lost XP. Hints and solutions are free.
- **Forgiving streaks**: Bye Week tokens protect your streak when you miss a day. Or hide streaks completely.
- **Quarter Timer**: an optional focus timer with a two-minute warning, then a halftime break.
- **Sideline Notes** (Alt+N): park a distracting thought, get back to the play.
- **Stuck helper**: if a lesson takes a while, it offers a hint, a break, a game, or a skip.
- **You control the stimulation**: themes (including a cream background and high contrast), text size, line and letter spacing, fonts, read-aloud, sound, motion, and celebrations.

---

## Your progress

Progress is saved in your browser automatically. It stays there until you clear your browser data, so download a backup now and then: **Settings, Your data, Download backup**.

---

## How CodeHawks is built

Everything is plain **HTML, CSS, and JavaScript**: no frameworks, no installs, no build step. You can open any file and read it. As you finish the chapters, more and more of this code will make sense, because it uses the same ideas the lessons teach.

```
index.html            the page that loads everything
start.bat             starts the local server and opens your browser
css/app.css           all the styles (themes are CSS variables)
js/lib/               small helpers (building elements, icons, Markdown)
js/core/              saving, settings, sound, controllers, progress, focus tools
js/code/              the code editor, the safe code runner, friendly error messages
js/content/           the lessons (chapters/), glossary, Football 101, trophies
js/games/             the game engine, the 5 games, and "slots" (Your Build)
js/views/             each screen (Home, Learn, Lesson, Practice Field, Play, ...)
tools/serve.js        the tiny web server (Node.js)
tools/check-lessons.js  tests every lesson automatically
docs/                 the step-by-step guide, research notes, and the lesson-writing guide
CLAUDE.md             notes for Claude, like saving every working change to GitHub
```

A few interesting pieces:
- **The code runner** (`js/code/runner.js`, `harness.js`) runs your code in a Web Worker, a separate thread, so a stuck loop can't freeze the app. A **loop guard** (`guard.js`) also stops runaway loops with a friendly message.
- **Friendly errors** (`friendly.js`) translate JavaScript's error messages into plain language, including "Did you mean...?" for typos.
- **Slots** (`js/games/slots.js`) connect your lesson code to Gridiron Drive.
- **The game loop** (`js/games/engine.js`) runs at a fixed 60 steps per second, so games play the same on any computer.

To test every lesson after changing them, run this (it checks everything except the web-page lessons, which need a browser):

```bash
node tools/check-lessons.js
```

For a complete check that includes the web-page lessons, open **Settings** in the app and choose **Run the lesson self-test** (or go to `#/selftest`). It takes about 15 seconds and doesn't change your progress.

To write your own lessons, see [docs/ADDING-LESSONS.md](docs/ADDING-LESSONS.md).

---

## Ideas for later

- Play defense in Gridiron Drive (your code picks the coverage).
- A season mode with standings, using your Chapter 10 classes.
- More play cards, or a play editor where you draw routes.
- A Python track. (The lessons are JavaScript today. A second language would need a new code runner, such as Pyodide, which runs Python in the browser.)

---

## Notes

- Team names in the games are made up, and no real NFL logos are used. Your team's colors default to navy, action green, and wolf grey.
- I couldn't find any football game called "Spunky Bowl". The closest match to what was described is **Retro Bowl**, which was part of the research.
