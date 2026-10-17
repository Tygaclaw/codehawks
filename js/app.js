/* =========================================================
   app.js: starts CodeHawks.
   Every other file defines a module. This one connects
   the routes (screens) and starts the app.
   ========================================================= */
(function boot() {
  Settings.apply();
  Progress.reconcile();

  Router.add("/welcome", OnboardingView.render);
  Router.add("/home", HomeView.render);
  Router.add("/learn", LearnView.render);
  Router.add("/learn/:id", LearnView.render);
  Router.add("/lesson/:id", LessonView.render);
  Router.add("/practice", PracticeView.render);
  Router.add("/play", PlayView.render);
  Router.add("/play/:id", PlayView.render);
  Router.add("/playbook", PlaybookView.render);
  Router.add("/football", FootballView.render);
  Router.add("/trophies", TrophyView.render);
  Router.add("/settings", SettingsView.render);
  Router.add("/selftest", SelfTestView.render);

  Shell.init();

  if (!Store.get().onboarded && !/^#\/welcome/.test(location.hash)) {
    history.replaceState(null, "", "#/welcome");
  }
  Router.start();
  QuarterTimer.resume();

  if (!Store.available) {
    const main = document.getElementById("main");
    main.prepend(U.h("div", { class: "banner", role: "status" }, Icons.el("warning", { size: 18 }),
      "This browser window can't save progress (it may be a private window). Download a backup in Settings to keep your work."));
  }
  Bus.on("store:unavailable", () => UI.toast("Saving stopped working in this browser. Download a backup in Settings.", { icon: "warning", kind: "warn", ms: 8000 }));

  setTimeout(() => Progress.checkAll(), 1500);

  // For curious coders: open the browser console (F12) and type CodeHawks.
  window.CodeHawks = { Store, Settings, Curriculum, Progress, Slots, Arcade, Pads, version: "1.0.0" };
})();
