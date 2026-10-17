/* =========================================================
   practice-templates.js: starting points for the Practice
   Field. A blank page is the hardest place to start, so
   every template already works and ends with a "Try it"
   idea for what to change.
   ========================================================= */
const PracticeTemplates = [
  {
    id: "scratchpad",
    name: "Scratchpad",
    mode: "console",
    desc: "Plain JavaScript. Output shows in the Console.",
    js: `// The Practice Field: write any JavaScript you like.
// Press Run (or Ctrl+Enter) and the output shows up in the Console.

console.log("Practice makes permanent.");

// Try it: make a variable with your favorite player's number and print it.
`,
  },
  {
    id: "drive-stats",
    name: "Drive stats calculator",
    mode: "console",
    desc: "Arrays and functions: total, longest, and average.",
    js: `// A drive is a list of plays: yards gained on each one.
const drive = [4, 12, -3, 7, 25, 2, 9];

function totalYards(plays) {
  let total = 0;
  for (const yards of plays) {
    total += yards;
  }
  return total;
}

function longestPlay(plays) {
  return Math.max(...plays);
}

console.log("Plays:", drive.length);
console.log("Total yards:", totalYards(drive));
console.log("Longest play:", longestPlay(drive));
console.log("Average:", (totalYards(drive) / drive.length).toFixed(1));

// Try it: write explosivePlays(plays) that returns only plays of 20+ yards.
`,
  },
  {
    id: "scoreboard-page",
    name: "Scoreboard web page",
    mode: "web",
    desc: "HTML, CSS, and JavaScript: a page with buttons.",
    html: `<h1>Game Day</h1>
<div class="board">
  <div class="team"><span class="abbr">HWK</span><span id="home" class="score">0</span></div>
  <div class="team"><span class="abbr">IRN</span><span id="away" class="score">0</span></div>
</div>
<p>
  <button data-team="home" data-points="6">HWK touchdown</button>
  <button data-team="home" data-points="3">HWK field goal</button>
  <button data-team="away" data-points="6">IRN touchdown</button>
  <button data-team="away" data-points="3">IRN field goal</button>
</p>
`,
    css: `.board { display: flex; gap: 16px; margin: 12px 0; flex-wrap: wrap; }
.team {
  background: #002244;
  border: 2px solid #69be28;
  border-radius: 12px;
  padding: 12px 18px;
  text-align: center;
  min-width: 110px;
}
.abbr { display: block; color: #a5acaf; font-weight: 700; }
.score { font-size: 48px; font-weight: 800; color: #ffd166; }
button { margin: 4px 4px 0 0; }
`,
    js: `const scores = { home: 0, away: 0 };

for (const button of document.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    const team = button.dataset.team;
    scores[team] += Number(button.dataset.points);
    document.querySelector("#" + team).textContent = scores[team];
  });
}

// Try it: add a "Safety (+2)" button for each team in the HTML tab.
`,
  },
  {
    id: "canvas-game",
    name: "Canvas game: run the ball",
    mode: "web",
    desc: "Your own game loop with the arrow keys, a defender, and touchdowns.",
    html: `<canvas id="game" width="480" height="270"></canvas>
<p class="hint">Click the field, then use the arrow keys. Reach the end zone on the right!</p>
<p>Touchdowns: <strong id="tds">0</strong></p>
`,
    css: `canvas {
  display: block;
  width: 100%;
  max-width: 480px;
  background: #2f7a3b;
  border: 2px solid white;
  border-radius: 8px;
}
.hint { color: #a9b8c9; }
`,
    js: `// Everything from Chapters 6 to 8, in one small game.
const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

const runner = { x: 40, y: 135, speed: 140, r: 9 };
const defender = { x: 300, y: 135, speed: 95, r: 9 };
const keys = {};
let touchdowns = 0;

document.addEventListener("keydown", (e) => { keys[e.key] = true; });
document.addEventListener("keyup", (e) => { keys[e.key] = false; });

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function chase(d, target, dt) {
  const dx = target.x - d.x;
  const dy = target.y - d.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 1) return;
  d.x += (dx / dist) * d.speed * dt;
  d.y += (dy / dist) * d.speed * dt;
}

function reset() {
  runner.x = 40;
  runner.y = 135;
  defender.x = 300;
  defender.y = 60 + Math.random() * 150;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  // 1. read input
  let ix = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
  let iy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
  const len = Math.sqrt(ix * ix + iy * iy);
  if (len > 0) { ix /= len; iy /= len; }

  // 2. update
  runner.x = clamp(runner.x + ix * runner.speed * dt, 10, canvas.width - 10);
  runner.y = clamp(runner.y + iy * runner.speed * dt, 10, canvas.height - 10);
  chase(defender, runner, dt);
  const dx = runner.x - defender.x;
  const dy = runner.y - defender.y;
  if (Math.sqrt(dx * dx + dy * dy) < runner.r + defender.r) {
    console.log("Tackled! Back to the start.");
    reset();
  }
  if (runner.x > canvas.width - 40) {
    touchdowns++;
    document.querySelector("#tds").textContent = touchdowns;
    console.log("TOUCHDOWN! Number " + touchdowns);
    defender.speed += 10; // the defense gets faster
    reset();
  }

  // 3. draw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#002244";
  ctx.fillRect(canvas.width - 40, 0, 40, canvas.height); // end zone
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  for (let x = 40; x < canvas.width - 40; x += 40) ctx.fillRect(x, 0, 2, canvas.height);
  drawPlayer(runner, "#69be28");
  drawPlayer(defender, "#f3f4f6");

  requestAnimationFrame(frame);
}

function drawPlayer(p, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
}

requestAnimationFrame(frame);

// Try it: add a second defender, or make the runner faster while Shift is held.
`,
  },
  {
    id: "gamepad-test",
    name: "Controller tester",
    mode: "web",
    desc: "Read a game controller with the Gamepad API, like CodeHawks does.",
    html: `<h2>Controller tester</h2>
<p id="status">Press any button on your controller.</p>
<canvas id="pad" width="360" height="200"></canvas>
<ul id="buttons"></ul>
`,
    css: `canvas { display: block; background: #071322; border-radius: 10px; max-width: 100%; }
#buttons { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; padding: 0; }
#buttons li { padding: 4px 10px; border-radius: 99px; background: #18304f; }
#buttons li.on { background: #69be28; color: #082010; font-weight: 700; }
`,
    js: `// The Gamepad API: the browser doesn't send button events.
// Instead, we ask for the controller's state every frame ("polling").
const NAMES = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "Back", "Start", "LS", "RS", "Up", "Down", "Left", "Right"];
const canvas = document.querySelector("#pad");
const ctx = canvas.getContext("2d");
const list = document.querySelector("#buttons");
const items = NAMES.map((name) => {
  const li = document.createElement("li");
  li.textContent = name;
  list.append(li);
  return li;
});

function getPad() {
  if (!navigator.getGamepads) return null;
  for (const pad of navigator.getGamepads()) {
    if (pad) return pad;
  }
  return null;
}

function drawStick(cx, cy, x, y) {
  ctx.strokeStyle = "#2f5482";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#69be28";
  ctx.beginPath();
  ctx.arc(cx + x * 40, cy + y * 40, 12, 0, Math.PI * 2);
  ctx.fill();
}

function frame() {
  const pad = getPad();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (pad) {
    document.querySelector("#status").textContent = "Connected: " + pad.id;
    drawStick(90, 100, pad.axes[0] || 0, pad.axes[1] || 0);
    drawStick(270, 100, pad.axes[2] || 0, pad.axes[3] || 0);
    pad.buttons.forEach((b, i) => {
      if (items[i]) items[i].classList.toggle("on", b.pressed);
    });
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Try it: print "Hike!" to the console when the A button is first pressed.
// (Hint: remember last frame's value, and check pressed && !wasPressed.)
`,
  },
];
