/* =========================================================
   achievements.js: the Trophy Case.
   "check" trophies are tested after each lesson or game.
   Others are awarded directly by name (Progress.award).
   Trophies only ever add. Nothing is ever taken away.
   ========================================================= */
const Achievements = [
  // Learning
  { id: "first-snap", name: "First Snap", desc: "Finish your first lesson.", icon: "football", xp: 10, check: (s) => s.stats.lessonsDone >= 1 },
  { id: "hat-trick", name: "Hat Trick", desc: "Finish 3 lessons in one day.", icon: "bolt", xp: 15 },
  { id: "ten-plays", name: "Ten-Play Drive", desc: "Finish 10 lessons.", icon: "flag", xp: 20, check: (s) => s.stats.lessonsDone >= 10 },
  { id: "veteran", name: "Veteran Presence", desc: "Finish 30 lessons.", icon: "shield", xp: 30, check: (s) => s.stats.lessonsDone >= 30 },
  { id: "franchise", name: "Franchise Player", desc: "Finish 60 lessons.", icon: "star", xp: 50, check: (s) => s.stats.lessonsDone >= 60 },
  { id: "kickoff-done", name: "Kickoff Complete", desc: "Finish Chapter 1.", icon: "trophy", xp: 15, check: () => Curriculum.isChapterDone("c1") },
  { id: "halftime", name: "Halftime Adjustments", desc: "Finish Chapters 1 to 6.", icon: "trophy", xp: 40, check: () => ["c1", "c2", "c3", "c4", "c5", "c6"].every(Curriculum.isChapterDone) },
  { id: "final-whistle", name: "Final Whistle", desc: "Finish every chapter.", icon: "trophy", xp: 100, check: () => Curriculum.chapters().every((c) => Curriculum.isChapterDone(c.id)) },
  { id: "clean-pocket", name: "Clean Pocket", desc: "Pass a coding lesson on your first run.", icon: "check", xp: 10 },
  { id: "comeback-kid", name: "Comeback Kid", desc: "Finish a lesson after 3 or more tries. Sticking with it is a skill.", icon: "heart", xp: 15 },
  { id: "bug-squasher", name: "Bug Squasher", desc: "Finish 3 \"Fix the fumble\" lessons.", icon: "bug", xp: 15, check: () => Curriculum.all().filter((l) => l.type === "debug" && Curriculum.isDone(l.id)).length >= 3 },
  { id: "cross-trainer", name: "Cross-Trainer", desc: "Finish 3 Cross-Training lessons (skills outside football).", icon: "globe", xp: 15, check: () => Curriculum.all().filter((l) => l.cross && Curriculum.isDone(l.id)).length >= 3 },
  { id: "collector", name: "Playbook Collector", desc: "Unlock 15 Playbook cards.", icon: "playbook", xp: 15, check: () => typeof Playbook !== "undefined" && Playbook.unlockedCount() >= 15 },

  { id: "pro-day", name: "Pro Day", desc: "Run your own code in the Practice Field.", icon: "code", xp: 10 },
  { id: "ship-it", name: "Ship It", desc: "Download one of your Practice Field projects as a real file.", icon: "download", xp: 15 },

  // Your Build
  { id: "first-system", name: "Your Code, Your Game", desc: "Power your first game system with your own code.", icon: "code", xp: 15, check: () => typeof Slots !== "undefined" && Slots.mineCount() >= 1 },
  { id: "lineup", name: "Starting Lineup", desc: "Power 8 game systems with your code.", icon: "code", xp: 25, check: () => typeof Slots !== "undefined" && Slots.mineCount() >= 8 },
  { id: "built-different", name: "Built Different", desc: "Power every game system with your code.", icon: "sparkles", xp: 60, check: () => typeof Slots !== "undefined" && Slots.mineCount() >= Slots.total() },

  // Habits (kind ones)
  { id: "streak-3", name: "Three-Game Streak", desc: "Code on 3 days in a row.", icon: "flame", xp: 15, check: (s) => s.streak.best >= 3 },
  { id: "streak-7", name: "Week One in the Books", desc: "Code on 7 days in a row.", icon: "flame", xp: 30, check: (s) => s.streak.best >= 7 },
  { id: "rest", name: "Rest Is Training", desc: "A Bye Week token protected your streak. Rest counts.", icon: "shield", xp: 10 },
  { id: "game-plan", name: "Game Plan", desc: "Meet your daily goal.", icon: "target", xp: 10 },
  { id: "full-quarter", name: "Full Quarter", desc: "Finish a Quarter Timer focus session.", icon: "clock", xp: 10 },
  { id: "clear-head", name: "Clear Head", desc: "Park a thought in Sideline Notes.", icon: "note", xp: 5 },
  { id: "level-5", name: "Rotation Player", desc: "Reach level 5.", icon: "star", xp: 0, check: () => Progress.levelInfo(Store.get().xp).level >= 5 },
  { id: "level-10", name: "MVP", desc: "Reach level 10.", icon: "star", xp: 0, check: () => Progress.levelInfo(Store.get().xp).level >= 10 },

  // Arcade
  { id: "house-call", name: "House Call", desc: "Score a touchdown in Gridiron Drive.", icon: "football", xp: 10 },
  { id: "built-to-score", name: "Built to Score", desc: "Score a touchdown in Your Build with at least 5 of your systems on.", icon: "sparkles", xp: 25 },
  { id: "long-bomb", name: "Long Bomb", desc: "Complete a pass that gains 40+ yards.", icon: "bolt", xp: 15 },
  { id: "win-game", name: "W in the Books", desc: "Win a full game of Gridiron Drive.", icon: "trophy", xp: 25 },
  { id: "iron-leg", name: "Iron Leg", desc: "Make a field goal of 50+ yards.", icon: "target", xp: 15 },
  { id: "ankle-breaker", name: "Ankle Breaker", desc: "Gain 1,000+ yards in one Juke Run.", icon: "bolt", xp: 15 },
  { id: "dime", name: "Dime Dropper", desc: "Score 15+ points in one QB Challenge.", icon: "target", xp: 15 },
  { id: "retro-champ", name: "Retro Champ", desc: "Score a touchdown in LED Football '77.", icon: "football", xp: 10 },
];
