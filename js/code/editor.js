/* =========================================================
   editor.js: the code editor.

   How it works: a see-through <textarea> (where you type)
   sits exactly on top of a <pre> that shows the same code
   with colors. Every time you type, the colored copy is
   redrawn. It's a common trick for small code editors.

   Keys:
     Tab / Shift+Tab   indent / outdent
     Esc, then Tab     leave the editor (so Tab isn't a trap)
     Ctrl+Enter        run your code
     Ctrl+/            comment or uncomment lines
   ========================================================= */
const CodeEditor = (() => {
  const PAIRS = { "(": ")", "[": "]", "{": "}", "\"": "\"", "'": "'", "`": "`" };
  const CLOSERS = new Set([")", "]", "}", "\"", "'", "`"]);
  const INDENT = "  ";

  function create(opts = {}) {
    const {
      value = "",
      onChange = () => {},
      onRun = () => {},
      readOnly = false,
      label = "Code editor. Type your JavaScript here.",
      fileName = "play.js",
      lang = "js",            // "js", "html", or "css" (for colors)
    } = opts;
    const colorize = lang === "html" ? Tokenizer.highlightHTML : lang === "css" ? Tokenizer.highlightCSS : Tokenizer.highlight;

    const lineMarks = new Set();
    let escapeTab = false;

    const gutter = U.h("div", { class: "editor-gutter", "aria-hidden": "true" });
    const pre = U.h("pre", { class: "editor-highlight", "aria-hidden": "true" });
    const markLayer = U.h("div", { "aria-hidden": "true" });
    const ta = U.h("textarea", {
      class: "editor-input",
      spellcheck: "false",
      autocapitalize: "off",
      autocomplete: "off",
      autocorrect: "off",
      wrap: "off",
      "aria-label": label,
      "aria-describedby": "",
    });
    ta.value = value;
    ta.readOnly = readOnly;
    ta.setSelectionRange(value.length, value.length); // the cursor starts at the end
    const codeWrap = U.h("div", { class: "editor-code" }, markLayer, pre, ta);
    const inner = U.h("div", { class: "editor-inner" }, gutter, codeWrap);
    const root = U.h("div", { class: "editor" + (readOnly ? " readonly" : "") }, inner);
    const helpId = U.uid("edhelp");
    const help = U.h("div", { class: "editor-help", id: helpId },
      readOnly ? "Read-only example." : "Tab indents. Press Esc, then Tab, to leave the editor. Ctrl+Enter runs your code.");
    ta.setAttribute("aria-describedby", helpId);
    const wrap = U.h("div", { class: "editor-wrap" },
      U.h("div", { class: "editor-bar" }, Icons.el("code", { size: 16 }), U.h("span", { class: "file" }, fileName), U.h("span", { class: "saved" }, "")),
      root, help);
    const savedLabel = U.$(".saved", wrap);

    root.addEventListener("mousedown", (e) => {
      if (e.target === root || e.target === inner || e.target === gutter) { e.preventDefault(); ta.focus(); }
    });

    function render() {
      const v = ta.value;
      pre.innerHTML = colorize(v) + "\n";
      const count = v.split("\n").length;
      if (gutter.childElementCount !== count) {
        U.clear(gutter);
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= count; i++) frag.appendChild(U.h("div", null, String(i)));
        gutter.appendChild(frag);
      }
      Array.from(gutter.children).forEach((d, i) => d.classList.toggle("err", lineMarks.has(i + 1)));
    }

    let charW = 0;
    function charWidth() {
      if (charW) return charW;
      const probe = U.h("span", { style: { visibility: "hidden", position: "absolute", whiteSpace: "pre" } }, "0000000000");
      pre.appendChild(probe);
      charW = probe.getBoundingClientRect().width / 10 || 9;
      probe.remove();
      return charW;
    }

    function lineHeight() {
      return parseFloat(getComputedStyle(pre).lineHeight) || 24;
    }

    function ensureCaretVisible() {
      const pos = ta.selectionEnd;
      const before = ta.value.slice(0, pos);
      const line = before.split("\n").length - 1;
      const col = pos - (before.lastIndexOf("\n") + 1);
      const lh = lineHeight();
      const top = 12 + line * lh;
      const gw = gutter.offsetWidth;
      const left = gw + 14 + col * charWidth();
      if (top < root.scrollTop + 4) root.scrollTop = Math.max(0, top - 8);
      else if (top + lh > root.scrollTop + root.clientHeight - 4) root.scrollTop = top + lh - root.clientHeight + 8;
      if (left < root.scrollLeft + gw + 10) root.scrollLeft = Math.max(0, left - gw - 30);
      else if (left > root.scrollLeft + root.clientWidth - 30) root.scrollLeft = left - root.clientWidth + 60;
      ta.scrollTop = 0;
      ta.scrollLeft = 0;
    }

    ta.addEventListener("scroll", () => { ta.scrollTop = 0; ta.scrollLeft = 0; });

    function insertText(text) {
      let ok = false;
      try { ok = document.execCommand("insertText", false, text); } catch (e) { ok = false; }
      if (!ok) {
        const s = ta.selectionStart;
        ta.setRangeText(text, s, ta.selectionEnd, "end");
        ta.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }

    function replaceRange(start, end, text, selStart, selEnd) {
      ta.setSelectionRange(start, end);
      insertText(text);
      if (selStart !== undefined) ta.setSelectionRange(selStart, selEnd === undefined ? selStart : selEnd);
    }

    function lineStartOf(pos) { return ta.value.lastIndexOf("\n", pos - 1) + 1; }
    function lineEndOf(pos) { const i = ta.value.indexOf("\n", pos); return i === -1 ? ta.value.length : i; }

    function selectedLineRange() {
      const s = ta.selectionStart;
      let e = ta.selectionEnd;
      if (e > s && ta.value[e - 1] === "\n") e--;
      return { start: lineStartOf(s), end: lineEndOf(e) };
    }

    function indentLines(outdent) {
      const { start, end } = selectedLineRange();
      const block = ta.value.slice(start, end);
      const lines = block.split("\n");
      const changed = lines.map((l) => {
        if (!outdent) return INDENT + l;
        if (l.startsWith(INDENT)) return l.slice(INDENT.length);
        return l.replace(/^ /, "");
      }).join("\n");
      const singleCaret = ta.selectionStart === ta.selectionEnd;
      const caret = ta.selectionStart;
      replaceRange(start, end, changed);
      if (singleCaret) {
        const delta = changed.length - block.length;
        const pos = Math.max(start, caret + (outdent ? Math.max(delta, -(caret - start)) : delta));
        ta.setSelectionRange(pos, pos);
      } else {
        ta.setSelectionRange(start, start + changed.length);
      }
    }

    function toggleComment() {
      const { start, end } = selectedLineRange();
      const block = ta.value.slice(start, end);
      const lines = block.split("\n");
      const allCommented = lines.filter((l) => l.trim()).every((l) => /^\s*\/\//.test(l));
      const changed = lines.map((l) => {
        if (!l.trim()) return l;
        if (allCommented) return l.replace(/^(\s*)\/\/ ?/, "$1");
        const indent = l.match(/^\s*/)[0];
        return indent + "// " + l.slice(indent.length);
      }).join("\n");
      replaceRange(start, end, changed, start, start + changed.length);
    }

    ta.addEventListener("keydown", (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "Enter") { e.preventDefault(); onRun(); return; }
      if (mod && (e.key === "s" || e.key === "S")) { e.preventDefault(); flashSaved(); return; }
      if (readOnly) return;
      if (mod && e.key === "/") { e.preventDefault(); toggleComment(); return; }

      if (e.key === "Escape") { escapeTab = true; return; }
      if (e.key === "Tab") {
        if (escapeTab) { escapeTab = false; return; } // let focus leave
        e.preventDefault();
        const multi = ta.value.slice(ta.selectionStart, ta.selectionEnd).includes("\n");
        if (e.shiftKey || multi) indentLines(e.shiftKey);
        else insertText(INDENT);
        return;
      }
      escapeTab = false;

      const s = ta.selectionStart;
      const en = ta.selectionEnd;
      const v = ta.value;
      const prev = v[s - 1] || "";
      const next = v[en] || "";

      if (e.key === "Enter" && !mod && !e.altKey) {
        e.preventDefault();
        const ls = lineStartOf(s);
        const indent = v.slice(ls, s).match(/^\s*/)[0];
        const trimmedPrev = v.slice(ls, s).trimEnd();
        const opener = trimmedPrev[trimmedPrev.length - 1];
        const opens = opener === "{" || opener === "[" || opener === "(";
        if (opens && next === PAIRS[opener]) {
          const insert = "\n" + indent + INDENT + "\n" + indent;
          insertText(insert);
          const caret = s + 1 + indent.length + INDENT.length;
          ta.setSelectionRange(caret, caret);
        } else {
          insertText("\n" + indent + (opens ? INDENT : ""));
        }
        afterEdit();
        return;
      }

      if (e.key === "Backspace" && s === en && s > 0) {
        if (PAIRS[prev] && PAIRS[prev] === next && Settings.get("autoClose")) {
          e.preventDefault();
          replaceRange(s - 1, s + 1, "");
          return;
        }
        const ls = lineStartOf(s);
        const before = v.slice(ls, s);
        if (before.length >= 2 && /^ +$/.test(before) && before.length % 2 === 0) {
          e.preventDefault();
          replaceRange(s - 2, s, "");
          return;
        }
      }

      if (mod || e.altKey) return;
      const autoClose = Settings.get("autoClose");

      // Typing a closer that is already there: just step over it.
      if (autoClose && CLOSERS.has(e.key) && s === en && next === e.key) {
        if (e.key === ")" || e.key === "]" || e.key === "}" || prev !== "\\") {
          e.preventDefault();
          ta.setSelectionRange(s + 1, s + 1);
          return;
        }
      }

      // A "}" on an empty line moves back one indent step.
      if (e.key === "}" && s === en) {
        const ls = lineStartOf(s);
        const before = v.slice(ls, s);
        if (/^ +$/.test(before) && before.length >= 2) {
          e.preventDefault();
          replaceRange(s - 2, s, "}");
          return;
        }
      }

      if (!autoClose) return;

      if (PAIRS[e.key]) {
        const isQuote = e.key === "\"" || e.key === "'" || e.key === "`";
        if (s !== en) {
          e.preventDefault();
          const sel = v.slice(s, en);
          replaceRange(s, en, e.key + sel + PAIRS[e.key], s + 1, en + 1);
          return;
        }
        const nextOk = !next || /[\s)\]};,:]/.test(next);
        const prevOk = !isQuote || (!/[\w\\]/.test(prev) && prev !== e.key);
        if (nextOk && prevOk) {
          e.preventDefault();
          insertText(e.key + PAIRS[e.key]);
          ta.setSelectionRange(s + 1, s + 1);
        }
      }
    });

    function afterEdit() {
      render();
      ensureCaretVisible();
      onChange(ta.value);
    }

    ta.addEventListener("input", afterEdit);
    ["click", "keyup", "focus"].forEach((evt) => ta.addEventListener(evt, ensureCaretVisible));

    let savedTimer = null;
    function flashSaved(text = "Saved") {
      savedLabel.textContent = text;
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => { savedLabel.textContent = ""; }, 1600);
    }

    function markError(line) {
      clearMarks();
      if (!line) return;
      lineMarks.add(line);
      const lh = lineHeight();
      markLayer.appendChild(U.h("div", { class: "editor-line-mark", style: { top: (12 + (line - 1) * lh) + "px" } }));
      render();
      root.scrollTop = Math.max(0, 12 + (line - 1) * lh - root.clientHeight / 2);
    }

    function clearMarks() {
      lineMarks.clear();
      U.clear(markLayer);
      render();
    }

    function setValue(v, { undoable = false } = {}) {
      if (undoable && !readOnly) {
        ta.focus();
        ta.setSelectionRange(0, ta.value.length);
        insertText(v);
        ta.setSelectionRange(0, 0);
      } else {
        ta.value = v;
      }
      clearMarks();
      render();
      onChange(ta.value);
    }

    const onSettings = Bus.on("settings:change", ({ key }) => {
      if (key === "codeSize" || key === "textSize") { charW = 0; render(); }
    });

    render();

    return {
      el: wrap,
      textarea: ta,
      getValue: () => ta.value,
      setValue,
      focus: () => ta.focus(),
      markError,
      clearMarks,
      flashSaved,
      refresh: render,
      destroy: () => onSettings(),
    };
  }

  /** Read-only highlighted code (for examples). */
  function block(code, { caption } = {}) {
    const pre = U.h("pre", { class: "code-block" }, U.h("code", { html: Tokenizer.highlight(MD.dedent(code)) }));
    return caption ? U.h("div", null, pre, U.h("p", { class: "code-caption" }, caption)) : pre;
  }

  return { create, block };
})();
