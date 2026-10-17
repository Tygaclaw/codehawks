/* =========================================================
   harness.js: runs your code and the lesson's checks.

   This one function is used in three places:
   - inside a Web Worker (a separate thread, so a stuck loop
     can't freeze the app)
   - inside the web-page preview (Film Room lessons)
   - in Node.js by tools/check-lessons.js (to test lessons)
   So it must not use anything outside itself.
   ========================================================= */
function HARNESS_FACTORY() {
  const CODE_FILE = "your-code.js";
  const CHECK_FILE = "checks.js";

  class TestFail extends Error {
    constructor(message) { super(message); this.name = "TestFail"; }
  }

  function lineFromStack(stack, file = CODE_FILE) {
    if (!stack) return null;
    const re = new RegExp(file.replace(/[.\-]/g, "\\$&") + ":(\\d+):(\\d+)");
    const m = String(stack).match(re);
    return m ? { line: Number(m[1]), col: Number(m[2]) } : null;
  }

  // How many lines does "new Function" add before the body?
  let HEADER_LINES = 2;
  try {
    new Function("a", "throw new Error('probe');\n//# sourceURL=" + CODE_FILE)();
  } catch (e) {
    const pos = lineFromStack(e.stack);
    if (pos) HEADER_LINES = pos.line - 1;
  }

  /* ---------- printing values like a console does ---------- */
  function fmt(v, depth = 0, seen = new Set()) {
    if (typeof v === "string") return depth === 0 ? v : JSON.stringify(v);
    if (typeof v === "number") return Object.is(v, -0) ? "-0" : String(v);
    if (typeof v === "bigint") return v + "n";
    if (v === undefined) return "undefined";
    if (v === null) return "null";
    if (typeof v === "boolean") return String(v);
    if (typeof v === "symbol") return v.toString();
    if (typeof v === "function") {
      const src = Function.prototype.toString.call(v);
      if (/^class\b/.test(src)) return `[class ${v.name || "(anonymous)"}]`;
      return v.name ? `[Function: ${v.name}]` : "[Function (anonymous)]";
    }
    if (seen.has(v)) return "[Circular]";
    if (depth > 4) return Array.isArray(v) ? "[Array]" : "[Object]";
    seen.add(v);
    let out;
    try {
      if (Array.isArray(v)) {
        const items = v.slice(0, 60).map((x) => fmt(x, depth + 1, seen));
        if (v.length > 60) items.push(`... ${v.length - 60} more`);
        out = "[" + items.join(", ") + "]";
      } else if (typeof Map !== "undefined" && v instanceof Map) {
        out = `Map(${v.size}) {` + Array.from(v).slice(0, 20).map(([k, val]) => ` ${fmt(k, depth + 1, seen)} => ${fmt(val, depth + 1, seen)}`).join(",") + (v.size ? " " : "") + "}";
      } else if (typeof Set !== "undefined" && v instanceof Set) {
        out = `Set(${v.size}) {` + Array.from(v).slice(0, 20).map((x) => " " + fmt(x, depth + 1, seen)).join(",") + (v.size ? " " : "") + "}";
      } else if (v instanceof Error) {
        out = `${v.name}: ${v.message}`;
      } else if (v instanceof Date) {
        out = isNaN(v) ? "Invalid Date" : v.toISOString();
      } else if (typeof Promise !== "undefined" && v instanceof Promise) {
        out = "Promise { <pending> }";
      } else if (typeof Node !== "undefined" && v instanceof Node) {
        out = v.nodeType === 1 ? `<${v.tagName.toLowerCase()}${v.id ? "#" + v.id : ""}${v.className ? "." + String(v.className).split(" ").join(".") : ""}>` : `[${v.nodeName}]`;
      } else {
        const keys = Object.keys(v);
        const ctor = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + " " : "";
        if (!keys.length) out = ctor + "{}";
        else {
          const parts = keys.slice(0, 40).map((k) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${fmt(v[k], depth + 1, seen)}`);
          if (keys.length > 40) parts.push("...");
          out = ctor + "{ " + parts.join(", ") + " }";
        }
      }
    } finally {
      seen.delete(v);
    }
    return out;
  }

  const show = (v) => fmt(v, 1);
  const round = (n) => (typeof n === "number" && isFinite(n) ? Math.round(n * 1000) / 1000 : n);

  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a === "number" && typeof b === "number") return a === b;
    if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
    if (typeof Map !== "undefined" && (a instanceof Map || b instanceof Map)) {
      if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
      for (const [k, v] of a) if (!b.has(k) || !deepEqual(v, b.get(k))) return false;
      return true;
    }
    if (typeof Set !== "undefined" && (a instanceof Set || b instanceof Set)) {
      if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
      for (const v of a) if (!b.has(v)) return false;
      return true;
    }
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }

  /* ---------- the "t" object that checks use ---------- */
  function makeT(ctx) {
    const describe = (v) => {
      if (v === undefined) return "undefined (nothing came back; did you forget `return`?)";
      return show(v);
    };
    const typeName = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);
    return {
      equal(actual, expected, hint) {
        if (actual === expected || Object.is(actual, expected)) return;
        let extra = "";
        if (typeof actual === "string" && typeof expected === "string" && actual.trim() === expected.trim()) extra = " (Look for extra spaces at the start or end.)";
        else if (typeof actual === "string" && typeof expected === "string" && actual.toLowerCase() === expected.toLowerCase()) extra = " (Check capital letters.)";
        else if (typeof actual !== typeof expected && actual !== undefined && String(actual) === String(expected)) extra = ` (Close! But one is ${typeName(actual) === "string" ? "text (a string)" : "a " + typeName(actual)} and the other is ${typeName(expected) === "string" ? "text (a string)" : "a " + typeName(expected)}.)`;
        throw new TestFail(`Expected ${show(expected)}, but got ${describe(actual)}.${extra}${hint ? " " + hint : ""}`);
      },
      deepEqual(actual, expected, hint) {
        if (deepEqual(actual, expected)) return;
        throw new TestFail(`Expected ${show(expected)}, but got ${describe(actual)}.${hint ? " " + hint : ""}`);
      },
      near(actual, expected, tolerance = 0.001, hint) {
        if (typeof actual !== "number" || Number.isNaN(actual)) {
          throw new TestFail(`Expected a number close to ${round(expected)}, but got ${describe(actual)}.${hint ? " " + hint : ""}`);
        }
        if (Math.abs(actual - expected) > tolerance) {
          throw new TestFail(`Expected about ${round(expected)}, but got ${round(actual)}.${hint ? " " + hint : ""}`);
        }
      },
      ok(condition, message) {
        if (!condition) throw new TestFail(message || "This check did not pass.");
      },
      isFunction(value, name) {
        if (typeof value !== "function") {
          throw new TestFail(value === undefined
            ? `I couldn't find a function named \`${name}\`. Check the spelling (capital letters matter).`
            : `\`${name}\` exists, but it is ${typeName(value) === "string" ? "a string" : "a " + typeName(value)}, not a function.`);
        }
      },
      defined(value, name) {
        if (value === undefined) throw new TestFail(`I couldn't find \`${name}\`. Create it with \`let\` or \`const\`, and check the spelling.`);
      },
      type(value, type, hint) {
        const actual = typeName(value);
        if (actual !== type) {
          const nice = { string: "text (a string)", number: "a number", boolean: "true or false (a boolean)", object: "an object", array: "an array", function: "a function", undefined: "undefined (nothing)", null: "null" };
          throw new TestFail(`Expected ${nice[type] || type}, but got ${nice[actual] || actual}${actual !== "undefined" ? ": " + show(value) : ""}.${hint ? " " + hint : ""}`);
        }
      },
      logged(text, hint) {
        const lines = ctx.logs;
        const want = String(text).trim();
        if (lines.some((l) => l.trim() === want)) return;
        const close = lines.find((l) => l.trim().toLowerCase() === want.toLowerCase());
        if (close !== undefined) throw new TestFail(`The console showed ${JSON.stringify(close)}, but it should be ${JSON.stringify(want)}. Check capital letters and punctuation.`);
        throw new TestFail(lines.length
          ? `Expected the console to show ${JSON.stringify(want)}. It showed: ${lines.slice(0, 6).map((l) => JSON.stringify(l)).join(", ")}${lines.length > 6 ? ", ..." : ""}.${hint ? " " + hint : ""}`
          : `Expected the console to show ${JSON.stringify(want)}, but nothing was printed. Use console.log(...).${hint ? " " + hint : ""}`);
      },
      fail(message) { throw new TestFail(message); },
      async throws(fn, hint) {
        try { await fn(); } catch (e) { return e; }
        throw new TestFail(hint || "Expected an error to be thrown, but none was.");
      },
    };
  }

  /* ---------- pretend browser features for the worker ---------- */
  function makeConsole(sink) {
    const add = (type) => (...args) => sink.push({ type, text: args.map((a) => fmt(a, 0)).join(" ") });
    return {
      log: add("log"), info: add("log"), debug: add("log"), warn: add("warn"), error: add("error"),
      table: add("log"), dir: add("log"),
      assert: (cond, ...args) => { if (!cond) sink.push({ type: "error", text: "Assertion failed" + (args.length ? ": " + args.map((a) => fmt(a, 0)).join(" ") : "") }); },
      clear: () => { sink.length = 0; },
    };
  }

  function makeGuard(limit) {
    const counts = Object.create(null);
    return function __guard(id) {
      const n = (counts[id] = (counts[id] || 0) + 1);
      if (n > limit) {
        const err = new Error(`A loop ran more than ${limit} times, so CodeHawks stopped it.`);
        err.name = "LoopLimit";
        throw err;
      }
      return true;
    };
  }

  function makeStorage() {
    const m = new Map();
    return {
      getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
      setItem: (k, v) => { m.set(String(k), String(v)); },
      removeItem: (k) => { m.delete(String(k)); },
      clear: () => m.clear(),
      key: (i) => Array.from(m.keys())[i] ?? null,
      get length() { return m.size; },
    };
  }

  function makeFetch(api) {
    return async function fetch(url) {
      await new Promise((r) => setTimeout(r, 25));
      const path = String(url).replace(/^https?:\/\/[^/]+/, "");
      if (!api || !Object.prototype.hasOwnProperty.call(api, path)) {
        return { ok: false, status: 404, statusText: "Not Found", json: async () => ({ error: "Not found" }), text: async () => "Not found" };
      }
      const body = JSON.stringify(api[path]);
      return { ok: true, status: 200, statusText: "OK", json: async () => JSON.parse(body), text: async () => body };
    };
  }

  function serializeError(e, prefixLines) {
    const pos = lineFromStack(e && e.stack);
    let line = pos ? pos.line - HEADER_LINES - prefixLines : null;
    if (line !== null && line < 1) line = null;
    return {
      name: (e && e.name) || "Error",
      message: (e && e.message) || String(e),
      line,
    };
  }

  function withTimeout(promise, ms, message) {
    if (!promise || typeof promise.then !== "function") return Promise.resolve(promise);
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new TestFail(message)), ms); }),
    ]).finally(() => clearTimeout(timer));
  }

  const PARAMS = ["console", "__guard", "localStorage", "fetch", "alert", "prompt", "confirm"];

  /**
   * job = {
   *   code, prefix, exports: ["name"], tests: [{ name, src }],
   *   limit, api, html, settleMs, testTimeout
   * }
   */
  async function run(job) {
    const started = Date.now();
    const prefix = job.prefix || "";
    const prefixLines = prefix ? prefix.split("\n").length : 0;
    const names = (job.exports || []).filter((n) => /^[A-Za-z_$][\w$]*$/.test(n));
    const body = (prefix ? prefix + "\n" : "") + job.code +
      "\n;return {" + names.map((n) => `${JSON.stringify(n)}: (typeof ${n} !== "undefined" ? ${n} : undefined)`).join(", ") + "};" +
      "\n//# sourceURL=" + CODE_FILE;

    let factory;
    try {
      factory = new Function(...PARAMS, body);
    } catch (e) {
      return { ok: false, phase: "syntax", error: { name: e.name, message: e.message, line: null }, logs: [], results: [], ms: Date.now() - started };
    }

    const resetPage = () => {
      if (job.html !== undefined && typeof document !== "undefined" && document.body) document.body.innerHTML = job.html;
    };

    const env = (sink) => {
      const c = makeConsole(sink);
      return [
        c, makeGuard(job.limit || 1000000), makeStorage(), makeFetch(job.api || null),
        (msg) => sink.push({ type: "log", text: "[alert] " + fmt(msg, 0) }),
        (msg) => { sink.push({ type: "log", text: "[prompt] " + fmt(msg, 0) }); return null; },
        (msg) => { sink.push({ type: "log", text: "[confirm] " + fmt(msg, 0) }); return true; },
      ];
    };

    const results = [];
    for (const test of job.tests || []) {
      const tlogs = [];
      resetPage();
      let user;
      try {
        user = factory(...env(tlogs));
      } catch (e) {
        results.push({ name: test.name, pass: false, error: serializeError(e, prefixLines) });
        continue;
      }
      let check;
      try {
        check = (0, eval)("(" + test.src + ")\n//# sourceURL=" + CHECK_FILE);
      } catch (e) {
        results.push({ name: test.name, pass: false, message: "This check is broken (a CodeHawks bug, not yours): " + e.message });
        continue;
      }
      const ctx = {
        get logs() { return tlogs.map((l) => l.text); },
        wait: (ms) => new Promise((r) => setTimeout(r, ms)),
        code: job.code,
        show,
        document: typeof document !== "undefined" ? document : undefined,
      };
      try {
        await withTimeout(check(makeT(ctx), user, ctx), job.testTimeout || 2500,
          "This check waited too long for your code to finish. If you used a Promise or await, make sure it finishes (resolves).");
        results.push({ name: test.name, pass: true });
      } catch (e) {
        if (e && e.name === "TestFail") results.push({ name: test.name, pass: false, message: e.message });
        else results.push({ name: test.name, pass: false, error: serializeError(e, prefixLines) });
      }
    }

    // Final run: this is the one you see in the Console tab (and on the page).
    const logs = [];
    resetPage();
    let mainError = null;
    try {
      factory(...env(logs));
    } catch (e) {
      mainError = serializeError(e, prefixLines);
    }
    if (job.settleMs) await new Promise((r) => setTimeout(r, job.settleMs));

    const ok = !mainError && results.length > 0 && results.every((r) => r.pass);
    return {
      ok,
      phase: mainError ? "runtime" : "tests",
      error: mainError,
      logs: logs.slice(0, 300),
      results,
      ms: Date.now() - started,
    };
  }

  return { run, fmt, show, deepEqual, TestFail, HEADER_LINES: () => HEADER_LINES };
}

const Harness = HARNESS_FACTORY();
