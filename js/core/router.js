/* =========================================================
   router.js: shows the right screen for the address bar.
   Routes look like  #/lesson/ch1-hike  (a "hash" route).
   Hash routes work even when you open index.html directly.
   ========================================================= */
const Router = (() => {
  const routes = [];
  let cleanup = null;
  let currentPath = null;

  /** add("/lesson/:id", renderFn) — ":id" becomes params.id */
  function add(pattern, render) {
    const keys = [];
    const re = new RegExp("^" + pattern.replace(/:[a-zA-Z]+/g, (m) => { keys.push(m.slice(1)); return "([^/]+)"; }) + "/?$");
    routes.push({ pattern, re, keys, render });
  }

  function parse(hash) {
    const path = (hash || "").replace(/^#/, "") || "/home";
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) {
        const params = {};
        r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        return { route: r, params, path };
      }
    }
    return null;
  }

  function resolve() {
    const found = parse(location.hash);
    if (!found) { go("/home", true); return; }
    if (typeof cleanup === "function") {
      try { cleanup(); } catch (err) { console.error(err); }
    }
    cleanup = null;
    currentPath = found.path;
    const main = document.getElementById("main");
    U.clear(main);
    main.scrollTop = 0;
    document.documentElement.classList.remove("in-lesson", "in-game");
    Speech.stop();
    try {
      cleanup = found.route.render(found.params, main) || null;
    } catch (err) {
      console.error(err);
      main.append(U.h("div", { class: "page" },
        U.h("h1", null, "Something went wrong on this page"),
        U.h("p", { class: "muted" }, "This is a bug in CodeHawks, not something you did. Try going home."),
        U.h("pre", { class: "code-block" }, String(err && err.stack || err)),
        U.h("a", { class: "btn btn-primary", href: "#/home" }, "Go home")));
    }
    Settings.apply();
    Bus.emit("route:change", found);
    // Move focus to the page for screen readers and keyboard users.
    if (!main.contains(document.activeElement)) main.focus({ preventScroll: true });
  }

  function go(path, replace = false) {
    const hash = "#" + path;
    if (replace) {
      history.replaceState(null, "", hash);
      resolve();
    } else if (location.hash === hash) {
      resolve();
    } else {
      location.hash = hash;
    }
  }

  function start() {
    window.addEventListener("hashchange", resolve);
    resolve();
  }

  return { add, go, start, current: () => currentPath, refresh: resolve };
})();
