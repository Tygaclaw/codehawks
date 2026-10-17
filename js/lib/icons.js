/* =========================================================
   icons.js: simple line icons drawn as SVG paths (24x24 grid).
   Icons.el("home") returns an <svg> element.
   ========================================================= */
const Icons = (() => {
  // Each entry is a list of path "d" strings. A leading "F:" means "filled".
  const P = {
    home: ["M3 11l9-7.5L21 11", "M5.5 9.5V20h5v-6h3v6h5V9.5"],
    learn: ["M2.5 5.5h6a3.5 3.5 0 0 1 3.5 3.5v11a2.6 2.6 0 0 0-2.6-2.6H2.5z", "M21.5 5.5h-6A3.5 3.5 0 0 0 12 9v11a2.6 2.6 0 0 1 2.6-2.6h6.9z"],
    play: ["M7 9.5h10a4.5 4.5 0 0 1 4.5 4.5v.6a3.2 3.2 0 0 1-5.6 2.1L14.5 15h-5l-1.4 1.7a3.2 3.2 0 0 1-5.6-2.1V14A4.5 4.5 0 0 1 7 9.5z", "M7.5 12v3.5", "M5.75 13.75h3.5", "M15.5 12.6h.01", "M17.6 14.6h.01"],
    playbook: ["M9 3.5h6v3H9z", "M8.5 5H5.5v15.5h13V5h-3", "M8.5 11h7", "M8.5 15h4.5"],
    football: ["M4.6 19.4C3.3 14 6.8 6.1 19.4 4.6c1.3 5.4-2.2 13.3-14.8 14.8z", "M9 15l6-6", "M10.2 11.8l2 2", "M12.2 9.8l2 2"],
    trophy: ["M8 4h8v5.5a4 4 0 0 1-8 0z", "M8 6H5.2a2.8 2.8 0 0 0 3 4", "M16 6h2.8a2.8 2.8 0 0 1-3 4", "M12 13.5v3.5", "M8.5 20.5h7", "M10 17h4v3.5h-4z"],
    settings: ["M4 6.5h9", "M17 6.5h3", "M4 12h3", "M11 12h9", "M4 17.5h11", "M19 17.5h1", "M15 4.5v4", "M9 10v4", "M17 15.5v4"],
    check: ["M5 12.5l4.5 4.5L19 7.5"],
    x: ["M6.5 6.5l11 11", "M17.5 6.5l-11 11"],
    lock: ["M6 11h12v9.5H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
    run: ["F:M8 5.5v13l11-6.5z"],
    reset: ["M4.5 12a7.5 7.5 0 1 0 2.2-5.3", "M4 4.5v4.5h4.5"],
    hint: ["M9.5 18h5", "M10.5 21h3", "M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"],
    eye: ["M2.5 12s3.6-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.6 6.5-9.5 6.5S2.5 12 2.5 12z", "M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z"],
    speaker: ["M4 9.5h3.5L12 5.5v13l-4.5-4H4z", "M15.5 9.2a4 4 0 0 1 0 5.6", "M18 6.8a7.5 7.5 0 0 1 0 10.4"],
    speakerOff: ["M4 9.5h3.5L12 5.5v13l-4.5-4H4z", "M16 9.5l5 5", "M21 9.5l-5 5"],
    stop: ["F:M7 7h10v10H7z"],
    clock: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M12 7.5V12l3 2"],
    note: ["M4.5 19.5h4L19 9l-4-4L4.5 15.5z", "M13.5 6.5l4 4"],
    chevronRight: ["M9.5 6l6 6-6 6"],
    chevronLeft: ["M14.5 6l-6 6 6 6"],
    chevronDown: ["M6 9.5l6 6 6-6"],
    arrowRight: ["M4.5 12h15", "M13.5 6l6 6-6 6"],
    arrowLeft: ["M19.5 12h-15", "M10.5 6l-6 6 6 6"],
    arrowUp: ["M12 19.5v-15", "M6 10.5l6-6 6 6"],
    arrowDown: ["M12 4.5v15", "M6 13.5l6 6 6-6"],
    star: ["M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"],
    flame: ["M12 3c.8 3.4 4.6 5 4.6 9.6a4.6 4.6 0 0 1-9.2 0c0-2.4 1.3-3.6 1.9-5 .9 1.3 1.8 1.8 1.8 1.8S10.7 6 12 3z"],
    shield: ["M12 3.2l7.5 2.8v5.6c0 4.4-3.2 7.9-7.5 9.2-4.3-1.3-7.5-4.8-7.5-9.2V6z", "M9 12l2 2 4-4"],
    target: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z", "M12 11.3a.7.7 0 1 0 0 1.4.7.7 0 0 0 0-1.4z"],
    flag: ["M5.5 21V4", "M5.5 4.5h11l-2 4 2 4h-11"],
    search: ["M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z", "M15.5 15.5l5 5"],
    download: ["M12 4v11", "M7 10.5l5 5 5-5", "M5 20h14"],
    upload: ["M12 20V9", "M7 13.5l5-5 5 5", "M5 4h14"],
    trash: ["M4.5 7h15", "M9.5 7V4.5h5V7", "M6.5 7l1 13h9l1-13"],
    info: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M12 11v5.5", "M12 7.8h.01"],
    warning: ["M12 4l9 16H3z", "M12 10v4.5", "M12 17.3h.01"],
    sparkles: ["M12 3.5l1.7 4.8 4.8 1.7-4.8 1.7L12 16.5l-1.7-4.8L5.5 10l4.8-1.7z", "M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"],
    keyboard: ["M3 6.5h18v11H3z", "M6.5 10h.01", "M10 10h.01", "M13.5 10h.01", "M17 10h.01", "M7.5 14h9"],
    menu: ["M4 6.5h16", "M4 12h16", "M4 17.5h16"],
    coffee: ["M4.5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z", "M15.5 10.5h1.5a2.3 2.3 0 0 1 0 4.6h-1.8", "M8 3.5v3", "M12 3.5v3"],
    skip: ["M5.5 5.5l8 6.5-8 6.5z", "M17.5 5.5v13"],
    code: ["M8.5 7l-5 5 5 5", "M15.5 7l5 5-5 5"],
    terminal: ["M3.5 5h17v14h-17z", "M7 10l3 2.5-3 2.5", "M12.5 15.5h4.5"],
    user: ["M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"],
    copy: ["M9 9h11v11H9z", "M15 9V4H4v11h5"],
    focus: ["M4 9V4h5", "M15 4h5v5", "M20 15v5h-5", "M9 20H4v-5"],
    unfocus: ["M9 4v5H4", "M20 9h-5V4", "M15 20v-5h5", "M4 15h5v5"],
    bolt: ["M13 3L5 13.5h6L10 21l8-10.5h-6z"],
    puzzle: ["M9.5 4.5h5v2.2a1.8 1.8 0 1 0 3.6 0V4.5h1.4v5h-2.2a1.8 1.8 0 1 0 0 3.6h2.2v6.4h-5v-2.2a1.8 1.8 0 1 0-3.6 0v2.2H4.5v-5h2.2a1.8 1.8 0 1 0 0-3.6H4.5v-6.4z"],
    bug: ["M8.5 9.5h7v6a3.5 3.5 0 0 1-7 0z", "M9.5 9.5V8a2.5 2.5 0 0 1 5 0v1.5", "M4.5 12h4", "M15.5 12h4", "M5 17l3.5-1.5", "M19 17l-3.5-1.5", "M5.5 7.5l3 2", "M18.5 7.5l-3 2"],
    quiz: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8", "M12 16.5h.01"],
    list: ["M9 6.5h11", "M9 12h11", "M9 17.5h11", "M4.5 6.5h.01", "M4.5 12h.01", "M4.5 17.5h.01"],
    gamepad: ["M7 9.5h10a4.5 4.5 0 0 1 4.5 4.5v.6a3.2 3.2 0 0 1-5.6 2.1L14.5 15h-5l-1.4 1.7a3.2 3.2 0 0 1-5.6-2.1V14A4.5 4.5 0 0 1 7 9.5z", "M7.5 12v3.5", "M5.75 13.75h3.5", "M15.5 12.6h.01", "M17.6 14.6h.01"],
    plus: ["M12 5v14", "M5 12h14"],
    minus: ["M5 12h14"],
    grip: ["M9 6h.01", "M15 6h.01", "M9 12h.01", "M15 12h.01", "M9 18h.01", "M15 18h.01"],
    globe: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M3.5 12h17", "M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5z"],
    whistle: ["M3.5 11.5a4.5 4.5 0 1 0 9 0V9h8V6.5H8a4.5 4.5 0 0 0-4.5 5z", "M8 11.5h.01"],
    calendar: ["M4 6h16v14H4z", "M4 10h16", "M8.5 3.5v4", "M15.5 3.5v4"],
    heart: ["M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"],
    expand: ["M14.5 4h5.5v5.5", "M20 4l-6.5 6.5", "M9.5 20H4v-5.5", "M4 20l6.5-6.5"],
    pause: ["F:M7 5.5h3.5v13H7z", "F:M13.5 5.5H17v13h-3.5z"],
    help: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8", "M12 16.5h.01"],
  };

  function el(name, opts = {}) {
    const size = opts.size || 20;
    const paths = P[name] || P.info;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", opts.stroke || 2);
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    if (opts.title) {
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", opts.title);
    } else {
      svg.setAttribute("aria-hidden", "true");
    }
    if (opts.class) svg.setAttribute("class", opts.class);
    for (const d of paths) {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      if (d.startsWith("F:")) {
        p.setAttribute("d", d.slice(2));
        p.setAttribute("fill", "currentColor");
        p.setAttribute("stroke", "none");
      } else {
        p.setAttribute("d", d);
      }
      svg.appendChild(p);
    }
    return svg;
  }

  /** The little football used on the drive chart. */
  function ball(size = 26) {
    const wrap = document.createElement("span");
    wrap.innerHTML = `<svg viewBox="0 0 26 16" width="${size}" height="${Math.round(size * 16 / 26)}" aria-hidden="true">
      <ellipse cx="13" cy="8" rx="12" ry="7" fill="#8a4a1f" stroke="#3b1d08" stroke-width="1.4"/>
      <path d="M8 8h10M10 6v4M12.5 6v4M15 6v4" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M3.5 5.5c1 2 1 3 0 5M22.5 5.5c-1 2-1 3 0 5" stroke="#fff" stroke-width="1.1" fill="none"/>
    </svg>`;
    return wrap.firstElementChild;
  }

  return { el, ball, names: Object.keys(P) };
})();
