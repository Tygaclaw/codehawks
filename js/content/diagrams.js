/* =========================================================
   diagrams.js: pictures for the math-heavy lessons.
   A picture plus a worked example with real numbers is
   easier than a formula alone (especially with dyscalculia).
   Colors use the theme's CSS variables, so they work in
   every theme.
   ========================================================= */
const Diagrams = (() => {
  const ink = "style=\"stroke: var(--text-dim)\"";
  const accent = "style=\"stroke: var(--accent)\"";
  const gold = "style=\"stroke: var(--gold)\"";
  const txt = (x, y, s, extra = "") => `<text x="${x}" y="${y}" style="fill: var(--text); font: 600 13px var(--font-ui)" ${extra}>${s}</text>`;
  const dim = (x, y, s, extra = "") => `<text x="${x}" y="${y}" style="fill: var(--text-dim); font: 12px var(--font-ui)" ${extra}>${s}</text>`;
  // Text with a dark outline, so it stays readable on top of lines.
  const halo = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" style="fill: var(--text-dim); font: 12px var(--font-ui); paint-order: stroke; stroke: var(--bg-sunken); stroke-width: 4px; stroke-linejoin: round">${s}</text>`;
  const svg = (w, h, body, label) => `<svg class="lesson-diagram" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const arrowHead = `<defs><marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill: var(--accent)"/></marker><marker id="dg-arrow-gold" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill: var(--gold)"/></marker></defs>`;

  return {
    triangle: {
      caption: "Holding right and down gives x = 1 and y = 1. The diagonal is longer than 1, so you'd run faster. Normalizing shrinks it back to length 1.",
      svg: svg(360, 170, `${arrowHead}
        <line x1="40" y1="130" x2="160" y2="130" ${ink} stroke-width="3" marker-end="url(#dg-arrow)"/>
        <line x1="160" y1="130" x2="160" y2="20" ${ink} stroke-width="3"/>
        <line x1="40" y1="130" x2="160" y2="20" ${accent} stroke-width="4" marker-end="url(#dg-arrow)"/>
        ${dim(80, 152, "x = 1")} ${dim(168, 80, "y = 1")} ${txt(46, 64, "length 1.41")}
        <line x1="220" y1="130" x2="300" y2="56" ${gold} stroke-width="4" marker-end="url(#dg-arrow-gold)"/>
        ${txt(216, 40, "normalized:")} ${txt(230, 152, "length 1")}`, "A right triangle: the diagonal of a 1 by 1 move is about 1.41 long, and the normalized arrow is length 1."),
    },
    distance: {
      caption: "The distance between two points is the long side of a right triangle: √(dx² + dy²). For (0, 0) to (3, 4): √(9 + 16) = 5.",
      svg: svg(360, 180, `
        <circle cx="50" cy="150" r="7" style="fill: var(--info)"/> ${dim(20, 172, "a (0, 0)")}
        <circle cx="230" cy="30" r="7" style="fill: var(--accent)"/> ${dim(240, 28, "b (3, 4)")}
        <line x1="50" y1="150" x2="230" y2="150" ${ink} stroke-width="3" stroke-dasharray="6 5"/>
        <line x1="230" y1="150" x2="230" y2="30" ${ink} stroke-width="3" stroke-dasharray="6 5"/>
        <line x1="50" y1="150" x2="230" y2="30" ${accent} stroke-width="4"/>
        ${dim(120, 170, "dx = 3")} ${dim(240, 96, "dy = 4")} ${txt(44, 86, "distance = 5")}`, "A right triangle from point a to point b with sides 3 and 4 and a long side of 5."),
    },
    angles: {
      caption: "0° points right. 90° points down the screen (y grows downward). 30° is mostly right and a little down: cos gives the x part, sin gives the y part.",
      svg: svg(360, 190, `${arrowHead}
        <circle cx="90" cy="60" r="6" style="fill: var(--text-dim)"/>
        <line x1="90" y1="60" x2="220" y2="60" ${ink} stroke-width="3" marker-end="url(#dg-arrow)"/> ${dim(228, 64, "0°")}
        <line x1="90" y1="60" x2="90" y2="175" ${ink} stroke-width="3" marker-end="url(#dg-arrow)"/> ${dim(98, 182, "90°")}
        <line x1="90" y1="60" x2="203" y2="125" ${accent} stroke-width="4" marker-end="url(#dg-arrow)"/> ${txt(208, 132, "30°")}
        <line x1="90" y1="60" x2="203" y2="60" ${gold} stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="203" y1="60" x2="203" y2="125" ${gold} stroke-width="2" stroke-dasharray="4 4"/>
        ${dim(240, 100, "x = cos(30°) × speed")} ${dim(240, 118, "y = sin(30°) × speed")}`, "Arrows for 0 degrees pointing right, 90 degrees pointing down, and 30 degrees between them, split into x and y parts."),
    },
    arc: {
      caption: "Each frame gravity takes a little away from vz. The ball rises slower, stops at the top (vz = 0), then falls faster. That curve is a parabola.",
      svg: svg(360, 170, `${arrowHead}
        <line x1="20" y1="150" x2="340" y2="150" ${ink} stroke-width="2"/>
        <path d="M30 140 Q180 -40 330 140" fill="none" ${accent} stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
        <line x1="62" y1="112" x2="62" y2="70" ${gold} stroke-width="3" marker-end="url(#dg-arrow-gold)"/> ${dim(36, 64, "vz big")}
        <circle cx="180" cy="50" r="6" style="fill: #8a4a1f"/> ${dim(160, 34, "vz = 0")}
        <line x1="298" y1="112" x2="298" y2="146" ${gold} stroke-width="3" marker-end="url(#dg-arrow-gold)"/> ${dim(290, 118, "vz negative", 'text-anchor="end"')}
        ${dim(130, 166, "z = height above the ground")}`, "The arc of a pass: big upward speed at the start, zero at the top, falling at the end."),
    },
    boxes: {
      caption: "Boxes overlap only when they overlap left-to-right AND top-to-bottom. Touching edges don't count.",
      svg: svg(360, 170, `
        <rect x="30" y="30" width="110" height="80" fill="none" style="stroke: var(--info)" stroke-width="3"/> ${dim(34, 24, "a")}
        <rect x="95" y="70" width="110" height="80" fill="none" style="stroke: var(--accent)" stroke-width="3"/> ${dim(186, 164, "b")}
        <rect x="95" y="70" width="45" height="40" style="fill: var(--accent-soft)"/>
        ${txt(230, 60, "overlap on x: yes")} ${txt(230, 82, "overlap on y: yes")} ${txt(230, 110, "so they overlap")}`, "Two overlapping rectangles a and b, with the overlap area shaded."),
    },
    circles: {
      caption: "Two players touch when the distance between their centers is less than or equal to their two radii added together.",
      svg: svg(360, 160, `
        <circle cx="110" cy="80" r="50" fill="none" style="stroke: var(--info)" stroke-width="3"/>
        <circle cx="200" cy="80" r="45" fill="none" style="stroke: var(--accent)" stroke-width="3"/>
        <line x1="110" y1="80" x2="200" y2="80" ${gold} stroke-width="3"/>
        <line x1="110" y1="80" x2="110" y2="130" ${ink} stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="200" y1="80" x2="200" y2="125" ${ink} stroke-width="2" stroke-dasharray="4 4"/>
        <circle cx="110" cy="80" r="4" style="fill: var(--gold)"/> <circle cx="200" cy="80" r="4" style="fill: var(--gold)"/>
        ${halo(155, 72, "distance")} ${dim(116, 112, "a.r")} ${dim(206, 110, "b.r")}
        ${txt(256, 50, "distance ≤")} ${txt(256, 70, "a.r + b.r")} ${txt(256, 96, "means touching")}`, "Two overlapping circles with a line between their centers labeled distance, and each circle's radius labeled a.r and b.r."),
    },
    chase: {
      caption: "The defender moves one step (speed × dt) along the direction to the target. If the target is closer than one step, he just arrives.",
      svg: svg(360, 160, `${arrowHead}
        <circle cx="50" cy="120" r="9" style="fill: var(--text-dim)"/> ${dim(26, 148, "defender")}
        <circle cx="300" cy="30" r="9" style="fill: var(--accent)"/> ${dim(270, 20, "target")}
        <line x1="50" y1="120" x2="300" y2="30" ${ink} stroke-width="2" stroke-dasharray="6 6"/>
        <line x1="50" y1="120" x2="150" y2="84" ${gold} stroke-width="4" marker-end="url(#dg-arrow-gold)"/>
        ${txt(110, 118, "one step")} ${dim(160, 70, "dist")}`, "A defender and a target joined by a dashed line, with a short arrow showing one step toward the target."),
    },
  };
})();
