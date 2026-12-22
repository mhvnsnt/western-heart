// Virtual time for deterministic stepped capture (proof harness).
// performance.now/Date.now/setTimeout/setInterval/rAF all run on a
// virtual clock advanced only by window.__step(ms). Network/fetch and
// module loading stay real; promises resolve between steps.
(() => {
  let now = 0; const timers = new Map(); let tid = 0; const rafs = new Map(); let rid = 0;
  const realSetTimeout = window.setTimeout.bind(window);
  window.__vnow = () => now;
  performance.now = () => now;
  Date.now = () => 1797880000000 + now;
  window.setTimeout = (fn, ms = 0, ...a) => { const id = ++tid; timers.set(id, { fn, at: now + Math.max(0, ms), a, iv: 0 }); return id; };
  window.setInterval = (fn, ms = 0, ...a) => { const id = ++tid; timers.set(id, { fn, at: now + Math.max(1, ms), a, iv: Math.max(1, ms) }); return id; };
  window.clearTimeout = window.clearInterval = (id) => timers.delete(id);
  window.requestAnimationFrame = (fn) => { const id = ++rid; rafs.set(id, fn); return id; };
  window.cancelAnimationFrame = (id) => rafs.delete(id);
  window.__voiceLog = [];
  const _info = console.info.bind(console);
  console.info = (...a) => { const t = a.join(' '); if (t.includes('[WH voice]')) window.__voiceLog.push({ t: now, msg: t }); _info(...a); };
  window.__step = (ms) => {
    const target = now + ms;
    let guard = 0;
    while (guard++ < 10000) {
      let nextAt = Infinity, nextId = null;
      for (const [id, t] of timers) if (t.at < nextAt) { nextAt = t.at; nextId = id; }
      if (nextId === null || nextAt > target) break;
      now = Math.max(now, nextAt);
      const t = timers.get(nextId);
      if (t.iv) t.at = now + t.iv; else timers.delete(nextId);
      try { t.fn(...t.a); } catch (e) { console.error('vtimer', e); }
    }
    now = target;
    const cbs = [...rafs.values()]; rafs.clear();
    for (const fn of cbs) { try { fn(now); } catch (e) { console.error('vraf', e); } }
    return now;
  };
  window.__realSleep = (ms) => new Promise(r => realSetTimeout(r, ms));
})();
