/* =========================================================
   markdown.js: a tiny, safe Markdown renderer for lesson text.

   Supported:
     **bold**, `code`, [link](#/route), [[glossary term]],
     [[term|shown text]], - lists, 1. lists, > quotes,
     ### headings, ```code blocks```, | simple | tables |
   Not supported on purpose: italics (harder to read).
   All text is escaped first, so lesson text can't inject HTML.
   ========================================================= */
const MD = (() => {
  /** Remove shared indentation from a template string. */
  function dedent(str) {
    const lines = String(str).replace(/\r\n/g, "\n").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    let min = Infinity;
    for (const line of lines) {
      if (!line.trim()) continue;
      const indent = line.match(/^ */)[0].length;
      min = Math.min(min, indent);
    }
    if (!isFinite(min)) min = 0;
    return lines.map((l) => l.slice(min)).join("\n");
  }

  function inline(text) {
    const codes = [];
    let s = text.replace(/`([^`]+)`/g, (_, c) => {
      codes.push(c);
      return `\u0000${codes.length - 1}\u0000`;
    });
    s = U.escapeHtml(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, term, label) =>
      `<button type="button" class="term-btn" data-term="${term.trim()}">${label || term}</button>`);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const internal = url.startsWith("#/");
      const external = /^https:\/\//.test(url);
      if (!internal && !external) return label;
      return external
        ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : `<a href="${url}">${label}</a>`;
    });
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => {
      const c = codes[Number(i)];
      const html = typeof Tokenizer !== "undefined" ? Tokenizer.highlight(c) : U.escapeHtml(c);
      return `<code>${html}</code>`;
    });
    return s;
  }

  function codeBlock(code, lang) {
    const html = lang === "text" || typeof Tokenizer === "undefined"
      ? U.escapeHtml(code)
      : Tokenizer.highlight(code);
    return `<pre class="code-block" data-lang="${U.escapeHtml(lang || "js")}"><code>${html}</code></pre>`;
  }

  const isBlockStart = (line) =>
    /^```/.test(line) || /^#{2,4}\s/.test(line) || /^\s*[-*]\s+/.test(line) ||
    /^\s*\d+\.\s+/.test(line) || /^>\s?/.test(line) || /^\|/.test(line);

  function render(md) {
    const lines = dedent(md).split("\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];

      if (/^```/.test(line)) {
        const lang = line.slice(3).trim();
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        out.push(codeBlock(buf.join("\n"), lang));
        continue;
      }

      if (!line.trim()) { i++; continue; }

      const head = line.match(/^(#{2,4})\s+(.*)$/);
      if (head) {
        const level = Math.min(4, head[1].length + 1);
        out.push(`<h${level}>${inline(head[2])}</h${level}>`);
        i++;
        continue;
      }

      if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
        const ordered = /^\s*\d+\.\s+/.test(line);
        const re = ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;
        const items = [];
        while (i < lines.length && (re.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
          if (re.test(lines[i])) items.push(lines[i].replace(re, ""));
          else items[items.length - 1] += " " + lines[i].trim();
          i++;
        }
        const tag = ordered ? "ol" : "ul";
        out.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</${tag}>`);
        continue;
      }

      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, "")); i++; }
        out.push(`<blockquote class="callout"><div class="md">${render(buf.join("\n"))}</div></blockquote>`);
        continue;
      }

      if (/^\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        out.push(table(rows));
        continue;
      }

      const buf = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) { buf.push(lines[i]); i++; }
      out.push(`<p>${inline(buf.join(" "))}</p>`);
    }
    return out.join("");
  }

  function table(rows) {
    const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    const body = rows.filter((r) => !/^\|\s*:?-{2,}/.test(r));
    const [head, ...rest] = body;
    const th = cells(head).map((c) => `<th>${inline(c)}</th>`).join("");
    const trs = rest.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("");
    return `<div class="table-wrap"><table class="md-table"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></div>`;
  }

  /** Plain text for read-aloud. Code blocks become a short spoken note. */
  function toSpeech(md) {
    return dedent(md)
      .replace(/```[\s\S]*?```/g, " (There is a code example here.) ")
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
      .replace(/\[\[([^\]]+)\]\]/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*[-*]\s+/gm, "")
      .replace(/^#+\s+/gm, "")
      .replace(/^>\s?/gm, "")
      .replace(/\|/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /** Make an element from Markdown. */
  function el(md, cls = "md") {
    const div = document.createElement("div");
    div.className = cls;
    div.innerHTML = render(md);
    return div;
  }

  return { render, inline, el, dedent, toSpeech };
})();
