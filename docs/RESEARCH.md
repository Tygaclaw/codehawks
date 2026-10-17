# CodeHawks: Research Notes and Design Decisions

You asked for research on five things before building:

1. How football works (the rules).
2. How old arcade football games played.
3. How to learn JavaScript skills you can use outside football too.
4. How ADHD, autism, both together (AuDHD), and learning differences affect focus and learning.
5. Controller support.

Each section below has two parts: **what the research says** and **what the app does about it**.

---

## 1. Football rules (NFL, 2026 season)

### What the research says

- The field is 100 yards between the goal lines. Each end zone adds 10 more yards. The field is 53⅓ yards wide.
- The offense gets 4 tries (called **downs**) to move the ball 10 yards. If they make it, they get a new set of 4 downs (a **first down**). If they fail on 4th down, the other team gets the ball (**turnover on downs**).
- Points:
  - Touchdown: 6
  - Extra point kick after a touchdown: 1 (snapped from the 15-yard line, so it is a 33-yard kick)
  - Two-point conversion after a touchdown: 2 (one play from the 2-yard line)
  - Field goal: 3
  - Safety (the ball carrier is tackled in his own end zone): 2 for the defense
- Field goal distance = yards to the goal line + 10 (end zone depth) + 7 (where the holder kneels). So a kick from the 30-yard line is 47 yards.
- Kickoffs use the "dynamic kickoff" (made permanent in 2025). A touchback now puts the ball on the **35-yard line**.
- 2026 change: a team that is behind can try an onside kick at any time (not only in the 4th quarter), but it must tell the officials first.
- Overtime (regular season, since 2025): both teams get a possession, then it is sudden death. The period is 10 minutes.
- The clock stops at the **two-minute warning** near the end of each half.

### What the app does

- Gridiron Drive (the main game) uses real downs, distance, scoring, field goal distance, and touchbacks to the 35.
- Many lessons have you **code the real rules**: `pointsFor()`, `isFirstDown()`, `nextDown()`, `fieldGoalDistance()`, `yardLineLabel()`. You learn football and JavaScript at the same time.
- The game's overtime follows the "both teams get the ball" rule.
- The focus timer has a **two-minute warning** (see section 4).
- A **Football 101** page explains all of this in short cards.

---

## 2. Old arcade football games

### What the research says

| Game | What made it fun | What CodeHawks borrows |
|---|---|---|
| Mattel Electronic Football (1977) | Red LED dots. You are the bright dot. Dodge the dim defender dots in 3 lanes. A kick button for 4th down. | **LED Football '77** mini-game. It also teaches 2D grids (arrays inside arrays). |
| Atari Football (1978) | Players drawn as X's and O's. One of the first scrolling fields. A short 90-second game. | The scrolling field. Short, timed game modes. |
| 10-Yard Fight (1983) | No play menu: run, pitch, or throw deep. About 1 minute to score. Levels: high school, college, pro, playoffs, Super Bowl. | The **difficulty ladder** (High School to Championship) and the Quick Drive mode. |
| Tecmo Bowl (1987 arcade, 1989 NES) | 4 plays per team (usually 2 runs, 2 passes), chosen with the D-pad + A. One button snaps, you pick a receiver and throw. Mash buttons to break tackles. On 4th down: field goal, punt, or go for it. | **4 play cards**, button-mash tackle breaking, the 4th-down menu. |
| NFL Blitz (1997) | 7-on-7. No penalties. Very few menus, so you get to the action fast. A turbo button. | **7-on-7** teams, a **turbo** button, quick menus. |
| Retro Bowl (2020) | Pixel art. You aim passes ahead of receivers. The other team's drives are simulated. | Opponent drives are simulated so you always play offense. A lesson on **leading the receiver**. |

Note: I could not find any game called "Spunky Bowl." It may be Retro Bowl, which matches the description best.

### What the app does

