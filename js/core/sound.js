/* =========================================================
   sound.js: retro sound effects made with the Web Audio API.
   No audio files: every sound is built from oscillators
   (beeps) and noise, the way old arcade machines did it.
   All sounds respect Settings: sound on/off, volume, crowd.
   ========================================================= */
const Sfx = (() => {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (err) {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = Settings.get("volume");
    master.connect(ctx.destination);
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  // Browsers only allow audio after you interact with the page.
  function unlock() {
    const c = ensure();
    if (c && c.state === "suspended") c.resume().catch(() => {});
  }
  ["pointerdown", "keydown", "touchstart"].forEach((evt) =>
    window.addEventListener(evt, unlock, { passive: true }));

  function tone({ freq, type = "square", dur = 0.1, vol = 0.15, attack = 0.005, when = 0, slideTo = null, vibrato = null }) {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = vibrato.rate;
      lfoGain.gain.value = vibrato.depth;
      lfo.connect(lfoGain).connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.05);
    }
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise({ dur = 0.2, vol = 0.15, type = "lowpass", freq = 800, q = 1, when = 0, attack = 0.005, sweepTo = null }) {
    const t0 = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t0);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(t0, Math.random() * 1.5);
    src.stop(t0 + dur + 0.05);
  }

  const notes = (list, opts) => list.forEach((f, i) => tone(Object.assign({ freq: f, when: i * (opts.gap || 0.08) }, opts)));

  const SOUNDS = {
    // Interface sounds (can be turned off separately)
    click: () => tone({ freq: 740, type: "triangle", dur: 0.04, vol: 0.06 }),
    nav: () => tone({ freq: 560, type: "triangle", dur: 0.03, vol: 0.035 }),
    pop: () => tone({ freq: 500, slideTo: 900, type: "sine", dur: 0.07, vol: 0.08 }),

    // Learning feedback: kind, never harsh
    success: () => notes([523.25, 659.25, 783.99, 1046.5], { type: "square", dur: 0.1, vol: 0.06, gap: 0.075 }),
    notyet: () => { tone({ freq: 392, type: "triangle", dur: 0.12, vol: 0.08 }); tone({ freq: 349.2, type: "triangle", dur: 0.18, vol: 0.07, when: 0.1 }); },
    xp: () => notes([880, 1174.7], { type: "triangle", dur: 0.07, vol: 0.07, gap: 0.06 }),
    levelup: () => {
      notes([523.25, 659.25, 783.99], { type: "square", dur: 0.1, vol: 0.06, gap: 0.09 });
      tone({ freq: 1046.5, type: "square", dur: 0.45, vol: 0.06, when: 0.27 });
      tone({ freq: 523.25, type: "triangle", dur: 0.5, vol: 0.06, when: 0.27 });
    },
    trophy: () => notes([783.99, 987.77, 1174.7, 1567.98], { type: "triangle", dur: 0.12, vol: 0.07, gap: 0.07 }),

    // Clock and focus timer
    tick: () => tone({ freq: 1600, type: "square", dur: 0.012, vol: 0.025 }),
    warning: () => { tone({ freq: 880, type: "sine", dur: 0.5, vol: 0.09 }); tone({ freq: 1318.5, type: "sine", dur: 0.6, vol: 0.06, when: 0.18 }); },
    bell: () => { tone({ freq: 659.25, type: "sine", dur: 0.9, vol: 0.09 }); tone({ freq: 987.77, type: "sine", dur: 1, vol: 0.06, when: 0.2 }); },

    // Football
    whistle: () => tone({ freq: 2850, type: "sine", dur: 0.34, vol: 0.06, attack: 0.01, vibrato: { rate: 30, depth: 160 } }),
    hike: () => { tone({ freq: 150, type: "square", dur: 0.05, vol: 0.09 }); noise({ dur: 0.05, vol: 0.06, type: "bandpass", freq: 1400, q: 2 }); },
    throw: () => noise({ dur: 0.28, vol: 0.06, type: "bandpass", freq: 700, sweepTo: 2600, q: 3 }),
    catch: () => tone({ freq: 420, slideTo: 780, type: "triangle", dur: 0.08, vol: 0.1 }),
    tackle: () => { noise({ dur: 0.16, vol: 0.2, type: "lowpass", freq: 520 }); tone({ freq: 95, slideTo: 48, type: "sine", dur: 0.16, vol: 0.22 }); },
    juke: () => tone({ freq: 300, slideTo: 620, type: "triangle", dur: 0.09, vol: 0.06 }),
    kick: () => { tone({ freq: 190, slideTo: 55, type: "sine", dur: 0.13, vol: 0.28 }); noise({ dur: 0.04, vol: 0.08, type: "highpass", freq: 2200 }); },
    turbo: () => noise({ dur: 0.12, vol: 0.03, type: "bandpass", freq: 1800, q: 4 }),
    good: () => notes([659.25, 783.99, 1046.5], { type: "square", dur: 0.12, vol: 0.06, gap: 0.1 }),
    miss: () => { tone({ freq: 330, type: "triangle", dur: 0.18, vol: 0.07 }); tone({ freq: 262, type: "triangle", dur: 0.25, vol: 0.06, when: 0.15 }); },
    firstdown: () => notes([587.33, 880], { type: "square", dur: 0.09, vol: 0.05, gap: 0.08 }),
    td: () => {
      notes([392, 523.25, 659.25, 783.99, 659.25, 783.99], { type: "square", dur: 0.12, vol: 0.06, gap: 0.11 });
      tone({ freq: 1046.5, type: "square", dur: 0.6, vol: 0.06, when: 0.66 });
      SOUNDS.crowd();
    },
    crowd: () => {
      if (!Settings.get("crowd")) return;
      noise({ dur: 2.2, vol: 0.09, type: "bandpass", freq: 1000, q: 0.5, attack: 0.35 });
      noise({ dur: 1.8, vol: 0.05, type: "bandpass", freq: 2200, q: 0.8, attack: 0.3, when: 0.1 });
    },

    // LED handheld
    beep: () => tone({ freq: 880, type: "square", dur: 0.05, vol: 0.05 }),
    blip: () => tone({ freq: 1320, type: "square", dur: 0.03, vol: 0.04 }),
    buzz: () => tone({ freq: 196, type: "square", dur: 0.28, vol: 0.06 }),
    charge: () => tone({ freq: 220, slideTo: 880, type: "square", dur: 0.25, vol: 0.04 }),
  };

  const UI_SOUNDS = new Set(["click", "nav", "pop"]);

  function play(name) {
    if (!Settings.get("sound")) return;
    if (UI_SOUNDS.has(name) && !Settings.get("uiSounds")) return;
    const c = ensure();
    if (!c || !SOUNDS[name]) return;
    if (c.state === "suspended") c.resume().catch(() => {});
    master.gain.value = Settings.get("volume");
    try { SOUNDS[name](); } catch (err) { /* sound is optional */ }
  }

  return { play, unlock, names: Object.keys(SOUNDS) };
})();
