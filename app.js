/* ============================================================================
   WE English Third Year — 12-Unit Assessment Engine (Units 1-12)
   1,740 textbook-verified questions, 24 split-screen passages, 10 on-demand 3D videos
   ============================================================================ */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const LETTERS = ["A", "B", "C", "D"];
  const TERM1_UNITS = ["unit1", "unit2", "unit3", "unit4", "unit5", "unit6"];
  const TERM2_UNITS = ["unit7", "unit8", "unit9", "unit10", "unit11", "unit12"];
  const UNIT_ORDER = [...TERM1_UNITS, ...TERM2_UNITS];
  const TERM_UNITS = { term1: TERM1_UNITS, term2: TERM2_UNITS, all: UNIT_ORDER };
  const CATEGORY_ORDER = ["vocabulary", "grammar", "reading", "listening", "writing"];
  const PREFS_KEY = "we_quiz_prefs_v1";
  const SAFE_VIDEO_SRC = /^media\/[a-z0-9_.-]+\.mp4$/i;
  const REDUCED_MOTION = () =>
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Static trusted SVG path specs — never interpolated with dynamic data
  const SVG_NS = "http://www.w3.org/2000/svg";
  const ICON_SPECS = {
    vocabulary: [
      ["polyline", { points: "4 7 4 4 20 4 20 7" }],
      ["line", { x1: "9", y1: "20", x2: "15", y2: "20" }],
      ["line", { x1: "12", y1: "4", x2: "12", y2: "20" }]
    ],
    grammar: [
      ["line", { x1: "4", y1: "21", x2: "4", y2: "14" }],
      ["line", { x1: "4", y1: "10", x2: "4", y2: "3" }],
      ["line", { x1: "12", y1: "21", x2: "12", y2: "12" }],
      ["line", { x1: "12", y1: "8", x2: "12", y2: "3" }],
      ["line", { x1: "20", y1: "21", x2: "20", y2: "16" }],
      ["line", { x1: "20", y1: "12", x2: "20", y2: "3" }],
      ["line", { x1: "1", y1: "14", x2: "7", y2: "14" }],
      ["line", { x1: "9", y1: "8", x2: "15", y2: "8" }],
      ["line", { x1: "17", y1: "16", x2: "23", y2: "16" }]
    ],
    reading: [
      ["path", { d: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" }],
      ["path", { d: "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" }]
    ],
    listening: [
      ["path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" }]
    ],
    video: [
      ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }],
      ["polygon", { points: "10 9 15 12 10 15 10 9" }]
    ],
    writing: [
      ["path", { d: "M12 20h9" }],
      ["path", { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" }]
    ],
    layers: [
      ["polygon", { points: "12 2 2 7 12 12 22 7 12 2" }],
      ["polyline", { points: "2 17 12 22 22 17" }],
      ["polyline", { points: "2 12 12 17 22 12" }]
    ],
    arrowRight: [
      ["path", { d: "M5 12h14" }],
      ["path", { d: "m12 5 7 7-7 7" }]
    ],
    sun: [
      ["circle", { cx: "12", cy: "12", r: "4" }],
      ["path", { d: "M12 2v2" }],
      ["path", { d: "M12 20v2" }],
      ["path", { d: "m4.93 4.93 1.41 1.41" }],
      ["path", { d: "m17.66 17.66 1.41 1.41" }],
      ["path", { d: "M2 12h2" }],
      ["path", { d: "M20 12h2" }],
      ["path", { d: "m6.34 17.66-1.41 1.41" }],
      ["path", { d: "m19.07 4.93-1.41 1.41" }]
    ],
    moon: [
      ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" }]
    ],
    volOn: [
      ["polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }],
      ["path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }],
      ["path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" }]
    ],
    volOff: [
      ["polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }],
      ["line", { x1: "22", y1: "9", x2: "16", y2: "15" }],
      ["line", { x1: "16", y1: "9", x2: "22", y2: "15" }]
    ],
    fullscreen: [
      ["polyline", { points: "15 3 21 3 21 9" }],
      ["polyline", { points: "9 21 3 21 3 15" }],
      ["line", { x1: "21", y1: "3", x2: "14", y2: "10" }],
      ["line", { x1: "3", y1: "21", x2: "10", y2: "14" }]
    ],
    star: [
      ["polygon", { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" }]
    ]
  };

  function makeIcon(name, { className = "ui-ico", filled = false } = {}) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", filled ? "1.6" : "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const shapes = ICON_SPECS[name] || ICON_SPECS.layers;
    for (const [tag, attrs] of shapes) {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      svg.appendChild(node);
    }
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const UNIT_FOCUS_SUMMARY = {
    unit1:  "Medical terms, Present Perfect & hospital shifts",
    unit2:  "Automation, Reported Speech & process writing",
    unit3:  "Climate justice, Modal Verbs & persuasive essays",
    unit4:  "Coral reefs, sea level rise & Modal Verbs",
    unit5:  "Future careers, Causative Verbs & narrative craft",
    unit6:  "Socializing, Indirect Questions & review writing",
    unit7:  "Airport travel, Past Perfect & expository essays",
    unit8:  "Ancient civilizations, Passive Voice & description",
    unit9:  "Black holes, Gerund vs. Infinitive & mystery stories",
    unit10: "Hospitality, Relative Clauses & diary entries",
    unit11: "Literary genres, Comparatives & poetic imagery",
    unit12: "University life, Question Tags & biographies"
  };

  const CATEGORY_META = {
    vocabulary: { key: "vocabulary", label: "Vocabulary & Idioms" },
    grammar:    { key: "grammar",    label: "Grammar" },
    reading:    { key: "reading",    label: "Reading" },
    listening:  { key: "listening",  label: "Listening" },
    writing:    { key: "writing",    label: "Writing & Skills" }
  };

  const UNIT_SECTION_SUBS = {
    unit1: {
      vocabulary: "Medical terms & hard-work idioms",
      grammar:    "Present Perfect Simple & Continuous",
      reading:    "Hospital Nurse & Beyond the White Coat",
      listening:  "3D Videos: Emergency Call (123) & Caring Hearts",
      writing:    "Personal Blog Post & Shift Notes"
    },
    unit2: {
      vocabulary: "Machines, automation & idioms",
      grammar:    "Reported Statements, Commands & Requests",
      reading:    "Machines in Egypt & Machine-Driven World",
      listening:  "3D Videos: Tech Support Call & Role of Machines",
      writing:    "Process Description & Argumentative Essay"
    },
    unit3: {
      vocabulary: "Climate justice, weather & idioms",
      grammar:    "Modal Verbs of Deduction, Blame & Regret",
      reading:    "Global Activism & Global Climate",
      listening:  "3D Videos: Meteorologist & Alexandria Coast",
      writing:    "Persuasive Writing & Call to Action"
    },
    unit4: {
      vocabulary: "Coral reefs, weather & climate terms",
      grammar:    "Modal Verbs of Deduction, Blame & Regret",
      reading:    "Coral Reefs & Global Climate (Sea Level Rise)",
      listening:  "Meteorologist, Coastal Cities & Weather",
      writing:    "Persuasive Writing & Call to Action"
    },
    unit5: {
      vocabulary: "Future careers, mindset & idioms",
      grammar:    "Causative Verbs & Compound Adjectives",
      reading:    "Discover Your Future & 2045 Cairo Story",
      listening:  "3D Videos: Future Skills & Rapid Tech Change",
      writing:    "Narrative Writing (7 Story Pillars)"
    },
    unit6: {
      vocabulary: "Socializing, hangouts & idioms",
      grammar:    "Reported & Indirect Questions",
      reading:    "Embarrassing Moment & Human Connection",
      listening:  "3D Videos: Socializing & Day in the Park",
      writing:    "4-Part Review Writing & Pros/Cons"
    },
    unit7: {
      vocabulary: "Airport terms, travel & idioms",
      grammar:    "Past Perfect Simple & Continuous",
      reading:    "Airport Journey & First Trip to Japan",
      listening:  "Cairo Airport Advice & Paris or Berlin?",
      writing:    "Expository Essay & Linking Words"
    },
    unit8: {
      vocabulary: "Ancient civilizations, geography & heritage",
      grammar:    "Active & Passive Voice (All Tenses)",
      reading:    "Crossroads of Civilizations & Ancient China",
      listening:  "Hammurabi of Babylon & A Tourist Diary",
      writing:    "Descriptive Essay & Sensory Details"
    },
    unit9: {
      vocabulary: "Black holes, astronomy & synonyms/antonyms",
      grammar:    "Verbs + to-infinitive vs. Gerund (-ing)",
      reading:    "Journey to a Black Hole & Mystery of Black Holes",
      listening:  "Mysteries of the Sky, Myth or Fact & Radio Show",
      writing:    "4-Step Mystery Story & 2019 News Report"
    },
    unit10: {
      vocabulary: "Hospitality, kindness, customs & synonyms",
      grammar:    "Defining, Non-Defining & Reduced Relative Clauses",
      reading:    "Expressions of Kindness & Welcoming Strangers",
      listening:  "Hospitality Radio Show & Magda's Story",
      writing:    "Diary (Journal) Entry Structure & Feelings"
    },
    unit11: {
      vocabulary: "Genres, poetry terms, synonyms & idioms",
      grammar:    "Comparatives, Superlatives & Absolute Adjectives",
      reading:    "Kinds of Literature & The Joy of Poetry",
      listening:  "Daniel Morris Interview & Comparing Works",
      writing:    "Poem Structure, Parts & Poetic Imagery"
    },
    unit12: {
      vocabulary: "University life, subjects & synonyms/antonyms",
      grammar:    "Question Tags & Special Cases",
      reading:    "Choosing a University & Unusual Degrees",
      listening:  "Apprenticeships & University vs. School Life",
      writing:    "Biography Writing (Naguib Mahfouz) & Opinion Essay"
    },
    term1: {
      vocabulary: "Term 1 (Units 1\u20136) Vocabulary & Idioms",
      grammar:    "Term 1 (Units 1\u20136) Grammar Rules Combined",
      reading:    "Term 1 (Units 1\u20136) Reading Passages (12 Texts)",
      listening:  "Term 1 Listening & 10 On-Demand 3D Videos",
      writing:    "Term 1 Essay & Writing Skills Combined"
    },
    term2: {
      vocabulary: "Term 2 (Units 7\u201312) Vocabulary & Idioms",
      grammar:    "Term 2 (Units 7\u201312) Grammar Rules Combined",
      reading:    "Term 2 (Units 7\u201312) Reading Passages (12 Texts)",
      listening:  "Term 2 Interviews, Radio Shows & Dialogs",
      writing:    "Term 2 Essays, Diaries, Biographies & Poetry"
    },
    all: {
      vocabulary: "All 12 Units Vocabulary & Idioms Combined",
      grammar:    "All 12 Units Grammar Rules Combined",
      reading:    "All 12 Units Reading Passages (24 Texts)",
      listening:  "All 12 Units Listening & 10 3D Videos",
      writing:    "All 12 Units Writing & Composition Skills"
    }
  };

  // Safe localStorage wrapper (file:// privacy modes may throw SecurityError)
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      if (err && err.name !== "SecurityError") console.warn("Storage read skipped:", err.name);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      if (err && err.name !== "SecurityError" && err.name !== "QuotaExceededError") {
        console.warn("Storage write skipped:", err.name);
      }
    }
  }

  function loadPrefs() {
    const saved = readStorage(PREFS_KEY, {});
    return saved && typeof saved === "object" ? saved : {};
  }

  function savePrefs(patch) {
    const next = { ...loadPrefs(), ...patch };
    writeStorage(PREFS_KEY, next);
  }

  // Unbiased CSPRNG integer in [0, max) using rejection sampling
  function randomInt(max) {
    if (max <= 1) return 0;
    const cryptoApi = typeof crypto !== "undefined" && crypto.getRandomValues ? crypto : null;
    if (cryptoApi) {
      const buf = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / max) * max;
      let val = 0;
      do {
        cryptoApi.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return val % max;
    }
    return Math.floor(Date.now() % max);
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function isMultiUnitMode(modeKey) {
    return modeKey === "all" || modeKey === "term1" || modeKey === "term2";
  }

  function getRoundSize(modeKey, categoryKey) {
    if (isMultiUnitMode(modeKey) && categoryKey === "mixed") return 50;
    if (categoryKey === "mixed") return 20;
    return 15;
  }

  function loadIdSet(key) {
    const parsed = readStorage(key, []);
    return new Set(Array.isArray(parsed) ? parsed : []);
  }

  function saveIdSet(key, set) {
    writeStorage(key, [...set]);
  }

  function getUnitPracticedCount(unitKey) {
    const u = window.QUIZ_UNITS[unitKey];
    if (!u) return 0;
    const validIds = new Set(u.questions.map((q) => q.id));
    const practiced = new Set();
    const categories = ["mixed", ...CATEGORY_ORDER];
    for (const mode of [unitKey, "term1", "term2", "all"]) {
      for (const cat of categories) {
        for (const id of loadIdSet(`we_quiz_${mode}_${cat}_seen_v6`)) {
          if (validIds.has(id)) practiced.add(id);
        }
      }
    }
    return practiced.size;
  }

  function hasAnyProgress() {
    return UNIT_ORDER.some((uk) => getUnitPracticedCount(uk) > 0);
  }

  function resetAllProgress() {
    if (!window.confirm("Clear saved practice progress across all units? You will start fresh rounds from all 1,740 questions.")) {
      return;
    }
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("we_quiz_") && k !== PREFS_KEY) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (err) {
      console.warn("Could not clear progress:", err.name);
    }
    SFX.click();
    renderUnitSelector();
  }

  function getUnitMeta(modeKey) {
    if (modeKey === "term1") {
      return {
        key: "term1",
        number: 0,
        shortTitle: "Term 1 (Units 1\u20136)",
        title: "First Term Assessment (Units 1\u20136)",
        hasVideos: true
      };
    }
    if (modeKey === "term2") {
      return {
        key: "term2",
        number: 0,
        shortTitle: "Term 2 (Units 7\u201312)",
        title: "Second Term Assessment (Units 7\u201312)",
        hasVideos: false
      };
    }
    if (modeKey === "all") {
      return {
        key: "all",
        number: 0,
        shortTitle: "All 12 Units",
        title: "Full-Year Assessment (Units 1\u201312)",
        hasVideos: true
      };
    }
    return window.QUIZ_UNITS[modeKey];
  }

  function getQuestionPool(modeKey, categoryKey = "mixed") {
    const combined = [];
    const targetUnits = TERM_UNITS[modeKey] || [modeKey];
    const multi = isMultiUnitMode(modeKey);
    for (const uk of targetUnits) {
      const u = window.QUIZ_UNITS[uk];
      if (!u) continue;
      u.questions.forEach((q) => {
        if (categoryKey !== "mixed" && q.category !== categoryKey) return;
        combined.push({
          ...q,
          unitKey: u.key,
          unitBadge: multi ? u.shortTitle : `${u.shortTitle}: ${u.title}`,
          groupKey: multi ? u.shortTitle : q.topic
        });
      });
    }
    return combined;
  }

  function randomizeChoices(q) {
    if (q.type === "tf") return { ...q };
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
    const mixed = shuffle(indexed);
    return {
      ...q,
      options: mixed.map((item) => item.text),
      answer: mixed.findIndex((item) => item.isCorrect)
    };
  }

  function pickBalanced(pool, count) {
    const byGroup = new Map();
    shuffle(pool).forEach((q) => {
      if (!byGroup.has(q.groupKey)) byGroup.set(q.groupKey, []);
      byGroup.get(q.groupKey).push(q);
    });
    const picked = [];
    const groups = shuffle([...byGroup.keys()]);
    while (picked.length < count) {
      let addedAny = false;
      for (const g of groups) {
        if (picked.length >= count) break;
        const list = byGroup.get(g);
        if (list && list.length > 0) {
          picked.push(list.pop());
          addedAny = true;
        }
      }
      if (!addedAny) break;
    }
    return picked;
  }

  // Group reading questions by passage so students finish Passage 1 before Passage 2
  function orderReadingByPassage(questions) {
    const groups = new Map();
    shuffle(questions).forEach((q) => {
      const pk = q.passage || "__none__";
      if (!groups.has(pk)) groups.set(pk, []);
      groups.get(pk).push(q);
    });
    const orderedKeys = shuffle([...groups.keys()]);
    const result = [];
    orderedKeys.forEach((pk, gIdx) => {
      shuffle(groups.get(pk)).forEach((q) => {
        result.push({
          ...q,
          passageOrderIndex: orderedKeys.length > 1 ? gIdx + 1 : 0,
          passageOrderTotal: orderedKeys.length > 1 ? orderedKeys.length : 0
        });
      });
    });
    return result;
  }

  function buildFreshRound(modeKey, categoryKey = "mixed") {
    const all = getQuestionPool(modeKey, categoryKey);
    const roundSize = Math.min(getRoundSize(modeKey, categoryKey), all.length);
    const seenKey = `we_quiz_${modeKey}_${categoryKey}_seen_v6`;
    const lastKey = `we_quiz_${modeKey}_${categoryKey}_last_v6`;

    const finalize = (picked) => {
      const arranged = categoryKey === "reading" ? orderReadingByPassage(picked) : shuffle(picked);
      return arranged.map(randomizeChoices);
    };

    if (all.length <= roundSize) {
      const picked = shuffle(all);
      const idSet = new Set(picked.map((q) => q.id));
      saveIdSet(seenKey, idSet);
      saveIdSet(lastKey, idSet);
      return finalize(picked);
    }

    const seen = loadIdSet(seenKey);
    const lastRound = loadIdSet(lastKey);
    const unseen = all.filter((q) => !seen.has(q.id));

    if (unseen.length < roundSize) {
      const leftover = shuffle(unseen);
      const leftoverIds = new Set(leftover.map((q) => q.id));
      const refillCandidates = all.filter((q) => !leftoverIds.has(q.id) && !lastRound.has(q.id));
      const picked = [...leftover, ...pickBalanced(refillCandidates, roundSize - leftover.length)];
      if (picked.length < roundSize) {
        const pickedIds = new Set(picked.map((q) => q.id));
        picked.push(...shuffle(all.filter((q) => !pickedIds.has(q.id))).slice(0, roundSize - picked.length));
      }
      const newSeen = new Set(picked.map((q) => q.id));
      saveIdSet(seenKey, newSeen);
      saveIdSet(lastKey, newSeen);
      return finalize(picked);
    }

    const picked = pickBalanced(unseen, roundSize);
    picked.forEach((q) => seen.add(q.id));
    saveIdSet(seenKey, seen);
    saveIdSet(lastKey, new Set(picked.map((q) => q.id)));
    return finalize(picked);
  }

  // Offline audio engine: embedded MP3 Data-URI pool (immune to file:// CORS & AudioContext locks)
  const SFX = (() => {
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

    return {
      isOn() { return on; },
      toggle() {
        on = !on;
        savePrefs({ sound: on });
        if (on) playClip("click");
        return on;
      },
      click() { playClip("click"); },
      correct() { playClip("correct"); },
      wrong() { playClip("wrong"); },
      win() { playClip("win"); }
    };
  })();

  const Confetti = (() => {
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    let parts = [];
    let raf = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    function burst(n = 60) {
      if (REDUCED_MOTION()) return;
      const cols = ["#4f1d7a", "#c88a12", "#15803d", "#7b52ab", "#d6b15e"];
      for (let i = 0; i < n; i++) {
        parts.push({
          x: randomInt(Math.max(1, canvas.width)),
          y: -16 - randomInt(80),
          vx: (randomInt(100) / 100 - 0.5) * 4.5,
          vy: 2.6 + (randomInt(100) / 100) * 4.2,
          size: 6 + (randomInt(100) / 100) * 5,
          rot: randomInt(360),
          vrot: (randomInt(100) / 100 - 0.5) * 8,
          color: cols[i % cols.length],
          life: 120 + randomInt(50)
        });
      }
      if (!raf) tick();
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => p.life > 0 && p.y < canvas.height + 24);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.rot += p.vrot;
        p.life--;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(tick) : null;
    }

    return { burst };
  })();

  const initialPrefs = loadPrefs();
  if (initialPrefs.theme === "dark" || initialPrefs.theme === "light") {
    document.documentElement.setAttribute("data-theme", initialPrefs.theme);
  }

  let currentTerm = TERM_UNITS[initialPrefs.term] ? initialPrefs.term : "term1";
  let currentMode = "unit1";
  let currentCategory = "mixed";
  let roundQuestions = [];
  let index = 0;
  let score = 0;
  let locked = false;
  let summaryStats = {};
  let activePassageId = null;
  let passageFontScale = 0.98;
  let lastFocusedBeforeModal = null;

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function setHash(hash) {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }

  function syncUtilityButtons() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const themeBtn = $("themeBtn");
    if (themeBtn) {
      themeBtn.replaceChildren(
        makeIcon(isDark ? "sun" : "moon"),
        el("span", "", isDark ? "Light" : "Dark")
      );
    }
    const soundBtn = $("soundBtn");
    if (soundBtn) {
      soundBtn.replaceChildren(makeIcon(SFX.isOn() ? "volOn" : "volOff"));
      soundBtn.title = SFX.isOn() ? "Sound On (Click to Mute)" : "Sound Muted (Click to Unmute)";
      soundBtn.setAttribute("aria-label", SFX.isOn() ? "Sound On" : "Sound Muted");
    }
    const fullBtn = $("fullBtn");
    if (fullBtn) {
      fullBtn.replaceChildren(makeIcon("fullscreen"));
    }
  }

  function renderUnitSelector() {
    const grid = $("unitGrid");
    grid.replaceChildren();
    const activeUnits = TERM_UNITS[currentTerm] || TERM1_UNITS;

    document.querySelectorAll(".term-tab").forEach((tab) => {
      const isActive = tab.dataset.term === currentTerm;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    const allLoadedUnits = UNIT_ORDER.filter((uk) => window.QUIZ_UNITS && window.QUIZ_UNITS[uk]);
    const totalAllQs = allLoadedUnits.reduce((sum, uk) => sum + window.QUIZ_UNITS[uk].questions.length, 0);
    const totalAllPassages = Object.keys(window.UNIT_PASSAGES || {}).length;
    const totalAllVideos = Object.keys(window.UNIT_VIDEOS || {}).length;

    $("metricUnits").textContent = String(allLoadedUnits.length).padStart(2, "0");
    $("metricQuestions").textContent = totalAllQs.toLocaleString("en-US");
    $("metricPassages").textContent = String(totalAllPassages);
    $("metricVideos").textContent = String(totalAllVideos);

    const termLoadedUnits = activeUnits.filter((uk) => window.QUIZ_UNITS && window.QUIZ_UNITS[uk]);
    const termQs = termLoadedUnits.reduce((sum, uk) => sum + window.QUIZ_UNITS[uk].questions.length, 0);
    const termPassages = termLoadedUnits.reduce((sum, uk) => sum + Object.keys(window.QUIZ_UNITS[uk].passages || {}).length, 0);
    const hasTermVideos = termLoadedUnits.some((uk) => window.QUIZ_UNITS[uk].hasVideos);

    if (currentTerm === "term1") {
      $("termSummaryNote").textContent = `Showing Units 01\u201306 \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages \u00B7 ${totalAllVideos} 3D Videos`;
      $("megaKicker").textContent = "Term 1 Full Review";
      $("megaTitle").textContent = "First Term Mixed Assessment (Units 1\u20136)";
      $("megaSub").textContent = `Practice one skill across Term 1 or start a 50-question mixed round from the ${termQs.toLocaleString("en-US")}-question bank.`;
    } else if (currentTerm === "term2") {
      $("termSummaryNote").textContent = `Showing Units 07\u201312 \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages`;
      $("megaKicker").textContent = "Term 2 Full Review";
      $("megaTitle").textContent = "Second Term Mixed Assessment (Units 7\u201312)";
      $("megaSub").textContent = `Practice one skill across Term 2 or start a 50-question mixed round from the ${termQs.toLocaleString("en-US")}-question bank.`;
    } else {
      $("termSummaryNote").textContent = `Showing All ${termLoadedUnits.length} Units \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages${hasTermVideos ? ` \u00B7 ${totalAllVideos} 3D Videos` : ""}`;
      $("megaKicker").textContent = "Full-Year Review";
      $("megaTitle").textContent = `All ${termLoadedUnits.length} Units Mixed Assessment`;
      $("megaSub").textContent = `Practice one skill across both terms or start a 50-question mixed round from the full ${termQs.toLocaleString("en-US")}-question bank.`;
    }

    $("resetProgressBtn").hidden = !hasAnyProgress();

    activeUnits.forEach((uk) => {
      const u = window.QUIZ_UNITS[uk];
      if (!u) return;
      const numStr = String(u.number).padStart(2, "0");
      const practiced = getUnitPracticedCount(u.key);

      const card = el("button", "unit-card");
      card.type = "button";
      card.dataset.unit = u.key;

      const top = el("div", "unit-card-top");
      const idxWrap = el("div", "unit-index");
      idxWrap.append(el("span", "unit-numeral", numStr), el("span", "unit-num-label", "Unit"));
      top.append(idxWrap, el("span", "count-tag", `${u.questions.length} Qs`));

      const titleEl = el("div", "unit-card-title", u.title);
      const focusEl = el("div", "unit-card-focus", UNIT_FOCUS_SUMMARY[u.key] || "");

      const footer = el("div", "unit-card-footer");
      const badges = el("div", "card-badges");
      badges.appendChild(el("span", "meta-note", "5 Sections"));

      if (u.hasVideos) {
        const vBadge = el("span", "video-badge");
        vBadge.append(makeIcon("video"), el("span", "", "3D Video"));
        badges.appendChild(vBadge);
      }
      if (practiced > 0) {
        badges.appendChild(el("span", "progress-chip", `${practiced}/${u.questions.length} done`));
      }

      const cta = el("span", "card-cta");
      cta.append(el("span", "", "Open"), makeIcon("arrowRight"));
      footer.append(badges, cta);

      card.append(top, titleEl, focusEl, footer);
      card.addEventListener("click", () => openTopicSelector(u.key));
      grid.appendChild(card);
    });

    $("megaIconSlot").replaceChildren(makeIcon("layers"));
    $("unitMixedIconSlot").replaceChildren(makeIcon("layers"));
  }

  function switchTerm(termKey, updateHash = true) {
    if (!TERM_UNITS[termKey] || termKey === currentTerm) return;
    currentTerm = termKey;
    savePrefs({ term: termKey });
    SFX.click();
    if (updateHash) setHash(`#${termKey}`);
    renderUnitSelector();
  }

  function openTopicSelector(modeKey, updateHash = true) {
    currentMode = modeKey;
    SFX.click();
    closeVideoSilent();
    if (updateHash) setHash(`#unit/${modeKey}`);

    const meta = getUnitMeta(modeKey);
    const multi = isMultiUnitMode(modeKey);
    const totalCount = getQuestionPool(modeKey, "mixed").length;
    const tagPrefix = multi ? meta.shortTitle : `Unit ${String(meta.number).padStart(2, "0")}`;
    $("selectedUnitTag").textContent = `${tagPrefix} \u00B7 ${totalCount.toLocaleString("en-US")} Questions`;
    $("topicHeading").textContent = meta.title;
    $("topicSubtitle").textContent = multi
      ? `Pick a skill across ${meta.shortTitle} or start a 50-question mixed round.`
      : "Pick one of the five skill sections below, or start a 20-question mixed round.";

    const grid = $("topicGrid");
    grid.replaceChildren();

    const subs = UNIT_SECTION_SUBS[modeKey] || UNIT_SECTION_SUBS.all;
    const perSectionRound = getRoundSize(modeKey, "vocabulary");

    CATEGORY_ORDER.forEach((catKey) => {
      const cm = CATEGORY_META[catKey];
      const pool = getQuestionPool(modeKey, catKey);
      const isCore = catKey === "vocabulary" || catKey === "grammar";
      const hasUnitVideos = Boolean(meta.hasVideos) && catKey === "listening";
      const iconName = hasUnitVideos ? "video" : catKey;
      const title = hasUnitVideos
        ? (multi ? "All Listening 3D" : "Listening 3D")
        : (multi ? `All ${cm.label}` : cm.label);

      const card = el("button", isCore ? "unit-card topic-card is-core" : "unit-card topic-card");
      card.type = "button";
      card.dataset.category = catKey;

      const top = el("div", "unit-card-top");
      const idxWrap = el("div", "unit-index");
      const iconBox = el("span", "card-icon-wrap");
      iconBox.appendChild(makeIcon(iconName));
      idxWrap.append(iconBox, el("span", "unit-num-label", cm.key));
      top.append(idxWrap, el("span", "count-tag", `${pool.length} Qs`));

      const titleEl = el("div", "unit-card-title", title);
      const subEl = el("div", "unit-card-sub", subs[catKey] || "");

      const footer = el("div", "unit-card-footer");
      const badges = el("div", "card-badges");
      const footerNote = catKey === "reading"
        ? `${perSectionRound} Qs \u00B7 Split Passages`
        : `${perSectionRound} Qs per round`;
      badges.appendChild(el("span", "meta-note", footerNote));

      if (hasUnitVideos) {
        const vChip = el("span", "video-badge");
        vChip.append(makeIcon("video"), el("span", "", "On-Demand"));
        badges.appendChild(vChip);
      }

      const cta = el("span", "card-cta");
      cta.append(el("span", "", "Start"), makeIcon("arrowRight"));
      footer.append(badges, cta);

      card.append(top, titleEl, subEl, footer);
      card.addEventListener("click", () => startQuiz(modeKey, catKey));
      grid.appendChild(card);
    });

    const mixedSize = getRoundSize(modeKey, "mixed");
    $("unitMixedTitle").textContent = multi
      ? `${meta.shortTitle} Mixed Exam (${mixedSize} Questions)`
      : `All Topics Mixed \u2014 ${meta.shortTitle} (${mixedSize} Questions)`;
    $("unitMixedSub").textContent = multi
      ? `Randomized without repeats across ${meta.shortTitle} and all 5 skills (${totalCount.toLocaleString("en-US")}-question bank)`
      : `Balanced mix across Vocabulary, Grammar, Reading, Listening, and Writing (${totalCount}-question bank)`;

    showScreen("topicScreen");
  }

  function startQuiz(modeKey, categoryKey) {
    currentMode = modeKey;
    currentCategory = categoryKey;
    roundQuestions = buildFreshRound(modeKey, categoryKey);
    index = 0;
    score = 0;
    locked = false;
    summaryStats = {};
    activePassageId = null;
    $("passagePane").classList.remove("collapsed");
    $("passageCollapseBtn").textContent = "Hide";
    SFX.click();
    showScreen("quizScreen");
    renderQuestion();
  }

  function goHome(updateHash = true) {
    SFX.click();
    closeVideoSilent();
    if (updateHash) setHash(`#${currentTerm}`);
    renderUnitSelector();
    showScreen("welcomeScreen");
  }

  function goTopics() {
    openTopicSelector(currentMode);
  }

  // Safely render **target vocabulary** inside textbook paragraphs using DOM nodes only
  function buildPassageParagraph(raw) {
    const p = document.createElement("p");
    const parts = String(raw).split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        p.appendChild(el("strong", "p-kw", part.slice(2, -2)));
      } else if (part) {
        p.appendChild(document.createTextNode(part));
      }
    }
    return p;
  }

  function renderPassagePane(q) {
    const wrap = $("quizWrap");
    const pane = $("passagePane");
    const passageBank = window.UNIT_PASSAGES || {};
    const passage = q.passage ? passageBank[q.passage] : null;

    if (!passage) {
      wrap.classList.remove("has-passage");
      activePassageId = null;
      return;
    }

    wrap.classList.add("has-passage");
    const orderPill = $("passageOrderPill");
    if (q.passageOrderTotal && q.passageOrderTotal > 1) {
      orderPill.textContent = `Passage ${q.passageOrderIndex} of ${q.passageOrderTotal}`;
      orderPill.hidden = false;
    } else {
      orderPill.hidden = true;
    }

    if (activePassageId !== passage.id) {
      activePassageId = passage.id;
      $("passageLessonPill").textContent = passage.lesson;
      $("passageTitle").textContent = passage.title;
      const body = $("passageBody");
      body.replaceChildren(...passage.paragraphs.map(buildPassageParagraph));
      body.scrollTop = 0;
      pane.classList.remove("swap-anim");
      void pane.offsetWidth;
      pane.classList.add("swap-anim");
      pane.classList.remove("collapsed");
      $("passageCollapseBtn").textContent = "Hide";
    }
  }

  function renderQuestion() {
    closeVideoSilent();
    const q = roundQuestions[index];
    locked = false;

    renderPassagePane(q);

    $("qCounter").textContent = `Question ${index + 1} of ${roundQuestions.length}`;
    $("progressFill").style.width = `${(index / roundQuestions.length) * 100}%`;
    $("scorePill").textContent = `Score: ${score}`;

    $("unitPill").textContent = q.unitBadge;
    $("topicBadge").textContent = q.topic;

    const videoBank = window.UNIT_VIDEOS || {};
    const vidBtn = $("watchVideoBtn");
    if (q.video && videoBank[q.video]) {
      vidBtn.hidden = false;
      vidBtn.onclick = () => openVideo(videoBank[q.video]);
    } else {
      vidBtn.hidden = true;
      vidBtn.onclick = null;
    }

    $("questionText").textContent = q.prompt;
    $("feedbackBar").className = "feedback-bar";

    const grid = $("answersGrid");
    grid.replaceChildren();
    q.options.forEach((text, i) => {
      const btn = el("button", q.type === "tf" ? "answer-btn tf-choice" : "answer-btn");
      btn.type = "button";
      btn.dataset.idx = String(i);
      const label = q.type === "tf" ? (i === 0 ? "T" : "F") : LETTERS[i];
      const choiceText = q.type === "tf" ? (i === 0 ? "True" : "False") : text;
      btn.append(el("span", "keycap", label), el("span", "", choiceText));
      btn.addEventListener("click", () => chooseAnswer(i));
      grid.appendChild(btn);
    });
  }

  function chooseAnswer(chosen) {
    if (locked) return;
    locked = true;

    const q = roundQuestions[index];
    const isCorrect = chosen === q.answer;

    const multi = isMultiUnitMode(currentMode);
    const statName = multi ? q.groupKey : q.topic;
    const statIconName = multi ? "layers" : q.category;

    if (!summaryStats[statName]) {
      summaryStats[statName] = { iconName: statIconName, correct: 0, total: 0 };
    }
    summaryStats[statName].total++;

    if (isCorrect) {
      score++;
      summaryStats[statName].correct++;
      $("scorePill").textContent = `Score: ${score}`;
      SFX.correct();
    } else {
      SFX.wrong();
    }

    document.querySelectorAll("#answersGrid .answer-btn").forEach((btn) => {
      const i = Number(btn.dataset.idx);
      btn.disabled = true;
      if (i === q.answer) {
        btn.classList.add("is-correct");
      } else if (i === chosen && !isCorrect) {
        btn.classList.add("is-wrong");
      } else {
        btn.classList.add("dimmed");
      }
    });

    const bar = $("feedbackBar");
    bar.className = `feedback-bar show ${isCorrect ? "good" : "bad"}`;
    $("feedbackTitle").textContent = isCorrect ? "Correct" : "Check the Explanation";
    $("feedbackText").textContent = q.explanation;
    $("nextBtnLabel").textContent = index === roundQuestions.length - 1 ? "View Final Results" : "Next Question";
    $("progressFill").style.width = `${((index + 1) / roundQuestions.length) * 100}%`;
  }

  function nextQuestion() {
    SFX.click();
    if (index + 1 < roundQuestions.length) {
      index++;
      renderQuestion();
    } else {
      showResults();
    }
  }

  function showResults() {
    closeVideoSilent();
    const total = roundQuestions.length;
    const ratio = score / total;
    const pct = Math.round(ratio * 100);
    const stars = ratio >= 0.9 ? 5 : ratio >= 0.75 ? 4 : ratio >= 0.55 ? 3 : ratio >= 0.35 ? 2 : 1;
    const meta = getUnitMeta(currentMode);
    const catLabel = currentCategory === "mixed" ? "All Topics Mixed" : CATEGORY_META[currentCategory].label;
    const poolSize = getQuestionPool(currentMode, currentCategory).length;

    const starNodes = [];
    for (let i = 0; i < 5; i++) {
      const filled = i < stars;
      starNodes.push(makeIcon("star", { className: filled ? "star-ico filled" : "star-ico", filled }));
    }
    $("starsRow").replaceChildren(...starNodes);

    $("resultHeadline").textContent =
      ratio >= 0.85 ? "Strong Result" : ratio >= 0.6 ? "Solid Progress" : "Keep Practicing";
    $("bigScore").textContent = `${score} / ${total}`;
    $("scorePercent").textContent = `${pct}% Accuracy`;
    $("resultSub").textContent = `WE Secondary School \u00B7 ${meta.shortTitle} \u00B7 ${catLabel}`;
    $("playAgainBtn").textContent =
      poolSize <= total
        ? `Reshuffle Round (${total} Qs)`
        : `Next Fresh Round (${total} New Qs)`;

    const summary = $("summaryGrid");
    summary.replaceChildren();
    Object.entries(summaryStats).forEach(([name, st]) => {
      const tile = el("div", "sum-tile");
      const icoWrap = el("div", "s-icon");
      icoWrap.appendChild(makeIcon(st.iconName));
      tile.append(icoWrap, el("div", "s-name", name), el("div", "s-val", `${st.correct} / ${st.total}`));
      summary.appendChild(tile);
    });

    showScreen("resultScreen");
    SFX.win();
    if (ratio >= 0.6) Confetti.burst(80);
  }

  // On-demand video theater: strict local path allowlist, zero preload, focus trap + restore
  function setVideoStatus(text, isError = false) {
    const statusEl = $("videoStatus");
    if (!statusEl) return;
    if (!text) {
      statusEl.textContent = "";
      statusEl.className = "video-status";
      statusEl.hidden = true;
      return;
    }
    statusEl.textContent = text;
    statusEl.className = isError ? "video-status is-error" : "video-status";
    statusEl.hidden = false;
  }

  function openVideo(vid) {
    if (!vid || typeof vid.src !== "string" || !SAFE_VIDEO_SRC.test(vid.src)) {
      setVideoStatus("Invalid video path.", true);
      return;
    }
    SFX.click();
    lastFocusedBeforeModal = document.activeElement;
    const player = $("videoPlayer");
    const box = $("videoModal").querySelector(".video-box");
    if (box) box.classList.toggle("wide", vid.aspect === "wide");
    $("videoTitle").textContent = vid.title;
    setVideoStatus("Loading 3D video...");
    player.muted = false;
    player.volume = 1.0;
    player.setAttribute("src", vid.src);
    $("videoModal").classList.add("open");
    $("closeVideoBtn").focus();
    player.play().catch(() => undefined);
  }

  function closeVideoSilent() {
    const player = $("videoPlayer");
    const modal = $("videoModal");
    const wasOpen = modal && modal.classList.contains("open");
    if (player) {
      player.pause();
      if (player.hasAttribute("src")) {
        player.removeAttribute("src");
        player.load();
      }
    }
    setVideoStatus("");
    if (modal) modal.classList.remove("open");
    if (wasOpen && lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus();
      lastFocusedBeforeModal = null;
    }
  }

  function closeVideo() {
    closeVideoSilent();
    SFX.click();
  }

  $("videoPlayer").addEventListener("canplay", () => setVideoStatus(""));
  $("videoPlayer").addEventListener("playing", () => setVideoStatus(""));
  $("videoPlayer").addEventListener("waiting", () => {
    if ($("videoModal").classList.contains("open") && $("videoPlayer").getAttribute("src")) {
      setVideoStatus("Buffering video...");
    }
  });
  $("videoPlayer").addEventListener("error", () => {
    if ($("videoModal").classList.contains("open") && $("videoPlayer").getAttribute("src")) {
      setVideoStatus("Could not load video — please check connection.", true);
    }
  });

  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    savePrefs({ theme: next });
    syncUtilityButtons();
    SFX.click();
  }

  function toggleSound() {
    SFX.toggle();
    syncUtilityButtons();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => undefined);
    else document.exitFullscreen?.().catch(() => undefined);
    SFX.click();
  }

  function applyHashRoute() {
    const raw = window.location.hash.replace(/^#/, "");
    if (TERM_UNITS[raw]) {
      currentTerm = raw;
      savePrefs({ term: raw });
      closeVideoSilent();
      renderUnitSelector();
      showScreen("welcomeScreen");
      return;
    }
    if (raw.startsWith("unit/")) {
      const mk = raw.slice(5);
      if (TERM_UNITS[mk] || (window.QUIZ_UNITS && window.QUIZ_UNITS[mk])) {
        openTopicSelector(mk, false);
        return;
      }
    }
    closeVideoSilent();
    renderUnitSelector();
    showScreen("welcomeScreen");
  }

  $("brandHomeBtn").addEventListener("click", () => goHome(true));
  $("tabTerm1").addEventListener("click", () => switchTerm("term1"));
  $("tabTerm2").addEventListener("click", () => switchTerm("term2"));
  $("tabAllTerms").addEventListener("click", () => switchTerm("all"));
  $("resetProgressBtn").addEventListener("click", resetAllProgress);
  $("allMixBtn").addEventListener("click", () => openTopicSelector(currentTerm));
  $("backToUnitsFromTopics").addEventListener("click", () => goHome(true));
  $("unitMixedBtn").addEventListener("click", () => startQuiz(currentMode, "mixed"));

  $("backTopicsBtn").addEventListener("click", goTopics);
  $("backUnitsBtn").addEventListener("click", () => goHome(true));
  $("nextBtn").addEventListener("click", nextQuestion);
  $("playAgainBtn").addEventListener("click", () => startQuiz(currentMode, currentCategory));
  $("changeTopicBtn").addEventListener("click", goTopics);
  $("chooseAnotherBtn").addEventListener("click", () => goHome(true));

  $("closeVideoBtn").addEventListener("click", closeVideo);
  $("videoModal").addEventListener("click", (e) => {
    if (e.target === $("videoModal")) closeVideo();
  });
  $("videoFullBtn").addEventListener("click", () => {
    const player = $("videoPlayer");
    SFX.click();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => undefined);
    } else if (player.requestFullscreen) {
      player.requestFullscreen().catch(() => undefined);
    } else if (player.webkitEnterFullscreen) {
      player.webkitEnterFullscreen();
    }
  });

  function applyPassageFont() {
    $("passageBody").style.setProperty("--passage-fs", `${passageFontScale.toFixed(2)}rem`);
  }
  $("passageFontUp").addEventListener("click", () => {
    passageFontScale = Math.min(1.38, passageFontScale + 0.08);
    applyPassageFont();
    SFX.click();
  });
  $("passageFontDown").addEventListener("click", () => {
    passageFontScale = Math.max(0.82, passageFontScale - 0.08);
    applyPassageFont();
    SFX.click();
  });
  $("passageCollapseBtn").addEventListener("click", () => {
    const pane = $("passagePane");
    const isCollapsed = pane.classList.toggle("collapsed");
    $("passageCollapseBtn").textContent = isCollapsed ? "Show Passage" : "Hide";
    SFX.click();
  });

  $("themeBtn").addEventListener("click", toggleTheme);
  $("soundBtn").addEventListener("click", toggleSound);
  $("fullBtn").addEventListener("click", toggleFullscreen);
  window.addEventListener("hashchange", applyHashRoute);

  document.addEventListener("keydown", (e) => {
    const modal = $("videoModal");
    if (modal.classList.contains("open")) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeVideo();
      } else if (e.key === "Tab") {
        const focusables = [...modal.querySelectorAll("button, video[controls]")].filter((n) => !n.disabled && !n.hidden);
        if (focusables.length) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }
    if (!$("quizScreen").classList.contains("active")) return;
    if (locked && e.key === "Enter") {
      e.preventDefault();
      nextQuestion();
      return;
    }
    const key = e.key.toLowerCase();
    const idx = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 }[key];
    const currentQ = roundQuestions[index];
    if (idx !== undefined && currentQ && idx < currentQ.options.length) chooseAnswer(idx);
  });

  syncUtilityButtons();
  applyHashRoute();
})();