- **Gridiron Drive**: Tecmo-style 7-on-7 game with 4 play cards, turbo, jukes, dives, tackle breaking, field goals, punts, two-point tries, a game clock, and the two-minute warning.
- **Field Goal Frenzy**: the classic kick meter (set the power, then the aim) with wind.
- **QB Challenge**: hit moving receivers in stride.
- **Juke Run**: a side-scrolling runner where the 4 downs are your lives, on a 60-second clock (the clock idea comes from 10-Yard Fight). Every down is a new play: after a tackle the defense lines up again, and you can read it during the pause. Touchdowns add time like an arcade "extend" (15 seconds, then less each time), so even a perfect run ends. Bot tests: a player who never dodges lasts about a minute, and a skilled one lasts about 3 minutes with 3 to 4 times the yards. Short games with a clear finish suit the "one more try" loop better than an endless run.
- **LED Football '77**: a tribute to the 1977 handheld.

---

## 3. Learning JavaScript skills you can use anywhere

### What the research says

- **Worked examples** help beginners. Seeing a solved example first lowers mental load. Labels that name each step ("subgoal labels") help even more (Morrison, Margulieux and Guzdial).
- Labels written in general terms ("store a value", "check a condition") transfer better to new problems than labels tied to one context (Catrambone).
- **Parsons problems** (put mixed-up lines of code in order) give about the same learning as writing code from scratch, in much less time (Ericson and others).
- Reading code and predicting what it does, and fixing broken code, are separate skills that need practice.

### What the app does

- Every new idea starts with a **worked example** with labeled steps.
- Every lesson has a **"Use it anywhere"** box that shows the same skill outside football (shopping carts, apps, websites).
- Every chapter has a **Cross-Training** lesson that uses the skill on a non-football problem.
- Lesson types rotate: write code, put lines in order, predict the output, fix the bug, quick quiz.
- The **Playbook** collects every concept as a card you can look back at later, for any future project.
- The **Practice Field** is where skills turn into your own projects: free coding with no checks, in plain JavaScript or as a real web page you can download and open anywhere. Every project starts from a working template (never a blank page, which is hard to start from with ADHD), including a canvas game and a controller tester.
- The curriculum covers real JavaScript, the same core topics as most beginner courses: values, variables, functions, conditions, objects, arrays, loops, classes, the DOM (web pages), timers, async code, JSON, and saving data.

---

## 4. ADHD, autism, AuDHD, and learning differences

### ADHD: what the research says

