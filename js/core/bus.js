/* =========================================================
   bus.js: a tiny "event bus" (publish / subscribe).
   One part of the app can announce something happened
   (Bus.emit) and other parts can react (Bus.on) without
   knowing about each other.
   ========================================================= */
const Bus = (() => {
  const listeners = new Map();

  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => off(event, fn); // call the returned function to stop listening
  }

  function off(event, fn) {
    const set = listeners.get(event);
    if (set) set.delete(fn);
  }

  function emit(event, data) {
    const set = listeners.get(event);
    if (!set) return;
    for (const fn of Array.from(set)) {
      try { fn(data); } catch (err) { console.error(`[Bus] listener for "${event}" failed`, err); }
    }
  }

  return { on, off, emit };
})();
