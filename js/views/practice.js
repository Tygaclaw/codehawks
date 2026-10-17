/* =========================================================
   practice.js (view): the PRACTICE FIELD.
   A free coding space for your own projects, outside the
   lessons. Two kinds of project:
   - Console: plain JavaScript, output in the Console
   - Web page: HTML + CSS + JavaScript, shown live, and
     downloadable as a real .html file you can open anywhere
   ========================================================= */
const PracticeView = (() => {
  const { h } = U;

  function data() {
    const st = Store.get();
    if (!st.practice || !Array.isArray(st.practice.projects)) {
      Store.update((s) => { s.practice = { projects: [], currentId: null, lastRunDay: null }; });
    }
    if (!Store.get().practice.projects.length) createFrom(PracticeTemplates[0], false);
    return Store.get().practice;
  }

  function current() {
    const p = data();
    return p.projects.find((x) => x.id === p.currentId) || p.projects[0];
  }

  function createFrom(t, select = true) {
    const taken = new Set((Store.get().practice || { projects: [] }).projects.map((p) => p.name));
    let name = t.name;
    for (let n = 2; taken.has(name); n++) name = `${t.name} (${n})`;
    const project = { id: U.uid("proj"), name, mode: t.mode, js: t.js || "", html: t.html || "", css: t.css || "", at: Date.now(), template: t.id };
    Store.update((s) => {
      if (!s.practice) s.practice = { projects: [], currentId: null, lastRunDay: null };
      s.practice.projects.unshift(project);
      if (select || !s.practice.currentId) s.practice.currentId = project.id;
    });
    return project;
  }

  function saveField(id, field, value) {
    Store.update((s) => {
      const p = s.practice.projects.find((x) => x.id === id);
      if (p) { p[field] = value; p.at = Date.now(); }
    });
  }

  function render(params, main) {
    document.documentElement.classList.add("in-lesson");
    const project = current();
    const cleanups = [];
    const ctx = { project, editors: {}, cleanups };

    const page = h("div", { class: "lesson-page practice-page" },
      topBar(ctx),
      h("div", { class: "lesson-body practice-body" }, editorColumn(ctx), outputColumn(ctx)),
      bottomBar(ctx));
    main.append(page);

    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); ctx.run(); } };
    document.addEventListener("keydown", onKey);
    cleanups.push(() => document.removeEventListener("keydown", onKey));

    // A controller shouldn't also move around CodeHawks while you play your own game.
    let release = null;
    const offFrame = Pads.onFrame(() => {
      const inFrame = ctx.frame && document.activeElement === ctx.frame;
      if (inFrame && Pads.justPressed("select")) { ctx.frame.blur(); ctx.runBtn.focus(); }
      if (inFrame && !release) release = PadNav.capture();
      if (!inFrame && release) { release(); release = null; }
    });
    cleanups.push(() => { offFrame(); if (release) release(); });

    if (project.mode === "web") setTimeout(() => ctx.run(), 50);
    return () => {
      cleanups.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
      document.documentElement.classList.remove("in-lesson", "focus-mode");
    };
  }

  /* ---------------- top bar: pick, add, rename, delete, download ---------------- */
  function topBar(ctx) {
    const p = data();
    const select = h("select", { class: "select", "aria-label": "Choose a project" },
      p.projects.map((x) => h("option", { value: x.id, selected: x.id === ctx.project.id ? "" : null }, `${x.name} (${x.mode === "web" ? "web page" : "console"})`)));
    select.addEventListener("change", () => {
      Store.update((s) => { s.practice.currentId = select.value; });
      Router.refresh();
    });
    return h("div", { class: "lesson-top" },
      h("div", null,
        h("div", { class: "crumbs" }, "Your own code, no checks, no rules"),
        h("h1", null, "Practice Field")),
      h("div", { class: "grow" }),
      h("div", { class: "row" },
        select,
        h("button", { class: "btn btn-small", type: "button", onclick: newProject }, Icons.el("plus", { size: 16 }), "New project"),
        h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => rename(ctx.project) }, Icons.el("note", { size: 16 }), "Rename"),
        h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => download(ctx.project) }, Icons.el("download", { size: 16 }), "Download"),
        h("button", { class: "btn btn-small btn-ghost", type: "button", onclick: () => remove(ctx.project) }, Icons.el("trash", { size: 16 }), "Delete")));
  }

  function newProject() {
    const body = h("div", { class: "stack" },
      h("p", { class: "muted mb-0" }, "Every starter already works. Run it first, then change something small and run it again."),
      h("div", { class: "template-grid" }, PracticeTemplates.map((t) =>
        h("button", { class: "choice template-choice", type: "button", onclick: () => { createFrom(t); UI.closeModal(); Router.refresh(); } },
          h("span", { class: "pill " + (t.mode === "web" ? "green" : "blue") }, Icons.el(t.mode === "web" ? "globe" : "terminal", { size: 13 }), t.mode === "web" ? "Web page" : "Console"),
          h("strong", null, t.name),
          h("span", { class: "small muted" }, t.desc)))));
    UI.modal({ title: "Start a new project", body, wide: true, actions: [{ label: "Cancel", ghost: true }] });
  }

  function rename(project) {
    const input = h("input", { class: "text-input", value: project.name, maxlength: 40, "aria-label": "Project name" });
    UI.modal({
      title: "Rename project",
      body: h("div", { class: "stack" }, input),
      actions: [
        { label: "Cancel", ghost: true },
        { label: "Save name", primary: true, onClick: () => {
          const name = input.value.trim().slice(0, 40) || project.name;
          saveField(project.id, "name", name);
          Router.refresh();
        } },
      ],
    });
    setTimeout(() => { input.focus(); input.select(); }, 60);
  }

  function remove(project) {
    UI.modal({
      title: `Delete "${project.name}"?`,
      body: "This project's code will be gone for good. Download it first if you might want it later.",
      actions: [
        { label: "Keep it", primary: true },
        { label: "Delete project", onClick: () => {
          Store.update((s) => {
            s.practice.projects = s.practice.projects.filter((x) => x.id !== project.id);
            s.practice.currentId = s.practice.projects[0] ? s.practice.projects[0].id : null;
          });
          Router.refresh();
        } },
      ],
    });
  }

  function download(project) {
    const safe = project.name.replace(/[^a-z0-9 _-]/gi, "").trim().replace(/\s+/g, "-").toLowerCase() || "project";
    if (project.mode === "web") U.downloadText(safe + ".html", Runner.exportDoc(project), "text/html");
    else U.downloadText(safe + ".js", project.js, "text/javascript");
    Progress.award("ship-it");
    UI.toast(project.mode === "web"
      ? "Downloaded! Double-click the .html file to open your page in any browser."
      : "Downloaded your .js file. You can run it later with Node.js: node " + safe + ".js", { icon: "download", ms: 6000 });
  }

  /* ---------------- editors ---------------- */
  function editorColumn(ctx) {
    const { project } = ctx;
    const files = project.mode === "web"
      ? [["js", "script.js", "JavaScript"], ["html", "index.html", "HTML"], ["css", "style.css", "CSS"]]
      : [["js", "practice.js", "JavaScript"]];
    const wrap = h("div", { class: "practice-editors" });
    const tabs = h("div", { class: "tabs", role: "tablist", "aria-label": "Files" });
    const panes = [];
    files.forEach(([field, fileName, label], i) => {
      const save = U.debounce((v) => { saveField(project.id, field, v); ed.flashSaved("Saved"); }, 400);
      const ed = CodeEditor.create({
        value: project[field] || "", lang: field, fileName,
        label: `${label} editor for ${project.name}`,
        onChange: save, onRun: () => ctx.run(),
      });
      ctx.editors[field] = ed;
      ctx.cleanups.push(() => { save.flush && save.flush(ed.getValue()); ed.destroy(); });
      const pane = h("div", { class: "practice-pane", hidden: i !== 0 }, ed.el);
      panes.push(pane);
      const tab = h("button", { class: "tab", role: "tab", type: "button", "aria-selected": String(i === 0) }, Icons.el(field === "js" ? "code" : field === "html" ? "globe" : "sparkles", { size: 15 }), label);
      tab.addEventListener("click", () => {
        U.$$(".tab", tabs).forEach((t) => t.setAttribute("aria-selected", "false"));
        tab.setAttribute("aria-selected", "true");
        panes.forEach((p, k) => { p.hidden = k !== i; });
      });
      tabs.append(tab);
    });
    ctx.showFile = (field) => { const i = files.findIndex((f) => f[0] === field); if (i >= 0) U.$$(".tab", tabs)[i].click(); };
    if (files.length > 1) wrap.append(tabs);
    wrap.append(...panes);

    ctx.runBtn = h("button", { class: "btn btn-primary", type: "button", onclick: () => ctx.run() }, Icons.el("run", { size: 16 }), "Run", h("kbd", null, "Ctrl+Enter"));
    ctx.status = h("span", { class: "run-status", role: "status", "aria-live": "polite" });
    const runBar = h("div", { class: "run-bar" }, ctx.runBtn, h("div", { class: "grow" }), ctx.status);
    return h("div", { class: "lesson-work practice-left" }, wrap, runBar);
  }

  /* ---------------- output: page preview and console ---------------- */
  function outputColumn(ctx) {
    const { project } = ctx;
    ctx.consoleBox = h("div", { class: "console-out", role: "log", "aria-live": "polite" });
    ctx.errorBox = h("div");
    const consolePanel = h("div", null, ctx.errorBox, ctx.consoleBox);
    const defs = [];
    if (project.mode === "web") {
      ctx.pageHost = h("div", { class: "practice-page-host" });
      defs.push(["Page", "globe", h("div", null, ctx.pageHost, h("p", { class: "toy-help mt-1" }, "Click inside your page to use the keyboard in it. On a controller, press View/Back to leave the page."))]);
    }
    defs.push(["Console", "terminal", consolePanel]);
    const tablist = h("div", { class: "tabs", role: "tablist" });
    const panels = defs.map(([label, icon, content], i) => h("div", { class: "tab-panel", role: "tabpanel", hidden: i !== 0 }, content));
    const tabs = defs.map(([label, icon], i) => {
      const t = h("button", { class: "tab", role: "tab", type: "button", "aria-selected": String(i === 0) }, Icons.el(icon, { size: 15 }), label);
      t.addEventListener("click", () => select(i));
      return t;
    });
    function select(i) {
      tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
      panels.forEach((p, k) => { p.hidden = k !== i; });
    }
    ctx.showConsole = () => select(defs.length - 1);
    tablist.append(...tabs);
    U.clear(ctx.consoleBox);
    ctx.consoleBox.append(h("p", { class: "console-empty" }, "Press Run. Anything you console.log() shows up here."));

    let runCount = 0;
    ctx.run = async () => {
      runCount++;
      const myRun = runCount;
      const proj = Object.assign({}, current(), { js: ctx.editors.js.getValue(), html: ctx.editors.html ? ctx.editors.html.getValue() : "", css: ctx.editors.css ? ctx.editors.css.getValue() : "" });
      U.clear(ctx.consoleBox);
      U.clear(ctx.errorBox);
      Object.values(ctx.editors).forEach((e) => e.clearMarks());
      ctx.status.className = "run-status";
      ctx.status.textContent = "Running...";
      if (proj.mode === "web") runPage(ctx, proj, myRun);
      else await runConsole(ctx, proj);
    };

    return h("div", { class: "lesson-work practice-right" }, h("div", { class: "output" }, tablist, ...panels));
  }

  function addLog(ctx, level, text) {
    const empty = U.$(".console-empty", ctx.consoleBox);
    if (empty) empty.remove();
    if (ctx.consoleBox.childElementCount > 500) ctx.consoleBox.firstChild.remove();
    ctx.consoleBox.append(h("div", { class: "console-line " + level }, text));
  }

  function showError(ctx, err, code) {
    const friendly = Friendly.explain(err, code);
    U.clear(ctx.errorBox);
    ctx.errorBox.append(h("div", { class: "error-card", role: "alert" },
      h("div", { class: "etitle" }, Icons.el("info", { size: 18 }), friendly.title, err.line ? h("span", { class: "pill warn" }, `Line ${err.line}`) : null),
      MD.el(friendly.body),
      h("div", { class: "eraw" }, friendly.raw)));
    if (err.line) { ctx.showFile && ctx.showFile("js"); ctx.editors.js.markError(err.line); }
    ctx.status.className = "run-status fail";
    ctx.status.textContent = "Something to fix (see Console)";
  }

  function rewardRun() {
    const today = U.dayKey();
    if (Store.get().practice.lastRunDay === today) return;
    Store.update((s) => { s.practice.lastRunDay = today; });
    Progress.recordActivity();
    Progress.addXP(5, "Practice Field");
    Progress.award("pro-day");
  }

  async function runConsole(ctx, proj) {
    const res = await Runner.check({ tests: [], exports: [], settleMs: 1500, timeoutMs: 12000, loopLimit: 5000000 }, proj.js);
    for (const l of res.logs || []) addLog(ctx, l.type, l.text);
    if (!res.logs || !res.logs.length) ctx.consoleBox.append(h("p", { class: "console-empty" }, "Your code ran, but nothing was printed. Use console.log(...) to see values."));
    if (res.error) {
      showError(ctx, res.error, proj.js);
      if (res.bracketHint) ctx.errorBox.append(MD.el("**Look here:** " + res.bracketHint));
    } else {
      ctx.status.className = "run-status pass";
      ctx.status.textContent = "Ran without errors";
      rewardRun();
    }
    ctx.showConsole();
  }

  function runPage(ctx, proj, runNumber) {
    const runId = U.uid("practice");
    const { doc, lineOffset } = Runner.practiceDoc(proj, runId);
    const jsLines = proj.js.split("\n").length;
    if (ctx.offMessage) ctx.offMessage();
    let errored = false;
    const onMessage = (e) => {
      const m = e.data;
      if (!m || m.__practice !== runId || !ctx.frame || e.source !== ctx.frame.contentWindow) return;
      if (m.type === "log") addLog(ctx, m.level, m.text);
      if (m.type === "error") {
        errored = true;
        let line = m.line ? m.line - lineOffset : null;
        if (line !== null && (line < 1 || line > jsLines)) line = null;
        showError(ctx, { name: m.name, message: m.message, line }, proj.js);
        addLog(ctx, "error", `${m.name}: ${m.message}`);
      }
    };
    window.addEventListener("message", onMessage);
    ctx.offMessage = () => window.removeEventListener("message", onMessage);
    ctx.cleanups.push(() => ctx.offMessage && ctx.offMessage());
    U.clear(ctx.pageHost);
    ctx.frame = h("iframe", { class: "page-frame practice-frame", title: `${proj.name} (your page)`, sandbox: "allow-scripts allow-modals", allow: "gamepad *" });
    ctx.frame.srcdoc = doc;
    ctx.pageHost.append(ctx.frame);
    setTimeout(() => {
      if (runNumber !== undefined && errored) return;
      if (!errored) {
        ctx.status.className = "run-status pass";
        ctx.status.textContent = "Your page is running";
        rewardRun();
      }
    }, 700);
  }

  function bottomBar() {
    return h("div", { class: "lesson-bottom" },
      h("span", { class: "small muted" }, "Your projects save as you type. Download a web project to get a real .html file you can open or share."),
      h("div", { class: "grow" }),
      h("a", { class: "btn btn-ghost btn-small", href: "#/playbook" }, Icons.el("playbook", { size: 16 }), "Open your Playbook"));
  }

  return { render };
})();