- Many clinicians describe ADHD motivation as **interest-based**: it runs on interest, novelty, challenge, urgency, and passion more than on "this is important" (William Dodson). This is a popular clinical framework. It is not proven brain science, but it matches many people's experience.
- People with ADHD often prefer **smaller, sooner rewards** over bigger, later ones. Studies find moderate effects (Cohen's d of about 0.5 to 0.7). Two leading explanations: rewards that are delayed "count less", and waiting itself feels bad (delay aversion).
- **Time blindness**: ADHD affects time perception, likely through working memory (Barkley). Making time visible (a visual timer) is a common strategy. Evidence for it is mostly practical, not from controlled trials.
- **Rejection sensitivity**: small corrections can feel like big rejections. Streaks that break can start a shame loop ("I missed a day, so why bother"). Research here is small and early.

### ADHD: what the app does

- **Interest**: football is in every lesson, the games, and the rules you code.
- **Fast rewards**: you get feedback on every Run. Most lessons take 2 to 5 minutes. Finishing a chapter unlocks something you can play right away.
- **Novelty**: lesson types rotate, and there are 5 different mini-games.
- **Challenge**: optional trophies and harder game levels.
- **Urgency without pressure**: an optional **Quarter Timer** (10 to 25 minutes) with a **two-minute warning**, then a halftime break. It never punishes you.
- **Starting is easy**: the Home page has one big **Continue** button. Your code is saved while you type.
- **Working memory help**: the mission for each lesson stays on screen while you code. Hints are always one click away.
- **Sideline Notes**: park a distracting thought in one click, then get back to the play.
- **Stuck helper**: if a lesson is taking a while, the app offers a hint, a 5-minute break, one quick game, or a skip ("punt it", and come back later).
- **Kind feedback**: no red X marks, no lost XP, no disappointed mascots. Failed checks say "Not quite yet" and explain what happened. A trophy rewards finishing a lesson after several tries (**Comeback Kid**).
- **Forgiving streaks**: **Bye Week** tokens protect your streak when you miss a day. You can hide streaks completely.

### Autism: what the research says

- The UK Government's accessibility design guidance for autistic users says:
  - Do: use simple colours, plain English, simple sentences and bullets, descriptive buttons, and simple, consistent layouts.
  - Don't: use bright contrasting colours, figures of speech and idioms, walls of text, vague buttons, or cluttered layouts.
- Building lessons around a person's strong interest (sometimes called a special interest) is linked with more participation and enjoyment (Rebecca Wood; Winter-Messiers). The studies are small but they point the same way.
- Many autistic people are sensitive to noise, light, and motion.
- Predictability helps: knowing what will happen, how long it takes, and when it will end.

### Autism: what the app does

- Every lesson uses the **same layout** in the same order: mission, notes, example, task, checks.
- Instructions use **plain, literal language**. Football words and code words have a tap-to-explain glossary.
- Chapter titles can be playful, but each one has a plain subtitle (for example, "Air It Out" has the subtitle "Physics: gravity, distance, angles, and leading the receiver").
- Buttons say what they do ("Run code", "Next lesson"), never "Click here".
- Every lesson shows a **time estimate**. The timer warns you **before** it ends.
- **Sensory controls**: sound on or off, crowd noise on or off, reduced motion, and celebrations set to Big, Small, or Off. Nothing flashes.
- Default colours are calm (navy and soft text). Bright green is used only for main actions and progress.

### AuDHD (autism and ADHD together): what the research says

- The needs can pull against each other: autism often prefers routine and sameness, and ADHD often craves novelty. Sensory sensitivity can sit next to a need for strong stimulation.
- A common strategy is routines with **built-in variety**: a familiar structure with new content inside. (This comes from clinical and lived-experience writing, not from trials.)

### AuDHD: what the app does

- **Same frame, new content**: the lesson structure never changes, but the football content, lesson types, and games keep changing.
- **You set the stimulation level**: celebrations, sound, motion, and timer are all your choice, and can change day to day.

### Dyslexia and other learning differences: what the research says

- The British Dyslexia Association style guide recommends: larger text, line spacing around 1.5, a cream or soft pastel background instead of bright white, left-aligned text, short paragraphs, and avoiding italics, underlines, and ALL CAPS for body text.
- The UK guidance for dyslexia also says: use pictures and diagrams, keep content short, let users change contrast, don't make users remember things from earlier pages, and don't rely on perfect spelling.
- Special "dyslexia fonts" such as OpenDyslexic did **not** improve reading speed or accuracy in a controlled study (Wery and Diliberto). Font choice is a personal preference.

### Dyslexia and other learning differences: what the app does

- Settings for text size, line spacing, letter spacing, font, and theme (including a cream "Day Game" theme and a high-contrast theme).
- Fonts are a **preference**, not a fix. The app offers several, and none is forced.
- **Read to me**: lesson notes can be read aloud (text-to-speech, built into the browser, free).
- Error messages catch spelling slips: "I can't find `touchdwon`. Did you mean `touchdown`?"
- The Playbook and glossary keep reminders one click away, so you never have to remember earlier pages.
- Math-heavy lessons (physics, angles) show the formula, a picture, and a worked example with real numbers.

---

## 5. Controller support

### What the research says

- Browsers support game controllers through the **Gamepad API**. The page reads the controller's state many times per second (`navigator.getGamepads()`).
- Most controllers use the "standard" layout: buttons 0 to 3 are the face buttons (bottom, right, left, top), 4 and 5 are bumpers, 6 and 7 are triggers, 8 is Select, 9 is Start, 12 to 15 are the D-pad. Axes 0 and 1 are the left stick.
- A controller that was plugged in before the page loaded stays hidden until you **press a button**. This is a privacy rule.
- Chrome (version 86+) and Firefox (version 91+) only allow controllers on secure pages. Local pages (`http://localhost`) count as secure.
- Rumble (`vibrationActuator.playEffect("dual-rumble")`) works in Chrome and Edge but not everywhere.

### What the app does

- Every game works with an Xbox, PlayStation, or Switch Pro controller, and with the keyboard.
- **The whole app works on a controller**, not just the games: the D-pad or stick moves between buttons, A selects, B goes back.
- On-screen button prompts change to match your controller (A/B/X/Y or Cross/Circle/Square/Triangle).
- Rumble on big hits (if your browser supports it, and you can turn it off).
- A "Press any button on your controller" message, because of the privacy rule above.
- `start.bat` runs a tiny local server so controllers always work (localhost is a secure page).

---

## Sources

Football rules
- NFL Football Operations, Dynamic Kickoff Rule Explainer: https://operations.nfl.com/updates/football-ops/new-nfl-kickoff-rule/
- CBS Sports, 2025 NFL rule changes: https://www.cbssports.com/nfl/news/five-new-nfl-rules-to-know-heading-into-week-1-of-preseason-here-are-the-biggest-changes-for-2025
- Los Angeles Rams, 2025 rule changes (overtime, touchback to the 35): https://www.therams.com/news/2025-nfl-rule-bylaw-resolution-changes-owners-approve-expanded-replay-alignment-of-regular-season-and-overtime-rules-permanent-dynamic-kickoff-with-touchbacks-to-the-35-yard-line
- Football Zebras, 2026 rule changes: https://www.footballzebras.com/2026/04/nfl-owners-approve-rule-changes-for-the-2026-season/
- CBS Sports, 2026 rule changes: https://www.cbssports.com/nfl/news/nfl-rule-changes-2026

Arcade games
- Tecmo Bowl (Wikipedia): https://en.wikipedia.org/wiki/Tecmo_Bowl
- Tecmo Bowl (Giant Bomb): https://giantbomb.com/tecmo-bowl/3030-11229/
- NFL Blitz 1997 (Wikipedia): https://en.wikipedia.org/wiki/NFL_Blitz_(1997_video_game)
- 10-Yard Fight (Giant Bomb): https://giantbomb.com/wiki/Games/10_Yard_Fight
- Atari Football (Wikipedia): https://en.wikipedia.org/wiki/Football_(video_game)
- Mattel Electronic Football (The Henry Ford): https://www.thehenryford.org/collections/explore/artifact/298503

Learning science
- Raspberry Pi Foundation, subgoal labels and cognitive load: https://www.raspberrypi.org/blog/research-seminar-cognitive-load-subgoal-labels/
- Parsons problems efficiency (Ericson, University of Michigan): https://deepblue.lib.umich.edu/handle/2027.42/174559

ADHD, autism, learning differences
- Neurodivergent Insights, interest-based nervous system: https://neurodivergentinsights.com/adhd-motivation/
- Delay aversion research (PMC): https://pmc.ncbi.nlm.nih.gov/articles/PMC2908283
- Time perception in ADHD, meta-analysis (Frontiers): https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2017.00122/pdf
- Rejection sensitivity in ADHD, qualitative study (PMC): https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12822938/
- UK Government, Dos and don'ts on designing for accessibility: https://accessibility.blog.gov.uk/2016/09/02/dos-and-donts-on-designing-for-accessibility/
- Special interests and academic learning (University of Groningen): https://research.rug.nl/en/publications/special-interests-and-inclusive-academic-learning-an-autistic-per/
- AuDHD overview (Praxis Psychologie Berlin): https://www.praxis-psychologie-berlin.de/wikiblog-english/articles/audhd-autism-and-adhd-a-complex-combination
- OpenDyslexic study, Wery and Diliberto (PMC): https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5629233/
- Dyslexia-friendly style guide (based on the BDA guide): https://ako.ac.nz/assets/Knowledge-centre/ALNACC-Resources/Dyslexia-resources/230907-Dyslexia-Friendly-Style-Guide.pdf

Controllers
- MDN, Using the Gamepad API: https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API
- MDN, GamepadHapticActuator.playEffect(): https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator/playEffect
- Mozilla Hacks, Securing the Gamepad API: https://hacks.mozilla.org/2020/07/securing-gamepad-api/

A caution: much of the writing on ADHD and autism design comes from clinicians, blogs, and lived experience rather than large studies. The app treats it as good starting advice and puts **you** in control with settings, so you can tune it to what actually works for your brain.
