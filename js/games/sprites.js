/* =========================================================
   sprites.js: team colors and pixel-art drawing.
   Players are drawn from small rectangles (no image files),
   about 8 x 13 pixels each, like 8-bit football games.
   ========================================================= */
const Teams = (() => {
  // Your team's color sets. "Hawks" is navy, action green, and wolf grey.
  const PRESETS = {
    hawks: { name: "Hawks", primary: "#002244", secondary: "#69BE28", helmet: "#0d2b4f", trim: "#69BE28", pants: "#A5ACAF" },
    royal: { name: "Royal", primary: "#1f4fb4", secondary: "#9fd356", helmet: "#c0c6cc", trim: "#1f4fb4", pants: "#d9dde2" },
    crimson: { name: "Crimson", primary: "#9b1c1c", secondary: "#f2c94c", helmet: "#9b1c1c", trim: "#f2c94c", pants: "#f1ebe0" },
    midnight: { name: "Midnight", primary: "#1c1f2e", secondary: "#a78bfa", helmet: "#272b3d", trim: "#a78bfa", pants: "#454b63" },
    sunset: { name: "Sunset", primary: "#c2410c", secondary: "#fde68a", helmet: "#f4f4f5", trim: "#c2410c", pants: "#f4f4f5" },
    teal: { name: "Teal", primary: "#0f766e", secondary: "#fbbf24", helmet: "#0f766e", trim: "#fbbf24", pants: "#e5e7eb" },
  };

  // Made-up opponents (no real team names or logos).
  const OPPONENTS = [
    { name: "Ironclads", abbr: "IRN", primary: "#4b5058", secondary: "#e2b13c", helmet: "#2b2e33", trim: "#e2b13c" },
    { name: "Comets", abbr: "COM", primary: "#2f1b6b", secondary: "#ff8a3d", helmet: "#2f1b6b", trim: "#ff8a3d" },
    { name: "Bison", abbr: "BIS", primary: "#6b3a1d", secondary: "#f1e3c6", helmet: "#6b3a1d", trim: "#f1e3c6" },
    { name: "Mariners", abbr: "MAR", primary: "#0c4a6e", secondary: "#7dd3fc", helmet: "#0c4a6e", trim: "#7dd3fc" },
    { name: "Thunder", abbr: "THN", primary: "#a16207", secondary: "#1f2937", helmet: "#1f2937", trim: "#facc15" },
    { name: "Wolves", abbr: "WLV", primary: "#374151", secondary: "#f87171", helmet: "#374151", trim: "#f87171" },
  ];

  function mine() {
    const p = Store.get().profile;
    const c = PRESETS[p.colors] || PRESETS.hawks;
    return Object.assign({ name: p.team || "Hawks", abbr: (p.abbr || "HWK").toUpperCase() }, c);
  }

  function opponent(seed = Date.now()) {
    return OPPONENTS[Math.abs(Math.floor(seed)) % OPPONENTS.length];
  }

  /** Home team wears dark jerseys. The away team wears white with team trim. */
  function homeLook(team) {
    return { jersey: team.primary, trim: team.secondary, helmet: team.helmet, pants: team.pants || "#c8ccd2" };
  }
  function awayLook(team) {
    return { jersey: "#f3f4f6", trim: team.primary, helmet: team.helmet, pants: "#e5e7eb" };
  }

  return { PRESETS, OPPONENTS, mine, opponent, homeLook, awayLook };
})();

