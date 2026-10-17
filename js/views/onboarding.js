/* =========================================================
   onboarding.js: first-time setup. Short on purpose:
   4 small screens, and every one can be skipped.
   ========================================================= */
const OnboardingView = (() => {
  const { h } = U;

  function render(params, main) {
    let step = 0;
    const page = h("div", { class: "onboard" });
    main.append(page);

    const finish = (goLesson) => {
      Store.update((s) => { s.onboarded = true; }, { immediate: true });
      const first = Curriculum.all()[0];
      Router.go(goLesson && first ? "/lesson/" + first.id : "/home");
    };

    function steps(n) {
      return h("div", { class: "steps", "aria-label": `Step ${n + 1} of 4` }, [0, 1, 2, 3].map((i) => h("i", { class: i <= n ? "on" : "" })));
    }

    function nav(nextLabel = "Next", onNext = () => { step++; draw(); }) {
      return h("div", { class: "row mt-3" },
        step > 0 ? h("button", { class: "btn btn-ghost", type: "button", onclick: () => { step--; draw(); } }, Icons.el("arrowLeft", { size: 18 }), "Back") : null,
        h("div", { class: "grow" }),
        h("button", { class: "btn btn-ghost", type: "button", onclick: () => finish(false) }, "Skip setup"),
        h("button", { class: "btn btn-primary btn-big", type: "button", "data-pad-default": "", onclick: onNext }, nextLabel, Icons.el("arrowRight", { size: 18 })));
    }

    function draw() {
      U.clear(page);
      page.append(steps(step));
      if (step === 0) {
        page.append(
          h("p", { class: "eyebrow" }, "WELCOME"),
          h("h1", null, "Learn to code. Build the game. Play what you built."),
          MD.el(`
            - You'll learn **real JavaScript**, the language of the web, in short lessons (most take 2 to 5 minutes).
            - Many lessons build a piece of an **arcade football game**: scoring, the downs, running, passing, the defense.
            - When your code works, it **powers the game**, and you can play it right away, with a **controller** or the keyboard.
          `),
          h("div", { class: "callout football" }, Icons.el("clock"), MD.el("Setup takes about **1 minute**. You can skip it and change everything later in Settings.")),
          nav("Let's go"));
      } else if (step === 1) {
        const st = Store.get();
        const name = h("input", { class: "text-input", type: "text", value: st.profile.name, placeholder: "Your name (optional)", "aria-label": "Your name", maxlength: 24 });
        const team = h("input", { class: "text-input", type: "text", value: st.profile.team, placeholder: "Hawks", "aria-label": "Team name", maxlength: 16 });
        const abbr = h("input", { class: "text-input", type: "text", value: st.profile.abbr, placeholder: "HWK", "aria-label": "Team abbreviation, 3 letters", maxlength: 3, style: { width: "110px", textTransform: "uppercase" } });
        team.addEventListener("input", () => { abbr.value = team.value.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase(); });
        let colors = st.profile.colors;
        const choices = h("div", { class: "choice-grid", role: "radiogroup", "aria-label": "Team colors" },
          Object.entries(Teams.PRESETS).map(([key, t]) => {
            const b = h("button", {
              type: "button", class: "choice", role: "radio", "aria-checked": String(key === colors),
              onclick: () => { colors = key; U.$$(".choice", choices).forEach((c) => c.setAttribute("aria-checked", "false")); b.setAttribute("aria-checked", "true"); },
            }, h("div", { class: "swatch" }, h("i", { style: { background: t.primary } }), h("i", { style: { background: t.secondary } }), h("i", { style: { background: t.helmet } })), t.name);
            return b;
          }));
        page.append(
          h("h1", null, "Name your team"),
          h("p", { class: "muted" }, "This is the team you'll code and play as. Everything here is optional."),
          h("div", { class: "stack" },
            h("label", { class: "stack" }, h("span", { class: "label" }, "Your name"), name),
            h("div", { class: "row", style: { alignItems: "flex-end" } },
              h("label", { class: "stack grow" }, h("span", { class: "label" }, "Team name"), team),
              h("label", { class: "stack" }, h("span", { class: "label" }, "Scoreboard (3 letters)"), abbr)),
            h("div", { class: "label mt-1" }, "Team colors"),
            choices),
          nav("Next", () => {
            Store.update((s) => {
              s.profile.name = name.value.trim().slice(0, 24);
              s.profile.team = team.value.trim().slice(0, 16) || "Hawks";
              s.profile.abbr = (abbr.value.trim() || s.profile.team.slice(0, 3)).toUpperCase().slice(0, 3);
              s.profile.colors = colors;
            });
            step++;
            draw();
          }));
      } else if (step === 2) {
        const sample = h("div", { class: "sample-text" }, MD.el("**Sample text.** A touchdown is worth 6 points. `let score = 6;` stores that in a variable."));
        page.append(
          h("h1", null, "Make it comfortable"),
          h("p", { class: "muted" }, "Pick what feels right today. You can change these any time."),
          sample,
          h("div", { class: "setting" }, h("div", null, h("div", { class: "label" }, "Theme")),
            UI.segmented([{ value: "night", label: "Night" }, { value: "day", label: "Day (cream)" }, { value: "calm", label: "Calm" }, { value: "contrast", label: "High contrast" }], Settings.get("theme"), (v) => Settings.set("theme", v), "Theme")),
          h("div", { class: "setting" }, h("div", null, h("div", { class: "label" }, "Text size")),
            UI.segmented([{ value: 16, label: "S" }, { value: 18, label: "M" }, { value: 20, label: "L" }, { value: 23, label: "XL" }], Settings.get("textSize"), (v) => Settings.set("textSize", v), "Text size")),
          h("div", { class: "setting" }, h("div", null, h("div", { class: "label" }, "Celebrations"), h("div", { class: "desc" }, "Confetti and big moments when you finish things.")),
            UI.segmented([{ value: "big", label: "Big" }, { value: "small", label: "Small" }, { value: "off", label: "Off" }], Settings.get("celebrations"), (v) => Settings.set("celebrations", v), "Celebrations")),
          h("div", { class: "setting" }, h("div", null, h("div", { class: "label" }, "Sound effects"), h("div", { class: "desc" }, "Retro beeps, whistles, and crowd noise.")),
            UI.toggle(Settings.get("sound"), (v) => { Settings.set("sound", v); if (v) Sfx.play("success"); }, "Sound effects")),
          nav());
      } else {
        const goalSeg = UI.segmented([{ value: 1, label: "1 lesson" }, { value: 2, label: "2 lessons" }, { value: 3, label: "3 lessons" }], Settings.get("dailyGoal"), (v) => Settings.set("dailyGoal", v), "Daily goal");
        page.append(
          h("h1", null, "Ready for kickoff"),
          h("div", { class: "setting" }, h("div", null, h("div", { class: "label" }, "Daily goal"), h("div", { class: "desc" }, "Start small. One lesson a day is a real streak.")), goalSeg),
          h("div", { class: "callout" }, Icons.el("gamepad"), MD.el("**Using a controller?** Plug it in and **press any button**. Browsers hide controllers until you press one. Then use the D-pad to move and **A** to select.")),
          h("div", { class: "callout football" }, Icons.el("shield"), MD.el("Missed a day? A **Bye Week** token protects your streak. You start with one, and earn more every 7 days.")),
          nav("Start Lesson 1", () => finish(true)));
      }
      const focusTarget = U.$("[data-pad-default]", page);
      if (focusTarget && step > 0) focusTarget.focus({ preventScroll: true });
    }

    draw();
  }

  return { render };
})();
