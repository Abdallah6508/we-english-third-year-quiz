/* Offline audio engine: embedded MP3 Data-URI pool with Web Audio API fallback */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { loadPrefs, savePrefs } = WE.storage;

  let ctx = null;
  let on = loadPrefs().sound !== false;
  const VOLS = { click: 0.58, correct: 0.88, wrong: 0.82, win: 0.92 };
  const pools = {};
  const cursors = {};

  function initPools() {
    const bank = window.OFFLINE_SFX_DATA;
    if (!bank || typeof Audio === "undefined") return;
    Object.keys(bank).forEach((name) => {
      const list = [];
      for (let i = 0; i < 3; i++) {
        const a = new Audio(bank[name]);
        a.preload = "auto";
        a.volume = VOLS[name] || 0.8;
        list.push(a);
      }
      pools[name] = list;
      cursors[name] = 0;
    });
  }
  initPools();

  function unlockWebAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => undefined);
  }
  window.addEventListener("pointerdown", unlockWebAudio, { once: true, passive: true });
  window.addEventListener("keydown", unlockWebAudio, { once: true, passive: true });

  function scheduleTone(freq, dur, type = "triangle", vol = 0.24, delay = 0) {
    if (!on) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    const run = () => {
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    if (ctx.state === "suspended") {
      ctx.resume().then(run).catch(() => undefined);
    } else {
      run();
    }
  }

  function playSynthFallback(name) {
    if (name === "click") {
      scheduleTone(680, 0.06, "triangle", 0.20, 0);
    } else if (name === "correct") {
      scheduleTone(523.25, 0.14, "triangle", 0.26, 0);
      scheduleTone(659.25, 0.14, "triangle", 0.26, 0.08);
      scheduleTone(783.99, 0.28, "triangle", 0.28, 0.16);
    } else if (name === "wrong") {
      scheduleTone(311.13, 0.16, "triangle", 0.24, 0);
      scheduleTone(246.94, 0.24, "triangle", 0.24, 0.13);
    } else if (name === "win") {
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) =>
        scheduleTone(f, 0.26, "triangle", 0.26, i * 0.09)
      );
    }
  }

  function playClip(name) {
    if (!on) return;
    const list = pools[name];
    if (list && list.length) {
      const audio = list[cursors[name]++ % list.length];
      audio.pause();
      audio.currentTime = 0;
      audio.volume = VOLS[name] || 0.8;
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => playSynthFallback(name));
      }
      return;
    }
    playSynthFallback(name);
  }

  WE.sfx = {
    isOn: () => on,
    toggle() {
      on = !on;
      savePrefs({ sound: on });
      if (on) playClip("click");
      return on;
    },
    click: () => playClip("click"),
    correct: () => playClip("correct"),
    wrong: () => playClip("wrong"),
    win: () => playClip("win")
  };
})();
