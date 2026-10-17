/* =========================================================
   guard.js: protects against loops that never end.

   Before your code runs, every while (...) and for (;;)
   condition gets a counter added:
       while (x < 10)    becomes    while (__guard(1) && (x < 10))
   __guard counts how many times the loop ran. Past a limit it
   stops the code with a friendly message instead of freezing.
   Nothing is added on new lines, so line numbers stay the same.
   ========================================================= */
const Guard = (() => {
  function instrument(src) {
    const tokens = Tokenizer.tokenize(src);
    const sig = tokens.filter((t) => t.type !== "ws" && t.type !== "comment");
    const inserts = []; // { at, text }
    let loopId = 0;

    const matchParen = (startIdx) => {
      // sig[startIdx] is "(" ; returns index of the matching ")"
      let depth = 0;
      for (let k = startIdx; k < sig.length; k++) {
        const t = sig[k];
        if (t.type !== "punct") continue;
        if (t.value === "(") depth++;
        else if (t.value === ")") { depth--; if (depth === 0) return k; }
      }
      return -1;
    };

    for (let k = 0; k < sig.length; k++) {
      const t = sig[k];
      if (t.type !== "keyword" || (t.value !== "while" && t.value !== "for")) continue;
      let open = k + 1;
      if (t.value === "for" && sig[open] && sig[open].type === "keyword" && sig[open].value === "await") continue;
      if (!sig[open] || sig[open].value !== "(") continue;
      const close = matchParen(open);
      if (close < 0) continue;
      const id = ++loopId;

      if (t.value === "while") {
        inserts.push({ at: sig[open].end, text: `__guard(${id}) && (` });
        inserts.push({ at: sig[close].start, text: ")" });
        continue;
      }

      // for: find the two top-level semicolons inside ( ... )
      const semis = [];
      let depth = 0;
      for (let m = open + 1; m < close; m++) {
        const s = sig[m];
        if (s.type === "punct") {
          if (s.value === "(" || s.value === "[" || s.value === "{") depth++;
          else if (s.value === ")" || s.value === "]" || s.value === "}") depth--;
          else if (s.value === ";" && depth === 0) semis.push(m);
        }
      }
      if (semis.length !== 2) continue; // for...of / for...in: they always end
      const a = sig[semis[0]];
      const b = sig[semis[1]];
      const condEmpty = semis[1] === semis[0] + 1;
      if (condEmpty) {
        inserts.push({ at: a.end, text: ` __guard(${id}) ` });
      } else {
        inserts.push({ at: a.end, text: ` __guard(${id}) && (` });
        inserts.push({ at: b.start, text: ")" });
      }
    }

    if (!inserts.length) return { code: src, loops: 0 };
    inserts.sort((x, y) => x.at - y.at);
    let out = "";
    let last = 0;
    for (const ins of inserts) {
      out += src.slice(last, ins.at) + ins.text;
      last = ins.at;
    }
    out += src.slice(last);
    return { code: out, loops: loopId };
  }

  /** A counter function for one run of code. */
  function make(limit) {
    let counts = Object.create(null);
    function __guard(id) {
      const n = (counts[id] = (counts[id] || 0) + 1);
      if (n > limit) {
        const err = new Error(`A loop ran more than ${limit.toLocaleString()} times, so CodeHawks stopped it.`);
        err.name = "LoopLimit";
        throw err;
      }
      return true;
    }
    __guard.reset = () => { counts = Object.create(null); };
    return __guard;
  }

  return { instrument, make };
})();
