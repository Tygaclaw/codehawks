/* =========================================================
   kickmeter.js: the classic two-press kick meter.
     Press 1: start the power bar.
     Press 2: lock the power.
     Press 3: lock the aim (the needle sweeps left and right).
   Used by Field Goal Frenzy and for kicks in Gridiron Drive.
   ========================================================= */
const KickMeter = (() => {
  function create({ needleSpeed = 1.6, powerSpeed = 1.15 } = {}) {
    const m = {
      phase: "ready",   // ready -> power -> aim -> done
      power: 0,
      aim: 0,           // -1 (left) to 1 (right)
      t: 0,
      update(dt, pressed) {
        m.t += dt;
        if (m.phase === "ready") {
          if (pressed) { m.phase = "power"; m.t = 0; Sfx.play("charge"); }
        } else if (m.phase === "power") {
          // goes 0 -> 1 -> 0 -> 1 ...
          const cycle = (m.t * powerSpeed) % 2;
          m.power = cycle < 1 ? cycle : 2 - cycle;
          if (pressed) { m.phase = "aim"; m.t = 0; Sfx.play("blip"); }
        } else if (m.phase === "aim") {
          m.aim = Math.sin(m.t * needleSpeed * Math.PI);
          if (pressed || m.t > 4) { m.phase = "done"; Sfx.play("kick"); }
        }
      },
      draw(ctx, x, y) {
        // Power bar (vertical)
        Engine.panel(ctx, x, y, 12, 52);
        const ph = Math.round(48 * m.power);
        const grad = m.power > 0.85 ? "#ffd166" : m.power > 0.5 ? "#69BE28" : "#4da3ff";
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 50 - ph, 8, ph);
        PixelFont.draw(ctx, "PWR", x + 6, y + 55, { align: "center", color: "#cfd8e3" });
        // Aim bar (horizontal)
        const ax = x + 20;
        Engine.panel(ctx, ax, y + 20, 90, 12);
        ctx.fillStyle = "rgba(105,190,40,0.55)";
        ctx.fillRect(ax + 37, y + 22, 16, 8);
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(ax + 44, y + 21, 2, 10);
        if (m.phase === "aim" || m.phase === "done") {
          const nx = Math.round(ax + 45 + m.aim * 42);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(nx - 1, y + 18, 3, 16);
        }
        PixelFont.draw(ctx, "AIM", ax + 45, y + 36, { align: "center", color: "#cfd8e3" });
      },
    };
    return m;
  }

  /**
   * Did the kick go in?
   * distance: yards to the goalposts. wind: -1..1 (left/right).
   * Returns { good, reason, maxRange, lateral }
   */
  function judge({ power, aim, distance, wind = 0, legBonus = 0 }) {
    const maxRange = 28 + power * 37 + legBonus;
    const lateral = aim * 6.5 + wind * distance * 0.07;
    const halfWidth = 3.08; // NFL goalposts are 18 feet 6 inches apart
    if (maxRange < distance) return { good: false, reason: "SHORT", maxRange, lateral };
    if (Math.abs(lateral) > halfWidth) return { good: false, reason: lateral < 0 ? "WIDE LEFT" : "WIDE RIGHT", maxRange, lateral };
    return { good: true, reason: "GOOD", maxRange, lateral };
  }

  return { create, judge };
})();
