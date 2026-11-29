/* Hotel Aahok Na — gentle background music, composed live in the browser.
   An original, endlessly varying ambient piece: warm pads (D – Bm – G – A)
   with a soft flute-like pentatonic melody, a low drone and a little room reverb.
   No audio files, nothing to download, no copyright concerns.

   Browsers only allow sound after the visitor interacts, so the music begins on
   the first tap / click / key press (unless they turned it off before — remembered). */
(() => {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  const KEY = "aahok_music";
  const VOLUME = 0.8;                                    // overall loudness (soft)
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- the composition ----------
  const CHORDS = [
    [50, 57, 62, 66, 64],      // D add9
    [47, 54, 62, 66, 69],      // Bm7
    [43, 50, 59, 62, 66],      // G maj7
    [45, 52, 57, 62, 64],      // A sus
  ];
  const CHORD_LEN = 7.5;                                        // seconds per chord
  const SCALE = [62, 64, 66, 69, 71, 74, 76, 78, 81];          // D major pentatonic, D4–A5

  function impulse(ctx, seconds = 3.2) {
    const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  }

  function createEngine(ctx, out) {
    const bus = ctx.createGain();
    const dry = ctx.createGain(); dry.gain.value = 0.75;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    const verb = ctx.createConvolver(); verb.buffer = impulse(ctx);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = 0.05; comp.release.value = 0.4;
    bus.connect(dry).connect(comp);
    bus.connect(verb).connect(wet).connect(comp);
    comp.connect(out);
    let noiseBuf = null;
    const noise = () => {
      if (noiseBuf) return noiseBuf;
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return noiseBuf;
    };

    function padNote(m, t, dur, level) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 1100; lp.Q.value = 0.4;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + 2.6);
      g.gain.setValueAtTime(level, t + dur - 0.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 3.2);
      lp.connect(g).connect(bus);
      for (const cents of [-5, 5]) {
        const o = ctx.createOscillator();
        o.type = "triangle"; o.frequency.value = hz(m); o.detune.value = cents;
        o.connect(lp); o.start(t); o.stop(t + dur + 3.4);
      }
    }
    function fluteNote(m, t, dur, level) {
      const f = hz(m), g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + 0.14);
      g.gain.linearRampToValueAtTime(level * 0.8, t + 0.5);
      g.gain.setValueAtTime(level * 0.8, t + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
      g.connect(bus);
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), h = ctx.createGain();
      o1.type = "sine"; o1.frequency.value = f;
      o2.type = "sine"; o2.frequency.value = f * 2; h.gain.value = 0.1;
      // gentle vibrato that blooms after the attack
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = rand(4.6, 5.4);
      depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * 0.006, t + 0.6);
      lfo.connect(depth); depth.connect(o1.frequency); depth.connect(o2.frequency);
      o1.connect(g); o2.connect(h).connect(g);
      // a breath of air at the start of the note
      const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
      n.buffer = noise(); bp.type = "bandpass"; bp.frequency.value = f * 2; bp.Q.value = 1.2;
      ng.gain.setValueAtTime(level * 0.35, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      n.connect(bp).connect(ng).connect(bus);
      const end = t + dur + 0.7;
      for (const x of [o1, o2, lfo]) { x.start(t); x.stop(end); }
      n.start(t); n.stop(t + 0.3);
    }

    // scheduler state
    let chordT = ctx.currentTime + 0.1, chordI = 0, noteT = chordT + 4, idx = 3, left = 0;
    function scheduleUntil(until) {
      while (chordT < until) {
        const ch = CHORDS[chordI % CHORDS.length];
        ch.forEach((m, i) => padNote(m, chordT, CHORD_LEN, i === 0 ? 0.05 : 0.032));
        if (chordI % 2 === 0) padNote(38, chordT, CHORD_LEN * 2, 0.035);     // low D drone
        chordT += CHORD_LEN; chordI++;
      }
      while (noteT < until) {
        if (left <= 0) {                                // start a new short phrase after a rest
          noteT += rand(2.2, 4.5);
          left = Math.floor(rand(3, 7));
          idx = Math.max(0, Math.min(SCALE.length - 1, idx + Math.round(rand(-2, 2))));
          continue;
        }
        idx = Math.max(0, Math.min(SCALE.length - 1, idx + pick([-2, -1, -1, 1, 1, 2, 0])));
        const dur = left === 1 ? pick([1.8, 2.4]) : pick([0.55, 0.8, 0.8, 1.1, 1.6]);
        fluteNote(SCALE[idx], noteT, dur * 0.92, 0.055);
        noteT += dur; left--;
      }
    }
    return { scheduleUntil };
  }

  // ---------- player ----------
  let ctx = null, master = null, engine = null, timer = null, playing = false;
  const pref = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const setPref = (v) => { try { localStorage.setItem(KEY, v); } catch {} };
  const btn = document.getElementById("musicBtn");

  function paint() {
    if (btn) {
      btn.classList.toggle("on", playing);
      btn.setAttribute("aria-pressed", String(playing));
      btn.setAttribute("aria-label", playing ? "Turn background music off" : "Turn background music on");
      btn.title = playing ? "Music on — tap to turn off" : "Music off — tap to play";
    }
  }
  function init() {
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      engine = createEngine(ctx, master);
    }
    return true;
  }
  function start() {
    if (!init()) return;
    ctx.resume();
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(VOLUME, now + 3);
    clearInterval(timer);
    timer = setInterval(() => engine.scheduleUntil(ctx.currentTime + 2), 300);
    engine.scheduleUntil(ctx.currentTime + 2);
    playing = true; paint();
  }
  function stop(fade = 1.2) {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + fade);
    playing = false; paint();
    setTimeout(() => { if (!playing) { clearInterval(timer); ctx.suspend(); } }, fade * 1000 + 300);
  }
  // Used by the journey: start on the "Begin" tap, fade out on arrival at the hotel
  const begin = () => { if (pref() !== "off") start(); };
  const endJourney = () => { if (playing) stop(4); };
  // Some browsers (e.g. for a returning visitor) allow sound straight away; then no tap is needed
  function tryAutoplay() {
    if (pref() === "off" || !init()) return false;
    if (ctx.state !== "running") return false;
    start(); return true;
  }

  if (btn) btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (playing) { stop(); setPref("off"); } else { setPref("on"); start(); }
  });
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (playing) ctx.resume();
  });
  paint();

  window.AahokMusic = { start, stop, begin, endJourney, tryAutoplay, get playing() { return playing; }, createEngine };
})();
