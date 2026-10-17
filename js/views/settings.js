/* =========================================================
   settings.js (view): comfort, accessibility, controller,
   and your save data. Every change applies right away.
   ========================================================= */
const SettingsView = (() => {
  const { h } = U;

  function row(label, desc, control) {
    return h("div", { class: "setting" },
      h("div", null, h("div", { class: "label" }, label), desc ? h("div", { class: "desc" }, desc) : null),
      control);
  }

  function slider(key, min, max, step, format, label) {
    const out = h("span", { class: "pill", "aria-hidden": "true" }, format(Settings.get(key)));
    const input = h("input", { type: "range", min, max, step, value: Settings.get(key), "aria-label": label });
    input.addEventListener("input", () => {
      const v = Number(input.value);
      out.textContent = format(v);
      Settings.set(key, v);
    });
    return h("div", { class: "row" }, input, out);
  }

  function seg(key, options, label) {
    return UI.segmented(options, Settings.get(key), (v) => Settings.set(key, v), label);
  }

  function toggle(key, label, after) {
    return UI.toggle(Settings.get(key), (v) => { Settings.set(key, v); if (after) after(v); }, label);
  }

  function section(title, icon, children) {
    return h("section", { class: "card settings-section" }, h("h2", { class: "row" }, Icons.el(icon), title), children);
  }

  function padTester() {
    const box = h("div", { class: "card card-tight", "aria-live": "off" });
    const names = ["a", "b", "x", "y", "lb", "rb", "lt", "rt", "select", "start", "up", "down", "left", "right"];
    const chips = {};
    const btnRow = h("div", { class: "row" }, names.map((n) => (chips[n] = h("span", { class: "pill" }, n.toUpperCase()))));
    const sticks = h("div", { class: "small muted mt-1" }, "Sticks: move one to test.");
    box.append(h("div", { class: "small mb-0" }, h("strong", null, "Controller tester: "), "press buttons and they light up."), btnRow, sticks);
    const off = Pads.onFrame(() => {
      if (!document.contains(box)) { off(); return; }
      names.forEach((n) => chips[n].classList.toggle("green", Pads.isDown(n)));
      const l = Pads.stick("left");
      const r = Pads.stick("right");
      sticks.textContent = `Left stick x ${l.x.toFixed(2)}, y ${l.y.toFixed(2)} · Right stick x ${r.x.toFixed(2)}, y ${r.y.toFixed(2)} · Triggers L ${Pads.trigger("lt").toFixed(2)}, R ${Pads.trigger("rt").toFixed(2)}`;
    });
    return box;
  }

  function render(params, main) {
    const st = Store.get();
    const sample = h("div", { class: "sample-text" }, MD.el("**Preview:** It's 3rd and 4 on the 35. `let yardsToGo = 4;` Will the run play get the first down?"));

    const fontSelect = h("select", { class: "select", "aria-label": "Reading font" },
      Object.entries(Settings.FONTS).map(([k, f]) => h("option", { value: k, selected: Settings.get("font") === k ? "" : null }, f.label)));
    fontSelect.addEventListener("change", () => Settings.set("font", fontSelect.value));

    const voiceSelect = h("select", { class: "select", "aria-label": "Reading voice" });
    function fillVoices() {
      U.clear(voiceSelect);
      voiceSelect.append(h("option", { value: "" }, "Default voice"));
      for (const v of Speech.voices()) voiceSelect.append(h("option", { value: v.voiceURI, selected: Settings.get("voice") === v.voiceURI ? "" : null }, `${v.name} (${v.lang})`));
    }
    fillVoices();
    const offVoices = Bus.on("speech:voices", fillVoices);
    voiceSelect.addEventListener("change", () => Settings.set("voice", voiceSelect.value));

    const nameIn = h("input", { class: "text-input", value: st.profile.name, maxlength: 24, "aria-label": "Your name" });
    const teamIn = h("input", { class: "text-input", value: st.profile.team, maxlength: 16, "aria-label": "Team name" });
    const abbrIn = h("input", { class: "text-input", value: st.profile.abbr, maxlength: 3, "aria-label": "Scoreboard abbreviation", style: { width: "100px", textTransform: "uppercase" } });
    const saveProfile = () => Store.update((s) => {
      s.profile.name = nameIn.value.trim();
      s.profile.team = teamIn.value.trim() || "Hawks";
      s.profile.abbr = (abbrIn.value.trim() || s.profile.team.slice(0, 3)).toUpperCase().slice(0, 3);
    }, { reason: "settings" });
    [nameIn, teamIn, abbrIn].forEach((i) => i.addEventListener("change", saveProfile));
    const colorSeg = UI.segmented(Object.entries(Teams.PRESETS).map(([k, t]) => ({ value: k, label: t.name })), st.profile.colors,
      (v) => Store.update((s) => { s.profile.colors = v; }, { reason: "settings" }), "Team colors");

    const fileIn = h("input", { type: "file", accept: "application/json,.json", class: "visually-hidden", "aria-label": "Choose a backup file" });
    fileIn.addEventListener("change", async () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      try {
        Store.importJSON(await f.text());
        Settings.apply();
        UI.toast("Backup restored.", { icon: "upload" });
        Router.refresh();
      } catch (e) {
        UI.toast(e.message || "That file couldn't be read.", { icon: "warning", kind: "warn" });
      }
    });

    main.append(h("div", { class: "page page-narrow" },
      h("div", { class: "page-head" }, h("div", { class: "grow" }, h("h1", null, "Settings"), h("p", { class: "sub" }, "Tune CodeHawks to how your brain works today. Changes apply right away."))),

      section("Reading and look", "eye", [
        sample,
        row("Theme", "Day uses a cream background, which many dyslexic readers find easier than white.",
          seg("theme", [{ value: "night", label: "Night" }, { value: "day", label: "Day" }, { value: "calm", label: "Calm" }, { value: "contrast", label: "High contrast" }], "Theme")),
        row("Text size", null, slider("textSize", 14, 26, 1, (v) => v + "px", "Text size")),
        row("Line spacing", "1.5 or more is easier for many readers.", seg("lineHeight", [{ value: 1.45, label: "Normal" }, { value: 1.6, label: "Relaxed" }, { value: 1.85, label: "Extra" }, { value: 2.1, label: "Max" }], "Line spacing")),
        row("Letter spacing", null, seg("letterSpacing", [{ value: 0, label: "Normal" }, { value: 0.03, label: "Wide" }, { value: 0.07, label: "Wider" }], "Letter spacing")),
        row("Reading font", "Research shows special dyslexia fonts don't help everyone. Pick whatever feels easiest.", fontSelect),
        row("Code text size", null, slider("codeSize", 13, 24, 1, (v) => v + "px", "Code text size")),
      ]),

      section("Motion and celebrations", "sparkles", [
        row("Motion", "Reduced turns off animations and screen shake.", seg("motion", [{ value: "auto", label: "Match my device" }, { value: "reduced", label: "Reduced" }, { value: "full", label: "Full" }], "Motion")),
        row("Celebrations", "Confetti when you finish things.", seg("celebrations", [{ value: "big", label: "Big" }, { value: "small", label: "Small" }, { value: "off", label: "Off" }], "Celebrations")),
      ]),

      section("Sound", "speaker", [
        row("Sound effects", null, toggle("sound", "Sound effects")),
        row("Volume", null, slider("volume", 0, 1, 0.05, (v) => Math.round(v * 100) + "%", "Volume")),
        row("Crowd noise", "The cheer after touchdowns.", toggle("crowd", "Crowd noise")),
        row("Menu clicks", "Tiny sounds when you press buttons.", toggle("uiSounds", "Menu click sounds")),
        row("Test", null, h("div", { class: "row" },
          h("button", { class: "btn btn-small", type: "button", onclick: () => Sfx.play("success") }, "Success"),
          h("button", { class: "btn btn-small", type: "button", onclick: () => Sfx.play("whistle") }, "Whistle"),
          h("button", { class: "btn btn-small", type: "button", onclick: () => Sfx.play("td") }, "Touchdown"))),
      ]),

      section("Read aloud", "speaker", Speech.supported() ? [
        row("Voice", null, voiceSelect),
        row("Speed", null, slider("speechRate", 0.6, 1.6, 0.1, (v) => v.toFixed(1) + "x", "Reading speed")),
        row("Test", null, h("button", { class: "btn btn-small", type: "button", onclick: () => Speech.speak("Third and four on the thirty five. Let's run the ball.") }, Icons.el("speaker", { size: 16 }), "Read a sample")),
      ] : [h("p", { class: "muted" }, "This browser doesn't support read-aloud. Chrome and Edge do.")]),

      section("Focus and habits", "clock", [
        row("Quarter length", "The focus timer.", seg("quarterMinutes", [10, 15, 20, 25].map((m) => ({ value: m, label: m + " min" })), "Quarter length")),
        row("Halftime break", null, seg("breakMinutes", [3, 5, 10].map((m) => ({ value: m, label: m + " min" })), "Break length")),
        row("Two-minute warning", "A gentle heads-up before the timer ends.", toggle("twoMinuteWarning", "Two-minute warning")),
        row("Daily goal", "Lessons per day.", seg("dailyGoal", [1, 2, 3, 5].map((n) => ({ value: n, label: String(n) })), "Daily goal")),
        row("Show streaks", "Turn off if streaks feel stressful. Your progress still counts.", toggle("showStreaks", "Show streaks", () => Shell.renderTop())),
        row("Stuck helper", "Offers a hint, a break, or a skip when a lesson takes a while.", toggle("stuckHelper", "Stuck helper")),
        row("Focus mode in lessons", "Hides the side menu while you code.", toggle("focusMode", "Focus mode")),
      ]),

      section("Code editor", "code", [
        row("Auto-close brackets and quotes", "Typing ( also adds ). Turn off if it gets in the way.", toggle("autoClose", "Auto-close brackets")),
      ]),

      section("Controller", "gamepad", [
        row("Status", null, h("span", { class: "pill wrap " + (Pads.hasPad() ? "green" : "") }, Pads.hasPad() ? "Connected: " + Pads.connected().map((p) => p.id.split("(")[0].trim()).join(", ") : "Not connected: press a button on your controller")),
        row("Button labels", "Which letters or symbols to show.", seg("padLabels", [{ value: "auto", label: "Auto" }, { value: "xbox", label: "Xbox" }, { value: "playstation", label: "PlayStation" }, { value: "nintendo", label: "Nintendo" }], "Button labels")),
        row("Vibration", "Rumble on big hits (Chrome and Edge).", toggle("padVibration", "Vibration")),
        row("Stick dead zone", "Raise this if your character drifts without touching the stick.", slider("padDeadzone", 0.05, 0.45, 0.05, (v) => v.toFixed(2), "Stick dead zone")),
        row("Use controller in menus", "D-pad moves between buttons, A selects, B goes back.", toggle("padNav", "Controller menu navigation")),
        row("Test rumble", null, h("button", { class: "btn btn-small", type: "button", onclick: () => Pads.rumble(0.8, 0.6, 300) }, "Rumble")),
        h("div", { class: "setting wide" }, padTester()),
      ]),

      section("Your team", "user", [
        row("Your name", null, nameIn),
        row("Team name", null, teamIn),
        row("Scoreboard name", "3 letters.", abbrIn),
        h("div", { class: "setting wide" }, h("div", { class: "label" }, "Team colors"), colorSeg),
      ]),

      section("Your data", "download", [
        h("p", { class: "muted small" }, "Your progress is saved in this browser only. Download a backup now and then, especially before clearing browser data."),
        !Store.available ? h("div", { class: "callout warn" }, Icons.el("warning"), MD.el("**Saving is blocked in this browser window** (often a private window). Progress will be lost when you close it. Download a backup to keep it.")) : null,
        h("div", { class: "row" },
          h("button", { class: "btn", type: "button", onclick: () => U.downloadText(`codehawks-backup-${U.dayKey()}.json`, Store.exportJSON()) }, Icons.el("download", { size: 18 }), "Download backup"),
          h("button", { class: "btn", type: "button", onclick: () => fileIn.click() }, Icons.el("upload", { size: 18 }), "Restore a backup"),
          fileIn,
          h("button", { class: "btn btn-ghost", type: "button", onclick: confirmReset }, Icons.el("trash", { size: 18 }), "Start over")),
        h("p", { class: "small muted mt-2 mb-0" }, "Writing your own lessons? ", h("a", { href: "#/selftest" }, "Run the lesson self-test"), " to check them all."),
      ])));

    return () => offVoices();
  }

  function confirmReset() {
    UI.modal({
      title: "Start over from scratch?",
      body: "This erases **all** progress: XP, lessons, your code, trophies, and settings. It can't be undone. Download a backup first if you might want it back.",
      actions: [
        { label: "Keep my progress", primary: true },
        { label: "Erase everything", onClick: () => {
          Store.reset();
          Settings.apply();
          UI.toast("Everything was reset. Fresh season.", { icon: "reset" });
          Router.go("/welcome");
        } },
      ],
    });
  }

  return { render };
})();
