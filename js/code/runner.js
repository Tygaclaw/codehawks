/* =========================================================
   runner.js: runs lesson code safely.

   - Lesson checks run in a Web Worker: a separate thread.
     If code gets stuck, the worker is stopped after a few
     seconds and the app keeps working.
   - Film Room lessons run inside a sandboxed <iframe>, a mini
     web page, so your code can use document and the DOM.
   - Game code (your functions powering Gridiron Drive) is
     compiled with the loop guard and wrapped in try/catch.
   ========================================================= */
const Runner = (() => {
  const WORKER_SOURCE =
    "const Harness = (" + HARNESS_FACTORY.toString() + ")();\n" +
    "self.onmessage = async (e) => {\n" +
    "  try { self.postMessage(await Harness.run(e.data)); }\n" +
    "  catch (err) { self.postMessage({ ok: false, phase: 'internal', error: { name: 'InternalError', message: String(err && err.message || err) }, logs: [], results: [] }); }\n" +
    "};\n";

  let harnessUrl = null;
  let workersBroken = false;

  function getHarnessUrl() {
    if (!harnessUrl) harnessUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
    return harnessUrl;
  }

  function inWorker(job, timeoutMs) {
    return new Promise((resolve) => {
      if (workersBroken || typeof Worker === "undefined") { resolve(null); return; }
      let w;
      try {
        w = new Worker(getHarnessUrl());
      } catch (err) {
        workersBroken = true;
        resolve(null);
        return;
      }
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { w.terminate(); } catch (e) { /* already gone */ }
        resolve(value);
      };
      const timer = setTimeout(() => finish({
        ok: false, phase: "timeout",
        error: { name: "Timeout", message: `Your code was stopped after ${Math.round(timeoutMs / 1000)} seconds.` },
        logs: [], results: [],
      }), timeoutMs);
      w.onmessage = (e) => finish(e.data);
      w.onerror = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        workersBroken = true;
        finish(null);
      };
      w.postMessage(job);
    });
  }

  /** Find the line of a syntax error by letting a throwaway worker parse it. */
  function syntaxLine(prefix, code) {
    return new Promise((resolve) => {
      if (workersBroken || typeof Worker === "undefined") { resolve(null); return; }
      const src = "void function(){\n" + (prefix ? prefix + "\n" : "") + code + "\n};\nself.postMessage(0);";
      let url, w;
      try {
        url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
        w = new Worker(url);
      } catch (e) {
        resolve(null);
        return;
      }
      const prefixLines = prefix ? prefix.split("\n").length : 0;
      const done = (v) => {
        clearTimeout(timer);
        try { w.terminate(); } catch (e) { /* ignore */ }
        URL.revokeObjectURL(url);
        resolve(v);
      };
      const timer = setTimeout(() => done(null), 1500);
      w.onmessage = () => done({ parsed: true });
      w.onerror = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const line = e && e.lineno ? e.lineno - 1 - prefixLines : null;
        done({ line: line && line > 0 ? line : null, message: e && e.message });
      };
    });
  }

  function makeJob(lesson, code) {
    return {
      code,
      prefix: lesson.given ? MD.dedent(lesson.given) : "",
      exports: lesson.exports || [],
      tests: (lesson.tests || []).map((t) => ({ name: t.name, src: t.run.toString() })),
      limit: lesson.loopLimit || 1000000,
      api: lesson.api || null,
      settleMs: lesson.settleMs || 0,
      testTimeout: lesson.testTimeout || 2500,
    };
  }

  function decorate(res, lesson, code) {
    const known = [...(lesson.exports || []), ...Tokenizer.identifiers(lesson.given || "")];
    if (res.error) res.friendly = Friendly.explain(res.error, code, known);
    for (const r of res.results || []) if (r.error) r.friendly = Friendly.explain(r.error, code, known);
    return res;
  }

  /** Run a lesson's checks. Returns the harness result plus .friendly errors. */
  async function check(lesson, code) {
    const instrumented = Guard.instrument(code).code;
    const job = makeJob(lesson, instrumented);
    let res = await inWorker(job, lesson.timeoutMs || 6000);
    if (res === null) res = await Harness.run(job); // fallback: still guarded

    if (res.phase === "syntax") {
      const loc = await syntaxLine(job.prefix, code);
      if (loc && loc.parsed && instrumented !== code) {
        // The original code is fine; the guard confused it. Run unguarded.
        const plain = makeJob(lesson, code);
        res = (await inWorker(plain, lesson.timeoutMs || 6000)) || (await Harness.run(plain));
      } else {
        const brackets = Tokenizer.checkBrackets(code);
        res.error.line = (loc && loc.line) || (brackets && brackets.line) || null;
        if (brackets) res.bracketHint = brackets.message;
      }
    }
    return decorate(res, lesson, code);
  }

  /* ---------- Film Room: run code inside a mini web page ---------- */
  function pageDoc(lesson) {
    const css = MD.dedent(lesson.css || "");
    const harness = HARNESS_FACTORY.toString();
    return `<!doctype html><html><head><meta charset="utf-8">
<style>
  body { font-family: system-ui, "Segoe UI", Arial, sans-serif; margin: 16px; color: #e8eef5; background: #0b1a2e; font-size: 16px; line-height: 1.5; }
  button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #2f5482; background: #18304f; color: #eef3f8; cursor: pointer; }
  button:hover { border-color: #69be28; }
  input { font: inherit; padding: 6px 10px; border-radius: 8px; border: 1px solid #2f5482; background: #071322; color: #eef3f8; }
  ${css}
</style>
<script>
const Harness = (${harness})();
window.addEventListener("message", async (e) => {
  const msg = e.data;
  if (!msg || msg.type !== "run") return;
  let res;
  try { res = await Harness.run(msg.job); }
  catch (err) { res = { ok: false, phase: "internal", error: { name: "InternalError", message: String(err && err.message || err) }, logs: [], results: [] }; }
  parent.postMessage({ type: "result", id: msg.id, res }, "*");
});
parent.postMessage({ type: "ready" }, "*");
<\/script></head><body></body></html>`;
  }

  /**
   * Creates (or reuses) an iframe in host and runs the lesson in it.
   * The page stays visible so you can click around in it.
   */
  function checkPage(lesson, code, host) {
    return new Promise((resolve) => {
      U.clear(host);
      const frame = U.h("iframe", {
        class: "page-frame",
        title: "Your web page (preview)",
        sandbox: "allow-scripts",
      });
      const id = U.uid("run");
      const instrumented = Guard.instrument(code).code;
      const job = makeJob(lesson, instrumented);
      job.html = MD.dedent(lesson.html || "");
      let timer = null;
      const onMessage = (e) => {
        if (e.source !== frame.contentWindow || !e.data) return;
        if (e.data.type === "ready") {
          frame.contentWindow.postMessage({ type: "run", id, job }, "*");
        } else if (e.data.type === "result" && e.data.id === id) {
          window.removeEventListener("message", onMessage);
          clearTimeout(timer);
          resolve(decorate(e.data.res, lesson, code));
        }
      };
      window.addEventListener("message", onMessage);
      timer = setTimeout(() => {
        window.removeEventListener("message", onMessage);
        resolve(decorate({ ok: false, phase: "timeout", error: { name: "Timeout", message: "The page didn't finish in time." }, logs: [], results: [] }, lesson, code));
      }, lesson.timeoutMs || 8000);
      frame.srcdoc = pageDoc(lesson);
      host.appendChild(frame);
    });
  }

  /* ---------- Game code: compile one of your functions ---------- */
  const quietConsole = { log() {}, info() {}, warn() {}, error() {}, table() {}, debug() {}, dir() {}, assert() {}, clear() {} };

  /**
   * Compile lesson code and pull out one function by name.
   * Returns { fn, guard } or throws an Error with a friendly message.
   */
  function compileFunction(code, fnName, { prefix = "", limit = 200000 } = {}) {
    const instrumented = Guard.instrument(code).code;
    const guard = Guard.make(limit);
    const body = (prefix ? MD.dedent(prefix) + "\n" : "") + instrumented +
      `\n;return (typeof ${fnName} === "function") ? ${fnName} : null;\n//# sourceURL=your-game-code.js`;
    const factory = new Function("console", "__guard", body);
    const fn = factory(quietConsole, guard);
    guard.reset();
    if (typeof fn !== "function") throw new Error(`No function named ${fnName} was found.`);
    return { fn, guard };
  }

  /* ---------- Practice Field: your own web page ---------- */
  const BASE_PAGE_CSS = [
    "body { font-family: system-ui, \"Segoe UI\", Arial, sans-serif; margin: 16px; color: #e8eef5; background: #0b1a2e; font-size: 16px; line-height: 1.5; }",
    "button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #2f5482; background: #18304f; color: #eef3f8; cursor: pointer; }",
    "button:hover { border-color: #69be28; }",
    "input { font: inherit; padding: 6px 10px; border-radius: 8px; border: 1px solid #2f5482; background: #071322; color: #eef3f8; }",
    "a { color: #7cc0ff; }",
  ].join("\n");

  // This runs inside the preview page. It sends console output and errors
  // back to CodeHawks, and adds the loop guard.
  function practiceShim(runId, HARNESS) {
    const H = HARNESS();
    const send = (msg) => { try { parent.postMessage(Object.assign({ __practice: runId }, msg), "*"); } catch (e) { /* ignore */ } };
    for (const level of ["log", "info", "warn", "error", "debug", "table"]) {
      const orig = (console[level] || console.log).bind(console);
      console[level] = (...args) => {
        send({ type: "log", level: level === "warn" || level === "error" ? level : "log", text: args.map((a) => H.fmt(a, 0)).join(" ") });
        orig(...args);
      };
    }
    window.addEventListener("error", (e) => {
      send({ type: "error", name: (e.error && e.error.name) || "Error", message: String(e.message || "").replace(/^Uncaught (\w*Error: )?/, ""), line: e.lineno || null });
    });
    window.addEventListener("unhandledrejection", (e) => {
      const r = e.reason;
      send({ type: "error", name: (r && r.name) || "Error", message: String((r && r.message) || r) });
    });
    // Loops in game code run every frame, so the counts reset 4 times a second.
    // A loop that truly never ends blocks those resets and gets stopped.
    let counts = Object.create(null);
    setInterval(() => { counts = Object.create(null); }, 250);
    window.__guard = function (id) {
      const n = (counts[id] = (counts[id] || 0) + 1);
      if (n > 3000000) {
        const err = new Error("A loop ran millions of times without stopping, so CodeHawks stopped it.");
        err.name = "LoopLimit";
        throw err;
      }
      return true;
    };
  }

  /**
   * Build the preview page. Returns { doc, lineOffset } where
   * (error line - lineOffset) = the line in your JavaScript.
   */
  function practiceDoc({ html = "", css = "", js = "" }, runId) {
    const safeJs = Guard.instrument(js).code.replace(/<\/script/gi, "<\\/script");
    const safeCss = css.replace(/<\/style/gi, "<\\/style");
    const head = "<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
      "<style>\n" + BASE_PAGE_CSS + "\n</style>\n<style>\n" + safeCss + "\n</style>\n" +
      "<script>(" + practiceShim.toString() + ")(" + JSON.stringify(runId) + ", " + HARNESS_FACTORY.toString() + ");<\/script>\n" +
      "</head><body>\n" + html + "\n<script>\n";
    return { doc: head + safeJs + "\n<\/script></body></html>", lineOffset: head.split("\n").length - 1 };
  }

  /** A clean, standalone page you can open in any browser. */
  function exportDoc({ name = "My project", html = "", css = "", js = "" }) {
    return "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n" +
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
      "<title>" + U.escapeHtml(name) + "</title>\n<style>\n/* Starter styles from CodeHawks */\n" + BASE_PAGE_CSS +
      "\n\n/* Your styles */\n" + css + "\n</style>\n</head>\n<body>\n" + html +
      "\n<script>\n" + js.replace(/<\/script/gi, "<\\/script") + "\n</script>\n</body>\n</html>\n";
  }

  /** Compile lesson code and read one variable's value (for example myPlayer). */
  function compileValue(code, name, { prefix = "" } = {}) {
    const instrumented = Guard.instrument(code).code;
    const guard = Guard.make(200000);
    const body = (prefix ? MD.dedent(prefix) + "\n" : "") + instrumented +
      `\n;return (typeof ${name} !== "undefined") ? ${name} : undefined;`;
    return new Function("console", "__guard", body)(quietConsole, guard);
  }

  return {
    check, checkPage, compileFunction, compileValue, syntaxLine, practiceDoc, exportDoc,
    get workersBroken() { return workersBroken; },
  };
})();
