/* =========================================================
   speech.js: "Read to me" using the browser's built-in
   text-to-speech (free, works offline with system voices).
   ========================================================= */
const Speech = (() => {
  const synth = window.speechSynthesis || null;
  let current = null;
  let onEndFn = null;

  function supported() { return !!synth && typeof SpeechSynthesisUtterance !== "undefined"; }

  function voices() {
    if (!supported()) return [];
    return synth.getVoices().filter((v) => /^en/i.test(v.lang));
  }

  function pickVoice() {
    const wanted = Settings.get("voice");
    const list = voices();
    return list.find((v) => v.voiceURI === wanted) || list.find((v) => v.default) || list[0] || null;
  }

  function speak(text, { onEnd } = {}) {
    if (!supported()) return false;
    stop();
    // Long text is split into sentences so it doesn't cut off.
    const parts = String(text).match(/[^.!?]+[.!?]*\s*/g) || [String(text)];
    const voice = pickVoice();
    let index = 0;
    onEndFn = onEnd || null;
    const next = () => {
      if (index >= parts.length) { current = null; Bus.emit("speech:end"); if (onEndFn) onEndFn(); return; }
      const u = new SpeechSynthesisUtterance(parts[index++].trim());
      if (voice) u.voice = voice;
      u.rate = Settings.get("speechRate");
      u.onend = next;
      u.onerror = () => { current = null; Bus.emit("speech:end"); };
      current = u;
      synth.speak(u);
    };
    Bus.emit("speech:start");
    next();
    return true;
  }

  function stop() {
    if (!supported()) return;
    onEndFn = null;
    current = null;
    synth.cancel();
    Bus.emit("speech:end");
  }

  function speaking() { return !!current; }

  if (supported() && typeof synth.addEventListener === "function") {
    synth.addEventListener("voiceschanged", () => Bus.emit("speech:voices"));
  }

  return { supported, voices, speak, stop, speaking };
})();
