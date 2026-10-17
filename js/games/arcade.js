/* =========================================================
   arcade.js: the list of games and how each one unlocks.
   Rewards come early on purpose: LED Football '77 unlocks
   after your very first lesson.
   ========================================================= */
const Arcade = (() => {
  const GAMES = [
    {
      id: "drive", title: "Gridiron Drive",
      tagline: "Tecmo-style 7-on-7. Pick a play, hike, and go. Your lesson code runs this game.",
      module: () => DriveGame, unlock: null, unlockText: "Always open",
      formatBest: (n) => `${n} pts`,
    },
    {
      id: "led77", title: "LED Football '77",
      tagline: "Dodge the red dots. A tribute to the 1977 handheld football games.",
      module: () => Led77Game, unlock: { lessons: 1 }, unlockText: "Finish your first lesson",
      formatBest: (n) => `${n} pts`,
    },
    {
      id: "fieldgoal", title: "Field Goal Frenzy",
      tagline: "The two-press kick meter. Every make moves you 5 yards back.",
      module: () => FieldGoalGame, unlock: { chapter: "c1" }, unlockText: "Finish Chapter 1",
      formatBest: (n) => `${n} yds`,
    },
    {
      id: "jukerun", title: "Juke Run",
      tagline: "Side-scrolling runner on a 60-second clock. Your 4 downs are your lives.",
      module: () => JukeRunGame, unlock: { chapter: "c3" }, unlockText: "Finish Chapter 3",
      formatBest: (n) => `${n} yds`,
    },
    {
      id: "qb", title: "QB Challenge",
      tagline: "Hit moving receivers in stride. Aim where they're going.",
      module: () => QBChallengeGame, unlock: { chapter: "c5" }, unlockText: "Finish Chapter 5",
      formatBest: (n) => `${n} pts`,
    },
  ];

  function isUnlocked(g) {
    if (!g || !g.unlock) return true;
    if (g.unlock.lessons) return Store.get().stats.lessonsDone >= g.unlock.lessons;
    if (g.unlock.chapter) return Curriculum.isChapterDone(g.unlock.chapter);
    return true;
  }

  return {
    games: () => GAMES,
    get: (id) => GAMES.find((g) => g.id === id) || null,
    isUnlocked,
  };
})();
