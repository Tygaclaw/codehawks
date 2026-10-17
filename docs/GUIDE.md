# CodeHawks: the step-by-step guide

This guide walks you through CodeHawks one step at a time: how to open it, what every tab does, and how to use it. Each part is short, so read one part, try it, then come back for the next.

**Contents**
1. [Open CodeHawks](#1-open-codehawks)
2. [First-time setup](#2-first-time-setup-about-1-minute)
3. [Connect your controller](#3-connect-your-controller)
4. [How the screen is laid out](#4-how-the-screen-is-laid-out)
5. [Every tab, one by one](#5-every-tab-one-by-one)
6. [Focus tools](#6-focus-tools)
7. [Your first session: a 20-minute tour](#7-your-first-session-a-20-minute-tour)
8. [Your progress and GitHub](#8-your-progress-and-github)
9. [If something goes wrong](#9-if-something-goes-wrong)

---

## 1. Open CodeHawks

1. Open the **CodeHawks folder** in File Explorer (`E:\boot.dev clone`).
2. Double-click **`start.bat`**.
3. A small black window opens, then your browser opens CodeHawks at **http://127.0.0.1:1212**.
4. **Keep the black window open** while you use CodeHawks. It runs a tiny web server on your own computer.
5. When you're done, close the black window.

Good to know:
- Use **Chrome** or **Edge**. Bookmark the page so it's easy to find.
- Double-clicking `start.bat` again is fine. If CodeHawks is already running, it just opens the same page again.
- Always use the same address (`http://127.0.0.1:1212`). Your browser saves your progress separately for each address.
- If Windows asks whether Node.js can use the network, you can choose **Cancel**. CodeHawks only talks to your own computer.

---

## 2. First-time setup (about 1 minute)

The first time you open CodeHawks, a short setup appears. Everything is optional, and you can change all of it later in **Settings**. Press **Skip setup** to jump straight in.

1. **Welcome**: press **Let's go**.
2. **Name your team**: type your name, a team name, a 3-letter scoreboard name, and pick your team colors. This is the team you'll code and play as.
3. **Make it comfortable**: pick a **Theme** (Night, Day with a cream background, Calm, or High contrast), the **Text size**, how big **Celebrations** are, and whether **Sound effects** are on.
4. **Ready for kickoff**: pick a **Daily goal** (one lesson a day is a real streak), then press **Start Lesson 1**.

---

## 3. Connect your controller

Xbox, PlayStation, and Switch Pro controllers all work, over USB or Bluetooth.

1. Plug the controller in, or pair it.
2. **Press any button.** Browsers hide controllers until you press one (it protects your privacy).
3. The **controller icon** at the top right turns green. Click it to see what each button does.

**Anywhere in the app**

| Button | What it does |
|---|---|
| D-pad or left stick | Move between buttons |
| A | Select |
| B | Back |
| LB / RB | Switch sections (Home, Learn, Play...) |
| Start (Menu) | Jump to the main menu, or pause a game |
| Right stick | Scroll |

The controller can't type, so **write code with the keyboard**, and use the controller for menus and games.

Button letters match your controller automatically. To change them, or to test buttons, rumble, and stick drift, go to **Settings, Controller**.

---

## 4. How the screen is laid out

**The top bar**, from left to right:
- **CodeHawks logo**: goes to Home.
- **Your level**: your level number and XP. You earn XP by finishing lessons.
- **Streak and daily goal**: how many days in a row you've coded, and today's lessons.
- **Start a quarter**: the focus timer (see [Focus tools](#6-focus-tools)).
- **Focus mode**: hides the menus so only the lesson shows. Press it again to bring them back.
- **Pencil**: Sideline Notes, a place to park distracting thoughts (shortcut: **Alt+N**).
- **Controller icon**: green when a controller is connected.

**The menu** is on the left on a wide screen, and along the bottom on a narrow one. It has the 8 tabs below.

---

## 5. Every tab, one by one

### Home

Your starting point every day. It shows:
- **Up next**: the next lesson, with a big **Continue** button. When you don't know what to do, press it.
- **Today**: your daily goal, your streak, and the last 7 days. **Bye Week tokens** protect your streak if you miss a day.
- **Your Build**: how much of Gridiron Drive now runs on your code.
- **Come back to**: lessons you skipped. No rush.
- **Today's highlights**: what you finished today.
- **Arcade**: the next game you'll unlock.
- **Chapter progress**: how far you are in the current chapter.

### Learn

All 12 chapters, from **Chapter 1: Kickoff** to **Chapter 12: Two-Minute Drill**.
1. Press a chapter to see its lessons.
2. Each lesson shows a time estimate. Most take 2 to 5 minutes.
3. Look for two badges:
   - **Powers your game**: your code from this lesson runs part of Gridiron Drive.
   - **Cross-Training**: the same skill used outside football (receipts, passwords, weather apps).
4. Press **Start**, **Continue**, or **Review** on a lesson.

You can start any chapter, even out of order.

### A lesson, step by step

Every lesson uses the same layout, so you always know where things are.

1. **Read the MISSION** at the top. It stays on screen the whole time.
2. **Read Coach's notes** and the **Example**. Press **Read to me** to hear the lesson out loud.
3. **Read Your task.** It says exactly what to write.
4. **Type your code** in the editor on the right. It saves as you type.
5. **Press Run code** (or **Ctrl+Enter**). You can run as many times as you like.
   - The **Checks** tab shows which checks pass.
   - The **Console** tab shows anything you print with `console.log()`.
6. **Stuck?** Press **Show a hint**. Hints are free, and using them is smart, not a penalty. If you're still stuck, press **Show one solution**.
7. When every check passes, you see **MISSION COMPLETE ✓** and earn XP. Press **Next lesson**.

Other things you can do:
- **Skip for now** saves the lesson to your Come Back list.
- **Reset** puts the starter code back. Press **Ctrl+Z** right after to undo it.
- Press any **underlined word** to see what it means.
- In the editor, **Tab** indents. To leave the editor with the keyboard, press **Esc**, then **Tab**.

**Lesson types** rotate so it never gets stale: write code, **Fix the fumble** (find the bug), put lines in order, predict the output, quick quizzes, build a web page, and **play what you built** (a mission inside a game; it completes by itself when you do it).

### Practice Field

Your own coding space: **no checks, no rules**. It's where you practice making your own things.

1. Press **New project** and pick a starter. Every starter already works.
   - **Scratchpad**: plain JavaScript.
   - **Drive stats calculator**: arrays and functions.
   - **Scoreboard web page**: HTML, CSS, and JavaScript with buttons.
   - **Canvas game: run the ball**: your own game with a game loop, arrow keys, and a defender.
   - **Controller tester**: reads your controller the same way CodeHawks does.
2. Press **Run** to see it work. Then change something small and run it again.
3. Switch between the **JavaScript**, **HTML**, and **CSS** tabs to edit each part.
4. See the result in the **Page** tab (web projects) or the **Console** tab.
5. To use the keyboard or controller inside your page, click inside it. On a controller, press **View/Back** to leave your page.

The buttons at the top:
- **Rename**: renames the project.
- **Download**: saves a web project as a real `.html` file you can open in any browser or share.
- **Delete**: deletes the project. Download it first if you might want it later.

Projects save as you type.

### Play (the Arcade)

Five games. They unlock as you learn:

| Game | What it is | How to unlock it |
|---|---|---|
| **Gridiron Drive** | 7-on-7 football, like Tecmo Bowl. Your lesson code runs it. | Open from the start |
| **LED Football '77** | Dodge the red dots, like the 1977 handheld game | Finish your first lesson |
| **Field Goal Frenzy** | The kick meter: press once for power, once for aim | Finish Chapter 1 |
| **Juke Run** | A side-scroller on a 60-second clock. Your 4 downs are your lives. | Finish Chapter 3 |
| **QB Challenge** | Throw to moving receivers. Aim where they're going. | Finish Chapter 5 |

Press **Full screen** above any game to play on a TV.

**Your Build** (on the Play page) lists the 20 game systems in Gridiron Drive: scoring, downs, running, passing, the defense, the clock, and more. Each one runs on the coach's code until you pass its lesson, and then it runs on **your** code. You can switch any system back to the coach's version to compare. If your code ever breaks during a game, the coach covers for it and tells you what happened, so the game never crashes.

**Starting Gridiron Drive**
1. **Code**: pick **Your Build** (your code) or **Coach's Build**.
2. **Mode**:
   - **Quick Drive**: score a touchdown before time runs out.
   - **2-Min Drill**: you're down by 4 with 2:00 left. Win it!
   - **Full Game**: 4 short quarters against a full opponent.
3. **Level**: High School, College, Pro, Playoffs, or Championship.
4. Press **Kick off!** (Press **How to play** first if you want the rules.)

**Gridiron Drive controls**

| Button | What it does |
|---|---|
| A / B / X / Y | Pick one of the 4 plays |
| A | Hike the ball |
| The button over a receiver | Throw to him |
| B (as QB) | Throw it away |
| Right trigger (hold) | Turbo |
| A (while running) | Juke |
| Y (while running) | Dive |
| Mash A | Break a tackle |
| LB / RB on 4th down | Punt / field goal |
| Start | Pause |

Keyboard works too: arrows or WASD to move, Space or K = A, L = B, J = X, I = Y, Shift = turbo, Esc = pause.

### Playbook

Every idea you learn becomes a **card**: what it is, what the code looks like, and where else it's used. Think of it as your cheat sheet for future projects.
- Type in the search box to find a card (try "loops").
- Turn on **Show locked cards** to see what's coming.
- Press **Review the lesson** on a card to go back to where you learned it.

### Football 101

The real NFL rules in short cards: downs, scoring, penalties, overtime, and more.
- Use **Jump to a topic** to go straight to one.
- The **Glossary** explains football words and code words. Search it, or filter by Football or Code.

### Trophies

Your **Trophy Case**: your level, your XP, all the level names, your season stats, and every trophy you've earned. Trophies come from lessons, games, and habits.

### Settings

Change anything here, any time. Changes apply right away.
- **Reading and look**: theme, text size, line spacing, letter spacing, reading font, code text size.
- **Motion and celebrations**: turn animations and screen shake down or off, and choose how big celebrations are.
- **Sound**: sound effects, volume, crowd noise, menu clicks.
- **Read aloud**: pick the voice and speed.
- **Focus and habits**: the timer's length, the halftime break, your daily goal, and whether streaks show. You can also turn off the stuck helper or focus mode.
- **Code editor**: whether typing `(` also adds `)` automatically.
- **Controller**: status, a live button tester, button labels, vibration, stick dead zone (raise it if your player drifts), and **Test rumble**.
- **Your team**: your name, team name, and colors.
- **Your data**: **Download backup**, **Restore a backup**, **Start over**, and the lesson self-test.

---

## 6. Focus tools

- **Quarter Timer**: press **Start a quarter** for a 15-minute focus timer. You get a gentle two-minute warning, then a 5-minute **halftime** break. Stop it any time. Change the lengths in Settings.
- **Sideline Notes** (**Alt+N** or the pencil): when a distracting thought pops up, type it, press **Enter**, and get back to the play. Your notes wait for you.
- **Focus mode**: hides the menus so only the lesson is on screen.
- **Stuck helper**: if a lesson takes a while, it offers a hint, a short game, or a skip. Taking a while is normal. It means you're learning.
- **Bye Week tokens**: protect your streak when you miss a day. Or turn streaks off in Settings if they feel stressful.

---

## 7. Your first session: a 20-minute tour

1. Open CodeHawks and do the setup (part 2).
2. Connect your controller and press any button (part 3).
3. Do **Lesson 1**. Finishing it unlocks **LED Football '77**.
4. Go to **Play** and play a round of **LED Football '77** with your controller.
5. Play **Gridiron Drive**: Quick Drive, High School level.
6. Open **Practice Field**, press **New project**, pick **Canvas game: run the ball**, and press **Run**. Click the field and use the arrow keys.
7. Open **Settings, Controller** and try the button tester.
8. Tell Claude what you'd like to change. (See part 8.)

---

## 8. Your progress and GitHub

**Your progress** (XP, lessons, Practice Field projects) is saved in your browser automatically. Download a backup now and then: **Settings, Your data, Download backup**.

**The CodeHawks code** is saved on GitHub, privately: **https://github.com/Tygaclaw/codehawks**. Only you can see it.

**Making changes:** tell Claude what you want. Claude makes the change, tests it, and once it works, saves it to git and uploads it to GitHub automatically. You don't need to run any commands.

---

## 9. If something goes wrong

- **The page won't load**: make sure the black `start.bat` window is still open. If you closed it, double-click `start.bat` again.
- **My progress is gone**: check the address bar. It should say `127.0.0.1:1212`, in the same browser you used before.
- **My controller doesn't work**: press a button on it, use Chrome or Edge, and check **Settings, Controller**.
- **Something looks broken**: tell Claude what you did and what you saw. A screenshot helps.
