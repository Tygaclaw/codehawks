/* =========================================================
   tokenizer.js: splits JavaScript code into "tokens"
   (words, numbers, strings, symbols).

   Used for:
   - syntax highlighting (colors in the editor)
   - the loop guard (finding for/while loops)
   - bracket checks for friendlier error messages
   ========================================================= */
const Tokenizer = (() => {
  const KEYWORDS = new Set([
    "break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete", "do",
    "else", "export", "extends", "finally", "for", "function", "if", "import", "in", "instanceof",
    "let", "new", "of", "return", "static", "super", "switch", "this", "throw", "try", "typeof",
    "var", "void", "while", "with", "yield", "async", "await",
  ]);
  const LITERALS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
  const REGEX_AFTER_KEYWORD = new Set(["return", "typeof", "case", "do", "else", "in", "of", "new", "delete", "void", "throw", "instanceof", "yield", "await"]);
  const OPS = [
    ">>>=", "...", "===", "!==", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??=",
    "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "**", "<<", ">>",
    "+", "-", "*", "/", "%", "=", "<", ">", "!", "&", "|", "^", "~", "?", ":",
  ];
  const PUNCT = new Set(["(", ")", "[", "]", "{", "}", ";", ",", "."]);
  const NUM_RE = /^(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?)n?/;
  // Real JavaScript identifier rules (so curly quotes are NOT names).
  const ID_RE = /^[\p{ID_Start}$_][\p{ID_Continue}$‌‍]*/u;

  /**
   * Returns tokens: { type, value, start, end }
   * types: ws, comment, string, template, number, regex, ident,
   *        keyword, literal, punct, op, bad
   */
  function tokenize(src) {
    const tokens = [];
    const braceStack = []; // "brace" or "template" (to handle `${ ... }`)
    let i = 0;
    let lastSig = null;    // last token that isn't whitespace/comment

    const push = (type, start, end) => {
      const t = { type, value: src.slice(start, end), start, end };
      tokens.push(t);
      if (type !== "ws" && type !== "comment") lastSig = t;
      return t;
    };

    function readTemplate(start) {
      // i points just after "`" or "}" that resumes a template
      let j = start;
      while (j < src.length) {
        const c = src[j];
        if (c === "\\") { j += 2; continue; }
        if (c === "`") { return { end: j + 1, closed: true, interp: false }; }
        if (c === "$" && src[j + 1] === "{") { return { end: j + 2, closed: false, interp: true }; }
        j++;
      }
      return { end: src.length, closed: false, interp: false };
    }

    function regexAllowed() {
      if (!lastSig) return true;
      if (lastSig.type === "keyword") return REGEX_AFTER_KEYWORD.has(lastSig.value);
      if (lastSig.type === "punct") return lastSig.value !== ")" && lastSig.value !== "]" && lastSig.value !== "}";
      if (lastSig.type === "op") return lastSig.value !== "++" && lastSig.value !== "--";
      return false;
    }

    while (i < src.length) {
      const c = src[i];
      const rest = src.slice(i, i + 4);

      // whitespace
      if (/\s/.test(c)) {
        let j = i + 1;
        while (j < src.length && /\s/.test(src[j])) j++;
        push("ws", i, j);
        i = j;
        continue;
      }

      // comments
      if (c === "/" && src[i + 1] === "/") {
        let j = src.indexOf("\n", i);
        if (j === -1) j = src.length;
        push("comment", i, j);
        i = j;
        continue;
      }
      if (c === "/" && src[i + 1] === "*") {
        let j = src.indexOf("*/", i + 2);
        j = j === -1 ? src.length : j + 2;
        push("comment", i, j);
        i = j;
        continue;
      }

      // strings
      if (c === "\"" || c === "'") {
        let j = i + 1;
        let ok = false;
        while (j < src.length) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === c) { ok = true; j++; break; }
          if (src[j] === "\n") break;
          j++;
        }
        const t = push("string", i, j);
        if (!ok) t.unclosed = true;
        i = j;
        continue;
      }

      // template literals
      if (c === "`") {
        const r = readTemplate(i + 1);
        const t = push("template", i, r.end);
        if (r.interp) braceStack.push("template");
        if (!r.closed && !r.interp) t.unclosed = true;
        i = r.end;
        continue;
      }
      if (c === "}" && braceStack.length && braceStack[braceStack.length - 1] === "template") {
        braceStack.pop();
        const r = readTemplate(i + 1);
        const t = push("template", i, r.end);
        if (r.interp) braceStack.push("template");
        if (!r.closed && !r.interp) t.unclosed = true;
        i = r.end;
        continue;
      }

      // numbers
      if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1] || ""))) {
        const m = src.slice(i).match(NUM_RE);
        if (m) {
          push("number", i, i + m[0].length);
          i += m[0].length;
          continue;
        }
      }

      // identifiers and keywords
      const idm = ID_RE.exec(src.slice(i, i + 200));
      if (idm) {
        const word = idm[0];
        const prevIsDot = lastSig && lastSig.type === "punct" && lastSig.value === "." ;
        const prevIsOptional = lastSig && lastSig.type === "op" && lastSig.value === "?.";
        let type = "ident";
        if (!prevIsDot && !prevIsOptional) {
          if (KEYWORDS.has(word)) type = "keyword";
          else if (LITERALS.has(word)) type = "literal";
        }
        push(type, i, i + word.length);
        i += word.length;
        continue;
      }

      // regex literal
      if (c === "/" && regexAllowed()) {
        let j = i + 1;
        let inClass = false;
        let ok = false;
        while (j < src.length) {
          const d = src[j];
          if (d === "\\") { j += 2; continue; }
          if (d === "\n") break;
          if (d === "[") inClass = true;
          else if (d === "]") inClass = false;
          else if (d === "/" && !inClass) { ok = true; j++; break; }
          j++;
        }
        if (ok) {
          while (j < src.length && /[a-z]/i.test(src[j])) j++;
          push("regex", i, j);
          i = j;
          continue;
        }
      }

      // punctuation
      if (PUNCT.has(c)) {
        if (c === "{") braceStack.push("brace");
        if (c === "}" && braceStack.length) braceStack.pop();
        push("punct", i, i + 1);
        i++;
        continue;
      }

      // operators
      const op = OPS.find((o) => rest.startsWith(o));
      if (op) {
        push("op", i, i + op.length);
        i += op.length;
        continue;
      }

      // anything else (for example curly quotes from copy-paste)
      push("bad", i, i + 1);
      i++;
    }
    return tokens;
  }

  /** HTML with <span class="tok-..."> for colors. */
  function highlight(src) {
    const tokens = tokenize(src);
    let out = "";
    for (let k = 0; k < tokens.length; k++) {
      const t = tokens[k];
      const v = U.escapeHtml(t.value);
      let cls = null;
      switch (t.type) {
        case "keyword": cls = "keyword"; break;
        case "string": cls = "string"; break;
        case "template": cls = "template"; break;
        case "number": cls = "number"; break;
        case "literal": cls = "literal"; break;
        case "comment": cls = "comment"; break;
        case "regex": cls = "regex"; break;
        case "punct": cls = "punct"; break;
        case "op": cls = "operator"; break;
        case "ident": {
          let n = k + 1;
          while (n < tokens.length && (tokens[n].type === "ws" || tokens[n].type === "comment")) n++;
          const next = tokens[n];
          let p = k - 1;
          while (p >= 0 && (tokens[p].type === "ws" || tokens[p].type === "comment")) p--;
          const prev = tokens[p];
          if (next && next.type === "punct" && next.value === "(") cls = "fn";
          else if (prev && ((prev.type === "punct" && prev.value === ".") || (prev.type === "op" && prev.value === "?."))) cls = "prop";
          break;
        }
        default: break;
      }
      out += cls ? `<span class="tok-${cls}">${v}</span>` : v;
    }
    return out;
  }

  function lineOf(src, index) {
    let line = 1;
    for (let k = 0; k < index && k < src.length; k++) if (src[k] === "\n") line++;
    return line;
  }

  /**
   * Finds the first bracket / quote problem, like a ( that
   * never closes. Returns { line, message } or null.
   */
  function checkBrackets(src) {
    const tokens = tokenize(src);
    const stack = [];
    const pairs = { ")": "(", "]": "[", "}": "{" };
    const names = { "(": "parenthesis (", "[": "square bracket [", "{": "curly brace {", ")": "parenthesis )", "]": "square bracket ]", "}": "curly brace }" };
    for (const t of tokens) {
      if ((t.type === "string" || t.type === "template") && t.unclosed) {
        return { line: lineOf(src, t.start), message: `This text (string) starts with ${t.value[0]} but never closes. Add a matching ${t.value[0] === "`" ? "`" : t.value[0]} at the end.` };
      }
      if (t.type === "bad") {
        const curly = /[“”‘’]/.test(t.value);
        return {
          line: lineOf(src, t.start),
          message: curly
            ? `This line has a curly quote (${t.value}). JavaScript needs straight quotes: " or '. This often happens when code is copied from a website or document.`
            : `JavaScript doesn't understand the character "${t.value}" here.`,
        };
      }
      if (t.type === "punct" || t.type === "template") {
        const v = t.type === "template" ? null : t.value;
        if (v === "(" || v === "[" || v === "{") stack.push(t);
        else if (v === ")" || v === "]" || v === "}") {
          const open = stack.pop();
          if (!open) return { line: lineOf(src, t.start), message: `There is an extra ${names[v]} here with nothing to close. Delete it, or check the line above for a missing opening ${pairs[v]}.` };
          if (open.value !== pairs[v]) {
            return { line: lineOf(src, t.start), message: `This ${names[v]} doesn't match the ${names[open.value]} on line ${lineOf(src, open.start)}. One of them is missing its partner.` };
          }
        }
      }
    }
    if (stack.length) {
      const open = stack[stack.length - 1];
      const closer = { "(": ")", "[": "]", "{": "}" }[open.value];
      return { line: lineOf(src, open.start), message: `This ${names[open.value]} is never closed. Add a ${closer} where this part ends.` };
    }
    return null;
  }

  /** Simple colors for HTML (tags, attributes, text in quotes, comments). */
  function highlightHTML(src) {
    let out = "";
    const re = /(<!--[\s\S]*?(?:-->|$))|(<\/?)([a-zA-Z][\w-]*)([^>]*)(>?)/g;
    let last = 0;
    let m;
    while ((m = re.exec(src))) {
      out += U.escapeHtml(src.slice(last, m.index));
      if (m[1]) {
        out += `<span class="tok-comment">${U.escapeHtml(m[1])}</span>`;
      } else {
        const attrs = U.escapeHtml(m[4])
          .replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)/g, '<span class="tok-string">$1</span>')
          .replace(/(^|\s)([a-zA-Z_:][\w:.-]*)(?==)/g, '$1<span class="tok-prop">$2</span>');
        out += `<span class="tok-punct">${U.escapeHtml(m[2])}</span><span class="tok-keyword">${m[3]}</span>${attrs}<span class="tok-punct">${U.escapeHtml(m[5])}</span>`;
      }
      last = re.lastIndex;
      if (m[0] === "") re.lastIndex++;
    }
    return out + U.escapeHtml(src.slice(last));
  }

  /** Simple colors for CSS (selectors, properties, values, comments). */
  function highlightCSS(src) {
    let out = "";
    let depth = 0;
    let i = 0;
    while (i < src.length) {
      if (src.startsWith("/*", i)) {
        let j = src.indexOf("*/", i + 2);
        j = j === -1 ? src.length : j + 2;
        out += `<span class="tok-comment">${U.escapeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      const c = src[i];
      if (c === "{" || c === "}") {
        depth += c === "{" ? 1 : -1;
        if (depth < 0) depth = 0;
        out += `<span class="tok-punct">${c}</span>`;
        i++;
        continue;
      }
      // read a chunk up to the next special character
      let j = i;
      while (j < src.length && !"{};".includes(src[j]) && !src.startsWith("/*", j)) j++;
      if (src[j] === ";") j++;
      const chunk = src.slice(i, j);
      if (depth === 0) {
        out += `<span class="tok-fn">${U.escapeHtml(chunk)}</span>`;
      } else {
        const colon = chunk.indexOf(":");
        if (colon > -1) {
          out += `<span class="tok-prop">${U.escapeHtml(chunk.slice(0, colon))}</span><span class="tok-punct">:</span>` +
            `<span class="tok-number">${U.escapeHtml(chunk.slice(colon + 1))}</span>`;
        } else {
          out += U.escapeHtml(chunk);
        }
      }
      i = j;
    }
    return out;
  }

  /** All identifier names used in some code (for "did you mean"). */
  function identifiers(src) {
    const set = new Set();
    for (const t of tokenize(src)) if (t.type === "ident") set.add(t.value);
    return Array.from(set);
  }

  return { tokenize, highlight, highlightHTML, highlightCSS, checkBrackets, identifiers, lineOf, KEYWORDS };
})();
