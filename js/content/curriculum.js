/* =========================================================
   curriculum.js: the list of chapters and lessons.

   Each chapter file calls Curriculum.addChapter({...}).
   See docs/ADDING-LESSONS.md for every field a lesson can use.
   ========================================================= */
const Curriculum = (() => {
  const chapters = [];
  const byId = new Map();
  let ordered = [];

  const DEFAULT_XP = { code: 20, debug: 20, order: 15, predict: 10, quiz: 10, page: 25, play: 15 };
  const TYPE_INFO = {
    code: { label: "Write code", icon: "code" },
    debug: { label: "Fix the fumble", icon: "bug" },
    order: { label: "Put plays in order", icon: "list" },
    predict: { label: "Predict the play", icon: "eye" },
    quiz: { label: "Quick quiz", icon: "quiz" },
    page: { label: "Build a web page", icon: "globe" },
    play: { label: "Play what you built", icon: "gamepad" },
  };

  function addChapter(ch) {
    ch.lessons.forEach((lesson, i) => {
      lesson.chapterId = ch.id;
      lesson.chapterNumber = ch.number;
      lesson.index = i;
      lesson.type = lesson.type || "code";
      if (lesson.xp === undefined) lesson.xp = DEFAULT_XP[lesson.type] || 15;
      if (lesson.minutes === undefined) lesson.minutes = lesson.type === "quiz" || lesson.type === "predict" ? 1 : 4;
      if (byId.has(lesson.id)) console.warn("[Curriculum] duplicate lesson id", lesson.id);
      byId.set(lesson.id, lesson);
    });
    chapters.push(ch);
    chapters.sort((a, b) => a.number - b.number);
    ordered = chapters.flatMap((c) => c.lessons);
  }

  const status = (id) => (Store.get().lessons[id] || {}).status || null;
  const isDone = (id) => status(id) === "done";

  function chapterProgress(chId) {
    const ch = chapter(chId);
    if (!ch) return { done: 0, total: 0, skipped: 0, pct: 0 };
    let done = 0, skipped = 0;
    for (const l of ch.lessons) {
      const s = status(l.id);
      if (s === "done") done++;
      else if (s === "skipped") skipped++;
    }
    return { done, total: ch.lessons.length, skipped, pct: ch.lessons.length ? done / ch.lessons.length : 0 };
  }

  function chapter(id) { return chapters.find((c) => c.id === id) || null; }
  function lesson(id) { return byId.get(id) || null; }
  function all() { return ordered; }

  function next(id) {
    const i = ordered.findIndex((l) => l.id === id);
    return i >= 0 && i < ordered.length - 1 ? ordered[i + 1] : null;
  }
  function prev(id) {
    const i = ordered.findIndex((l) => l.id === id);
    return i > 0 ? ordered[i - 1] : null;
  }

  /** The lesson the big "Continue" button should open. */
  function current() {
    const last = Store.get().lastLesson;
    if (last && byId.has(last) && !isDone(last)) return byId.get(last);
    const firstOpen = ordered.find((l) => !status(l.id));
    if (firstOpen) return firstOpen;
    return ordered.find((l) => status(l.id) === "skipped") || null;
  }

  function skippedList() { return ordered.filter((l) => status(l.id) === "skipped"); }
  function isChapterDone(chId) { const p = chapterProgress(chId); return p.total > 0 && p.done === p.total; }
  function doneCount() { return ordered.filter((l) => isDone(l.id)).length; }

  return {
    addChapter, chapters: () => chapters, chapter, lesson, all, next, prev, current,
    status, isDone, chapterProgress, isChapterDone, skippedList, doneCount, TYPE_INFO,
  };
})();
