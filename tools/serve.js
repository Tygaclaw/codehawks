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
  if (!file.startsWith(ROOT)) {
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

function listen(port, triesLeft) {
  server.once("error", (err) => {
    if (err.code === "EADDRINUSE" && triesLeft > 0) listen(port + 1, triesLeft - 1);
    else { console.error("Could not start the server:", err.message); process.exit(1); }
  });
  server.listen(port, "127.0.0.1", () => {
    const url = `http://127.0.0.1:${port}/`;
    console.log("");
    console.log("  CodeHawks is running!");
    console.log(`  Open this in Chrome or Edge:  ${url}`);
    console.log("  Keep this window open while you play. Press Ctrl+C to stop.");
    console.log("");
    if (process.argv.includes("--open")) openBrowser(url);
  });
}

listen(Number(process.env.PORT) || 1212, 10);
