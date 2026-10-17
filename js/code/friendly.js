/* =========================================================
   friendly.js: turns JavaScript error messages into plain
   language with a suggestion. The original message is still
   shown underneath, because learning to read real errors is
   a real skill.
   ========================================================= */
const Friendly = (() => {
  function didYouMean(name, code, extra = []) {
    const pool = new Set([...Tokenizer.identifiers(code), ...extra,
      "console", "log", "Math", "return", "function", "const", "let", "length", "push", "true", "false"]);
    pool.delete(name);
    const lower = name.toLowerCase();
    for (const cand of pool) {
      if (cand.toLowerCase() === lower) return { name: cand, caseOnly: true };
    }
    let best = null;
    let bestD = Infinity;
    for (const cand of pool) {
      if (Math.abs(cand.length - name.length) > 2) continue;
      const d = U.levenshtein(lower, cand.toLowerCase());
      if (d < bestD) { bestD = d; best = cand; }
    }
    const allowed = name.length <= 4 ? 1 : 2;
    return best && bestD <= allowed ? { name: best, caseOnly: false } : null;
  }

  /**
   * err: { name, message, line? } from the runner
   * returns { title, body, line }
   */
  function explain(err, code = "", knownNames = []) {
    const msg = String(err && err.message || err || "");
    const name = err && err.name || "Error";
    let title = "Something stopped your code";
    let body = "";
    let m;

    if (name === "LoopLimit") {
      title = "A loop never stopped";
      body = "A loop kept running and running, so CodeHawks stopped it. Check that the loop's condition can become `false`. For example, a `for` loop usually needs `i++` so `i` keeps growing.";
    } else if (name === "Timeout") {
      title = "Your code took too long";
      body = "It ran for several seconds without finishing. A loop may never end, or a function may keep calling itself.";
    } else if ((m = msg.match(/^(\S+) is not defined/))) {
      const missing = m[1];
      title = `I can't find anything called \`${missing}\``;
      const guess = didYouMean(missing, code, knownNames);
      if (missing === "document" || missing === "window") {
        body = "This lesson runs your code without a web page, so `document` doesn't exist here. The Film Room chapter is where you work with web pages.";
      } else if (guess && guess.caseOnly) {
        body = `Did you mean \`${guess.name}\`? JavaScript cares about capital letters, so \`${missing}\` and \`${guess.name}\` are different names.`;
      } else if (guess) {
        body = `Did you mean \`${guess.name}\`? Check the spelling. Names must match exactly.`;
      } else {
        body = `JavaScript doesn't know \`${missing}\` yet. Create it first (for example \`let ${missing} = ...\`), or check the spelling. If it's text, put it in quotes: \`"${missing}"\`.`;
      }
    } else if ((m = msg.match(/Cannot access '([^']+)' before initialization/))) {
      title = `\`${m[1]}\` was used before it was created`;
      body = `Move the line that creates \`${m[1]}\` (with \`let\` or \`const\`) above the line that uses it. Code runs from top to bottom.`;
    } else if (/Assignment to constant variable/.test(msg)) {
      title = "A const can't be changed";
      body = "You tried to give a new value to something made with `const`. If the value needs to change, create it with `let` instead.";
    } else if ((m = msg.match(/(\S+) is not a function/))) {
      const what = m[1];
      title = `\`${what}\` is not a function`;
      if (/\.(map|filter|forEach|reduce|find|push|includes|join)$/.test(what)) {
        body = `\`${what.split(".").pop()}\` only works on arrays. Check that \`${what.split(".").slice(0, -1).join(".")}\` is an array (a list in square brackets).`;
      } else {
        body = `You put \`()\` after \`${what}\`, which means "run this function". But \`${what}\` isn't a function. Check the spelling, or check that it was created with \`function\`.`;
      }
    } else if ((m = msg.match(/Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?/))) {
      title = `Something is ${m[1]} (empty)`;
      body = m[2]
        ? `You asked for \`.${m[2]}\`, but the thing before the dot is \`${m[1]}\`. Check that the variable has a value, and that its name is spelled right.`
        : `You used a dot on something that is \`${m[1]}\`. Check the variable before the dot.`;
    } else if ((m = msg.match(/Cannot set propert(?:y|ies) of (undefined|null)(?: \(setting '([^']+)'\))?/))) {
      title = `Can't set a property on ${m[1]}`;
      body = `You tried to set ${m[2] ? `\`.${m[2]}\`` : "a property"} on something that is \`${m[1]}\`. Make sure the object exists first.`;
    } else if ((m = msg.match(/Identifier '([^']+)' has already been declared/))) {
      title = `\`${m[1]}\` was created twice`;
      body = `There are two \`let\`/\`const\`/\`function\` lines that create \`${m[1]}\`. Remove the extra one, or give one a different name. To change an existing variable, write \`${m[1]} = ...\` without \`let\`.`;
    } else if (/Maximum call stack size exceeded|too much recursion/.test(msg)) {
      title = "A function kept calling itself";
      body = "A function called itself over and over without stopping. If it calls itself on purpose (recursion), it needs a stopping case, like `if (n === 0) return 1;`.";
    } else if (/Invalid left-hand side in assignment/.test(msg)) {
      title = "Something odd is on the left of =";
      body = "A single `=` means \"store this value\". To compare two values, use `===`. For example: `if (down === 4)`.";
    } else if (/await is only valid/.test(msg)) {
      title = "`await` needs an async function";
      body = "Put the word `async` in front of `function` for any function that uses `await`.";
    } else if (/is not iterable/.test(msg)) {
      title = "This can't be looped over";
      body = "`for...of` and spreading (`...`) need an array or a string. Check that the value is a list.";
    } else if (/Unexpected end of input/.test(msg)) {
      title = "Your code ends too early";
      body = "Something was opened but never closed. Usually a missing `}` at the end of a function, or a missing `)`.";
    } else if (/missing \) after argument list/.test(msg)) {
      title = "A ) is missing";
      body = "A function call like `console.log(...)` is missing its closing `)`. Or two values are next to each other without a comma or `+` between them.";
    } else if ((m = msg.match(/Unexpected token '?([^'\s]+)'?/))) {
      title = `Something unexpected: \`${m[1]}\``;
      body = m[1] === "}" || m[1] === ")"
        ? `There's an extra \`${m[1]}\`, or something is missing just before it.`
        : `JavaScript didn't expect \`${m[1]}\` there. Look for a missing comma, bracket, or quote just before it.`;
    } else if (/Unexpected identifier/.test(msg)) {
      const word = (msg.match(/'([^']+)'/) || [])[1];
      title = "Two things are next to each other";
      body = `${word ? `Before \`${word}\` there` : "There"} may be a missing comma, operator (like \`+\`), or quote. If it's text, wrap it in quotes.`;
    } else if (/Unexpected string/.test(msg)) {
      title = "Two pieces of text are next to each other";
      body = "Put a `+` between them to join them, or a comma if they are separate values.";
    } else if (/Unexpected number/.test(msg)) {
      title = "A number is in an odd spot";
      body = "Names can't start with a number (`2pt` doesn't work, `twoPoint` does). Or a comma or operator is missing next to the number.";
    } else if (/Invalid or unexpected token/.test(msg)) {
      title = "A character JavaScript doesn't understand";
      body = "Often this is a curly quote (“ ”) copied from a document, or text that is missing its closing quote.";
    } else if (/Unexpected strict mode reserved word|Unexpected reserved word/.test(msg)) {
      title = "A reserved word is in the wrong place";
      body = "Words like `let`, `class`, `return`, and `await` have special meanings, so they can't be used as names.";
    } else if (name === "SyntaxError") {
      title = "JavaScript couldn't read this code";
      body = "There's a typo in the shape of the code (a missing bracket, quote, or comma). Look at the highlighted line and the line above it.";
    } else if (name === "RangeError") {
      title = "A value is out of range";
      body = "A number was too big, too small, or not allowed here.";
    } else if (name === "TypeError") {
      title = "A value is the wrong type";
      body = "You used a value in a way that doesn't fit what it is (for example, calling a number like a function).";
    } else {
      body = "Read the original message below. It often names the exact problem.";
    }

    return { title, body, line: err && err.line || null, raw: `${name}: ${msg}` };
  }

  return { explain, didYouMean };
})();
