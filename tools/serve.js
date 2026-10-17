/* =========================================================
   serve.js: a tiny web server for CodeHawks (no installs).

   Why: browsers only allow game controllers on "secure"
   pages, and http://127.0.0.1 counts as secure. Opening the
   index.html file directly also works in Chrome and Edge,
   but this is the most reliable way.

   Run:  node tools/serve.js          (then open the link)
         node tools/serve.js --open   (opens your browser)
   Stop: press Ctrl+C in this window.

   This is Node.js: JavaScript running outside the browser.
   ========================================================= */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const ROOT = path.join(__dirname, "..");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const server = http.createServer((req, res) => {
  let urlPath = "/";
  try { urlPath = decodeURIComponent(req.url.split("?")[0]); } catch (e) { /* bad URL */ }
  if (urlPath === "/") urlPath = "/index.html";
  const file = path.normalize(path.join(ROOT, urlPath));
  // Only serve files inside the project, and never hidden ones like the .git folder.
  const inside = file.startsWith(ROOT + path.sep);
  const hidden = path.relative(ROOT, file).split(path.sep).some((part) => part.startsWith("."));
  if (!inside || hidden) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found: " + urlPath);
      return;
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
});

function openBrowser(url) {
  const cmd = process.platform === "win32" ? `start "" "${url}"` : process.platform === "darwin" ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

// Is CodeHawks already running on this port? (For example, if
// start.bat was double-clicked twice.) The browser saves your
// progress separately for each address, so reusing the same
// address keeps all your progress in one place.
function isCodeHawks(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: "127.0.0.1", port, path: "/", timeout: 1500 }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => { body += chunk; if (body.length > 4000) res.destroy(); });
      res.on("close", () => resolve(/<title>CodeHawks/.test(body)));
    });
    req.on("timeout", () => req.destroy());
    req.on("error", () => resolve(false));
  });
}

const FIRST_PORT = Number(process.env.PORT) || 1212;

function listen(port, triesLeft) {
  // Each try adds its own listeners, so remove the other one when a try
  // ends. Otherwise a failed try's message would print later too.
  const onError = async (err) => {
    server.removeListener("listening", onListening);
    if (err.code === "EADDRINUSE" && (await isCodeHawks(port))) {
      const url = `http://127.0.0.1:${port}/`;
      console.log("");
      console.log(`  CodeHawks is already running at ${url}`);
      if (process.argv.includes("--open")) { console.log("  Opening it in your browser."); openBrowser(url); }
      console.log("");
      setTimeout(() => process.exit(0), 4000); // time to read the message
      return;
    }
    if (err.code === "EADDRINUSE" && triesLeft > 0) { listen(port + 1, triesLeft - 1); return; }
    console.error("Could not start the server:", err.message);
    process.exit(1);
  };
  const onListening = () => {
    server.removeListener("error", onError);
    const url = `http://127.0.0.1:${port}/`;
    console.log("");
    console.log("  CodeHawks is running!");
    console.log(`  Open this in Chrome or Edge:  ${url}`);
    console.log("  Keep this window open while you play. Press Ctrl+C to stop.");
    if (port !== FIRST_PORT) {
      console.log("");
      console.log(`  Note: another program is using port ${FIRST_PORT}, so this is a different address.`);
      console.log("  Your browser saves progress separately for each address.");
    }
    console.log("");
    if (process.argv.includes("--open")) openBrowser(url);
  };
  server.once("error", onError);
  server.once("listening", onListening);
  server.listen(port, "127.0.0.1");
}

listen(FIRST_PORT, 10);
