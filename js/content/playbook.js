/* =========================================================
   playbook.js: your coding cheat sheet.
   A lesson with a "card" adds a Playbook card when you
   finish it. Cards are written for future-you: what the
   idea is, the shape of the code, and where else it's used.
   ========================================================= */
const Playbook = (() => {
  function cards() {
    return Curriculum.all()
      .filter((l) => l.card)
      .map((l) => Object.assign({ id: l.id, lesson: l }, l.card));
  }

  function isUnlocked(id) { return Curriculum.isDone(id); }
  function unlockedCount() { return cards().filter((c) => isUnlocked(c.id)).length; }

  function unlock(id) {
    const lesson = Curriculum.lesson(id);
    if (!lesson || !lesson.card) return;
    setTimeout(() => UI.toast(`New Playbook card: ${lesson.card.title}`, { icon: "playbook", kind: "info" }), 1500);
    Bus.emit("playbook:unlock", id);
  }

  return { cards, isUnlocked, unlockedCount, unlock };
})();
