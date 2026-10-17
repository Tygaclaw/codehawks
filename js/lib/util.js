/* =========================================================
   util.js: small helpers used everywhere.

   Pattern used across this app: the "module pattern".
   An IIFE (a function that runs right away) builds an object
   and returns only the parts other files should use.
   ========================================================= */
const U = (() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /**
   * h(): build DOM elements without writing HTML strings.
   *   h("button", { class: "btn", onclick: go }, "Play")
   * Props starting with "on" become event listeners.
   * "style" can be an object. "dataset" sets data-* attributes.
   * "html" sets innerHTML (only for trusted, already-escaped HTML).
   */
  function h(tag, props, ...children) {
    const el = tag === "svg" || tag === "path" || tag === "circle" || tag === "rect" || tag === "g" || tag === "line" || tag === "text" || tag === "polyline" || tag === "ellipse"
      ? document.createElementNS("http://www.w3.org/2000/svg", tag)
      : document.createElement(tag);
    if (props) {
      for (const [key, value] of Object.entries(props)) {
        if (value === undefined || value === null || value === false) continue;
        if (key === "class" || key === "className") {
          el.setAttribute("class", Array.isArray(value) ? value.filter(Boolean).join(" ") : value);
        } else if (key === "style" && typeof value === "object") {
          for (const [sk, sv] of Object.entries(value)) {
            if (sk.startsWith("--")) el.style.setProperty(sk, sv);
            else el.style[sk] = sv;
          }
        } else if (key === "dataset") {
          for (const [dk, dv] of Object.entries(value)) el.dataset[dk] = dv;
        } else if (key === "html") {
          el.innerHTML = value;
        } else if (key.startsWith("on") && typeof value === "function") {
          el.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (value === true) {
          el.setAttribute(key, "");
        } else {
          el.setAttribute(key, String(value));
        }
      }
    }
    appendChildren(el, children);
    return el;
  }

  function appendChildren(el, children) {
    for (const child of children) {
      if (child === null || child === undefined || child === false || child === true) continue;
      if (Array.isArray(child)) appendChildren(el, child);
      else if (child instanceof Node) el.appendChild(child);
      else el.appendChild(document.createTextNode(String(child)));
    }
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** "2026-10-16" in the user's local time zone. */
  function dayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDayKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  /** Whole days from key a to key b (b later = positive). */
  function daysBetween(a, b) {
    const ms = parseDayKey(b) - parseDayKey(a);
    return Math.round(ms / 86400000);
  }

  function addDays(key, n) {
    const d = parseDayKey(key);
    d.setDate(d.getDate() + n);
    return dayKey(d);
  }

  function uid(prefix = "id") {
    return prefix + "-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function debounce(fn, ms) {
    let t = null;
    const wrapped = (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
    wrapped.flush = (...args) => { clearTimeout(t); fn(...args); };
    return wrapped;
  }

  function shuffle(list, random = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** Small seeded random generator (mulberry32) so "random" can repeat. */
  function seeded(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function plural(n, one, many = one + "s") { return `${n} ${n === 1 ? one : many}`; }

  /** Edit distance between two words, used for "Did you mean ...?" */
  function levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Array(n + 1);
    let cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      [prev, cur] = [cur, prev];
    }
    return prev[n];
  }

  function deepClone(obj) {
    if (typeof structuredClone === "function") {
      try { return structuredClone(obj); } catch (e) { /* fall through */ }
    }
    return JSON.parse(JSON.stringify(obj));
  }

  /** Copy keys from source into target, recursing into plain objects. */
  function deepMerge(target, source) {
    for (const [k, v] of Object.entries(source || {})) {
      if (v && typeof v === "object" && !Array.isArray(v) && target[k] && typeof target[k] === "object" && !Array.isArray(target[k])) {
        deepMerge(target[k], v);
      } else {
        target[k] = v;
      }
    }
    return target;
  }

  function timeAgo(ts) {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return "just now";
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min ago`;
    const hr = Math.round(m / 60);
    if (hr < 24) return `${hr} hr ago`;
    const d = Math.round(hr / 24);
    return d === 1 ? "yesterday" : `${d} days ago`;
  }

  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
  }

  /** Ordinal for small numbers: 1 -> "1st". */
  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "TEXTAREA" || (tag === "INPUT" && !["checkbox", "radio", "range", "button"].includes(el.type)) || el.isContentEditable;
  }

  function downloadText(filename, text, type = "application/json") {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = h("a", { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return {
    $, $$, h, clear, clamp, lerp, escapeHtml,
    dayKey, parseDayKey, daysBetween, addDays,
    uid, debounce, shuffle, seeded, plural, levenshtein,
    deepClone, deepMerge, timeAgo, formatClock, ordinal,
    prefersReducedMotion, isTypingTarget, downloadText,
  };
})();