const Sprites = (() => {
  /**
   * Draw one player with feet at (sx, sy) in screen pixels.
   * look = { jersey, trim, helmet, pants, facing (1 or -1), frame,
   *          moving, state: "stand" | "down" | "dive", hasBall }
   */
  function player(ctx, sx, sy, look) {
    const x = Math.round(sx);
    const y = Math.round(sy);
    const f = look.facing >= 0 ? 1 : -1;

    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fillRect(x - 4, y - 1, 8, 2);

    if (look.state === "down" || look.state === "dive") {
      const lift = look.state === "dive" ? 2 : 0;
      ctx.fillStyle = look.pants;
      ctx.fillRect(x - 5 * f - (f < 0 ? 2 : 0), y - 3 - lift, 3, 3);
      ctx.fillStyle = look.jersey;
      ctx.fillRect(x - 2 - (f < 0 ? 1 : 0), y - 4 - lift, 5, 4);
      ctx.fillStyle = look.trim;
      ctx.fillRect(x - (f < 0 ? 1 : 0), y - 3 - lift, 1, 2);
      ctx.fillStyle = look.helmet;
      ctx.fillRect(x + 3 * f - (f < 0 ? 3 : 0), y - 5 - lift, 3, 4);
      if (look.hasBall) {
        ctx.fillStyle = "#7a3e14";
        ctx.fillRect(x + 6 * f - (f < 0 ? 2 : 0), y - 3 - lift, 3, 2);
      }
      return;
    }

    const stride = look.moving ? look.frame % 2 : 0;
    // legs
    ctx.fillStyle = look.pants;
    if (stride === 0) {
      ctx.fillRect(x - 3, y - 5, 2, 4);
      ctx.fillRect(x + 1, y - 5, 2, 4);
    } else {
      ctx.fillRect(x - 3 + f, y - 5, 2, 3);
      ctx.fillRect(x + 1 - f, y - 5, 2, 4);
    }
    // shoes
    ctx.fillStyle = "#14161a";
    if (stride === 0) {
      ctx.fillRect(x - 3, y - 2, 2, 1);
      ctx.fillRect(x + 1, y - 2, 2, 1);
    } else {
      ctx.fillRect(x - 3 + f, y - 3, 2, 1);
      ctx.fillRect(x + 1 - f, y - 2, 2, 1);
    }
    // jersey with shoulder pads
    ctx.fillStyle = look.jersey;
    ctx.fillRect(x - 4, y - 10, 8, 2);
    ctx.fillRect(x - 3, y - 8, 6, 3);
    // number patch / stripe
    ctx.fillStyle = look.trim;
    ctx.fillRect(x - 1, y - 8, 2, 2);
    ctx.fillRect(x - 4, y - 10, 1, 1);
    ctx.fillRect(x + 3, y - 10, 1, 1);
    // helmet
    ctx.fillStyle = look.helmet;
    ctx.fillRect(x - 2, y - 14, 5, 4);
    ctx.fillStyle = look.trim;
    ctx.fillRect(x, y - 14, 1, 2);
    ctx.fillStyle = "#cfd4da";
    ctx.fillRect(f > 0 ? x + 3 : x - 3, y - 13, 1, 2);
    // the ball
    if (look.hasBall) {
      ctx.fillStyle = "#7a3e14";
      ctx.fillRect(f > 0 ? x + 2 : x - 5, y - 8, 3, 2);
      ctx.fillStyle = "#f5f5f5";
      ctx.fillRect(f > 0 ? x + 3 : x - 4, y - 8, 1, 1);
    }
  }

  /** The ball: shadow on the ground, ball drawn up at its height. */
  function ball(ctx, sx, sy, heightPx = 0, spin = 0) {
    const x = Math.round(sx);
    const y = Math.round(sy);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x - 2, y - 1, 4, 2);
    const by = Math.round(y - 2 - heightPx);
    ctx.fillStyle = "#7a3e14";
    if (Math.floor(spin * 10) % 2 === 0) ctx.fillRect(x - 2, by - 1, 4, 3);
    else ctx.fillRect(x - 1, by - 2, 3, 4);
    ctx.fillStyle = "#f5f5f5";
    ctx.fillRect(x, by, 1, 1);
  }

  /** A small arrow over the player you control. */
  function marker(ctx, sx, sy, color = "#ffd166") {
    const x = Math.round(sx);
    const y = Math.round(sy);
    ctx.fillStyle = color;
    ctx.fillRect(x - 2, y - 20, 5, 1);
    ctx.fillRect(x - 1, y - 19, 3, 1);
    ctx.fillRect(x, y - 18, 1, 1);
  }

  return { player, ball, marker };
})();
