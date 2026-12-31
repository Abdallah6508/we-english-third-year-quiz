/* ============================================================================
   WE English Third Year — Unified 12-Unit (Term 1 & Term 2) & 5-Section Quiz Engine
   1,740-Question Textbook-Verified Bank (12 Units × [50 Vocab, 50 Grammar, 15 Reading, 15 Listening, 15 Writing])
   + 24 Built-in Curriculum Reading Passages (Split-Screen + Grouped Passage Order)
   + 10 On-Demand 3D Listening Videos (Zero Preload)
   - Any Individual Section:      15 Fresh Random Qs / Round
   - All Topics Mixed in a Unit:  20 Fresh Random Qs (from 145 Qs)
   - Term / Full Mega Mix:        50 Fresh Random Qs (from 870 or 1,740 Qs)
   ============================================================================ */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const LETTERS = ["A", "B", "C", "D"];
  const TERM1_UNITS = ["unit1", "unit2", "unit3", "unit4", "unit5", "unit6"];
  const TERM2_UNITS = ["unit7", "unit8", "unit9", "unit10", "unit11", "unit12"];
  const UNIT_ORDER = [...TERM1_UNITS, ...TERM2_UNITS];
  const TERM_UNITS = {
    term1: TERM1_UNITS,
    term2: TERM2_UNITS,
    all: UNIT_ORDER
  };
  const CATEGORY_ORDER = ["vocabulary", "grammar", "reading", "listening", "writing"];

  // Crisp 1.75px stroke inline SVG icon library (100% offline, zero emoji clutter)
  const SVG_ATTR = 'class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const ICONS = {
    unit1:      `<svg ${SVG_ATTR}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/></svg>`,
    unit2:      `<svg ${SVG_ATTR}><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>`,
    unit3:      `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    unit4:      `<svg ${SVG_ATTR}><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`,
    unit5:      `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    unit6:      `<svg ${SVG_ATTR}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    unit7:      `<svg ${SVG_ATTR}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
    unit8:      `<svg ${SVG_ATTR}><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7 12 2"/></svg>`,
    unit9:      `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-24 12 12)"/></svg>`,
    unit10:     `<svg ${SVG_ATTR}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    unit11:     `<svg ${SVG_ATTR}><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`,
    unit12:     `<svg ${SVG_ATTR}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    vocabulary: `<svg ${SVG_ATTR}><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
    grammar:    `<svg ${SVG_ATTR}><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
    reading:    `<svg ${SVG_ATTR}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    listening:  `<svg ${SVG_ATTR}><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>`,
    video:      `<svg ${SVG_ATTR}><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 15 12 10 15 10 9"/></svg>`,
    writing:    `<svg ${SVG_ATTR}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    layers:     `<svg ${SVG_ATTR}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    arrowRight: `<svg ${SVG_ATTR}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    sun:        `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    moon:       `<svg ${SVG_ATTR}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    volOn:      `<svg ${SVG_ATTR}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    volOff:     `<svg ${SVG_ATTR}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
    fullscreen: `<svg ${SVG_ATTR}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    star:       `<svg class="star-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    starFilled: `<svg class="star-ico filled" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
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

  function isMultiUnitMode(modeKey) {
    return modeKey === "all" || modeKey === "term1" || modeKey === "term2";
  }

  function getRoundSize(modeKey, categoryKey) {
    if (isMultiUnitMode(modeKey) && categoryKey === "mixed") return 50;
    if (categoryKey === "mixed") return 20;
    return 15;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function loadIdSet(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }
  function saveIdSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]));
    } catch {
      // ignore storage restrictions on file:// if any
    }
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
        title: "Full Curriculum Assessment (Units 1\u201312)",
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
      const list = shuffle(groups.get(pk));
      list.forEach((q) => {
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

    let seen = loadIdSet(seenKey);
    const lastRound = loadIdSet(lastKey);

    const unseen = all.filter((q) => !seen.has(q.id));
    if (unseen.length < roundSize) {
      const leftover = shuffle(unseen);
      const leftoverIds = new Set(leftover.map((q) => q.id));
      const refillCandidates = all.filter((q) => !leftoverIds.has(q.id) && !lastRound.has(q.id));
      const needed = roundSize - leftover.length;
      const refill = pickBalanced(refillCandidates, needed);
      const picked = [...leftover, ...refill];
      if (picked.length < roundSize) {
        const pickedIds = new Set(picked.map((q) => q.id));
        const fallback = shuffle(all.filter((q) => !pickedIds.has(q.id)));
        picked.push(...fallback.slice(0, roundSize - picked.length));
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

  window.__buildFreshRound = buildFreshRound;

  // 100% Offline Studio Audio Engine:
  // Primary: Embedded MP3 Data-URI HTMLAudioElement pool (immune to file:// CORS & AudioContext locks)
  // Fallback: Unlocked Web Audio API harmonic synthesizer
  const SFX = (() => {
    let ctx = null;
    let on = true;
    const VOLS = { click: 0.58, correct: 0.88, wrong: 0.82, win: 0.92 };
    const pools = {};
    const cursors = {};

    function initPools() {
      const bank = window.OFFLINE_SFX_DATA;
      if (!bank || typeof Audio === "undefined") return;
      Object.keys(bank).forEach((name) => {
        const list = [];
        for (let i = 0; i < 3; i++) {
          try {
            const a = new Audio(bank[name]);
            a.preload = "auto";
            a.volume = VOLS[name] || 0.8;
            list.push(a);
          } catch {
            // ignore if Audio constructor unavailable (e.g. headless Node test)
          }
        }
        if (list.length) {
          pools[name] = list;
          cursors[name] = 0;
        }
      });
    }
    initPools();

    function unlockWebAudio() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
      } catch {
        // ignore
      }
    }
    window.addEventListener("pointerdown", unlockWebAudio, { once: true, passive: true });
    window.addEventListener("keydown", unlockWebAudio, { once: true, passive: true });

    function scheduleTone(freq, dur, type = "triangle", vol = 0.24, delay = 0) {
      if (!on) return;
      try {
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
          ctx.resume().then(run).catch(() => {});
        } else {
          run();
        }
      } catch {
        // ignore audio errors in restricted environments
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
        const idx = cursors[name] % list.length;
        cursors[name] = idx + 1;
        const audio = list[idx];
        try {
          audio.pause();
          audio.currentTime = 0;
          audio.volume = VOLS[name] || 0.8;
          const p = audio.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => playSynthFallback(name));
          }
          return;
        } catch {
          playSynthFallback(name);
          return;
        }
      }
      playSynthFallback(name);
    }

    return {
      isOn() { return on; },
      toggle() {
        on = !on;
        if (on) playClip("click");
        return on;
      },
      click() { playClip("click"); },
      correct() { playClip("correct"); },
      wrong() { playClip("wrong"); },
      win() { playClip("win"); }
    };
  })();

  // Restrained Institutional Confetti (Royal Purple, Antique Gold, Emerald, Slate)
  const Confetti = (() => {
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    let parts = [];
    let raf = null;
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.addEventListener("resize", resize);
    resize();
    function burst(n = 60) {
      const cols = ["#4f1d7a", "#c88a12", "#15803d", "#7b52ab", "#d6b15e"];
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * canvas.width,
          y: -16 - Math.random() * 80,
          vx: (Math.random() - 0.5) * 4.5,
          vy: 2.6 + Math.random() * 4.2,
          size: 6 + Math.random() * 5,
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 8,
          color: cols[i % cols.length],
          life: 120 + Math.random() * 50
        });
      }
      if (!raf) tick();
    }
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => p.life > 0 && p.y < canvas.height + 24);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.rot += p.vrot; p.life--;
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

  // App State
  let currentTerm = "term1";
  let currentMode = "unit1";
  let currentCategory = "mixed";
  let roundQuestions = [];
  let index = 0;
  let score = 0;
  let locked = false;
  let summaryStats = {};
  let activePassageId = null;
  let passageFontScale = 0.98;

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function syncUtilityButtons() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const themeBtn = $("themeBtn");
    if (themeBtn) {
      themeBtn.innerHTML = `${isDark ? ICONS.sun : ICONS.moon}<span>${isDark ? "Light" : "Dark"}</span>`;
    }
    const soundBtn = $("soundBtn");
    if (soundBtn) {
      soundBtn.innerHTML = SFX.isOn() ? ICONS.volOn : ICONS.volOff;
      soundBtn.title = SFX.isOn() ? "Sound On (Click to Mute)" : "Sound Muted (Click to Unmute)";
      soundBtn.setAttribute("aria-label", SFX.isOn() ? "Sound On" : "Sound Muted");
    }
    const fullBtn = $("fullBtn");
    if (fullBtn) {
      fullBtn.innerHTML = ICONS.fullscreen;
    }
  }

  // Screen 1: Render Institutional Unit Cards for Active Term (Term 1 / Term 2 / All 12)
  function renderUnitSelector() {
    const grid = $("unitGrid");
    grid.innerHTML = "";
    const activeUnits = TERM_UNITS[currentTerm] || TERM1_UNITS;

    // Sync tab active state
    document.querySelectorAll(".term-tab").forEach((tab) => {
      const isActive = tab.dataset.term === currentTerm;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    // Compute live curriculum metrics for hero band
    const allLoadedUnits = UNIT_ORDER.filter((uk) => window.QUIZ_UNITS && window.QUIZ_UNITS[uk]);
    const totalAllQs = allLoadedUnits.reduce((sum, uk) => sum + window.QUIZ_UNITS[uk].questions.length, 0);
    const totalAllPassages = Object.keys(window.UNIT_PASSAGES || {}).length;
    const totalAllVideos = Object.keys(window.UNIT_VIDEOS || {}).length;
    if ($("metricUnits")) $("metricUnits").textContent = String(allLoadedUnits.length).padStart(2, "0");
    if ($("metricQuestions")) $("metricQuestions").textContent = totalAllQs.toLocaleString("en-US");
    if ($("metricPassages")) $("metricPassages").textContent = String(totalAllPassages);
    if ($("metricVideos")) $("metricVideos").textContent = String(totalAllVideos);

    // Compute active term summary & update Mega Assessment Callout
    const termLoadedUnits = activeUnits.filter((uk) => window.QUIZ_UNITS && window.QUIZ_UNITS[uk]);
    const termQs = termLoadedUnits.reduce((sum, uk) => sum + window.QUIZ_UNITS[uk].questions.length, 0);
    const termPassages = termLoadedUnits.reduce((sum, uk) => sum + Object.keys(window.QUIZ_UNITS[uk].passages || {}).length, 0);
    const hasTermVideos = termLoadedUnits.some((uk) => window.QUIZ_UNITS[uk].hasVideos);

    if (currentTerm === "term1") {
      $("termSummaryNote").textContent = `Showing Units 01\u201306 \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages \u00B7 ${totalAllVideos} 3D Videos`;
      $("megaKicker").textContent = "Term 1 Comprehensive Review";
      $("megaTitle").textContent = "First Term Mega Assessment (Units 1\u20136)";
      $("megaSub").textContent = `Practice by individual skill across Term 1 or launch a 50-question comprehensive mix from the ${termQs.toLocaleString("en-US")}-question bank.`;
    } else if (currentTerm === "term2") {
      $("termSummaryNote").textContent = `Showing Units 07\u201312 \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages`;
      $("megaKicker").textContent = "Term 2 Comprehensive Review";
      $("megaTitle").textContent = "Second Term Mega Assessment (Units 7\u201312)";
      $("megaSub").textContent = `Practice by individual skill across Term 2 or launch a 50-question comprehensive mix from the ${termQs.toLocaleString("en-US")}-question bank.`;
    } else {
      $("termSummaryNote").textContent = `Showing All ${termLoadedUnits.length} Units \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages${hasTermVideos ? ` \u00B7 ${totalAllVideos} 3D Videos` : ""}`;
      $("megaKicker").textContent = "Full Year Comprehensive Review";
      $("megaTitle").textContent = `All ${termLoadedUnits.length} Units Mega Assessment`;
      $("megaSub").textContent = `Practice by individual skill across both terms or launch a 50-question comprehensive mix from the full ${termQs.toLocaleString("en-US")}-question bank.`;
    }

    activeUnits.forEach((uk) => {
      const u = window.QUIZ_UNITS[uk];
      if (!u) return;
      const numStr = String(u.number).padStart(2, "0");
      const card = document.createElement("button");
      card.type = "button";
      card.className = "unit-card";
      card.dataset.unit = u.key;
      const videoBadgeHtml = u.hasVideos
        ? `<span class="video-badge">${ICONS.video}<span>3D Video</span></span>`
        : "";
      card.innerHTML = `
        <div class="unit-card-top">
          <div class="unit-index">
            <span class="card-icon-wrap">${ICONS[uk] || ICONS.layers}</span>
            <span class="unit-num-label">Unit ${numStr}</span>
          </div>
          <span class="count-tag">${u.questions.length} Qs</span>
        </div>
        <div class="unit-card-title">${escapeHtml(u.title)}</div>
        <div class="unit-card-footer">
          <div class="card-badges">
            <span class="meta-note">5 Sections</span>
            ${videoBadgeHtml}
          </div>
          <span class="card-cta"><span>Open</span>${ICONS.arrowRight}</span>
        </div>
      `;
      card.addEventListener("click", () => openTopicSelector(u.key));
      grid.appendChild(card);
    });

    $("megaIconSlot").innerHTML = ICONS.layers;
    $("unitMixedIconSlot").innerHTML = ICONS.layers;
  }

  function switchTerm(termKey) {
    if (!TERM_UNITS[termKey] || termKey === currentTerm) return;
    currentTerm = termKey;
    SFX.click();
    renderUnitSelector();
  }

  // Screen 2: Render the 5 Skill Sections + Mixed Button
  function openTopicSelector(modeKey) {
    currentMode = modeKey;
    SFX.click();
    closeVideoSilent();

    const meta = getUnitMeta(modeKey);
    const multi = isMultiUnitMode(modeKey);
    const totalCount = getQuestionPool(modeKey, "mixed").length;
    const tagPrefix = multi ? meta.shortTitle : `Unit ${String(meta.number).padStart(2, "0")}`;
    $("selectedUnitTag").textContent = `${tagPrefix} \u00B7 ${totalCount.toLocaleString("en-US")} Questions`;
    $("topicHeading").textContent = meta.title;
    $("topicSubtitle").textContent = multi
      ? `Choose a skill area across ${meta.shortTitle} or launch a 50-question comprehensive mix.`
      : "Choose one of the five curriculum skill sections below, or start a 20-question mixed round.";

    const grid = $("topicGrid");
    grid.innerHTML = "";

    const subs = UNIT_SECTION_SUBS[modeKey] || UNIT_SECTION_SUBS.all;
    const perSectionRound = getRoundSize(modeKey, "vocabulary");

    CATEGORY_ORDER.forEach((catKey) => {
      const cm = CATEGORY_META[catKey];
      const pool = getQuestionPool(modeKey, catKey);
      const hasUnitVideos = Boolean(meta.hasVideos) && catKey === "listening";
      const iconSvg = hasUnitVideos ? ICONS.video : ICONS[catKey];
      const title = hasUnitVideos
        ? (multi ? "All Listening 3D" : "Listening 3D")
        : (multi ? `All ${cm.label}` : cm.label);

      const card = document.createElement("button");
      card.type = "button";
      card.className = "unit-card";
      card.dataset.category = catKey;

      const footerNote =
        catKey === "reading"
          ? `${perSectionRound} Qs \u00B7 Split Passages`
          : `${perSectionRound} Qs per round`;

      const videoChip = hasUnitVideos
        ? `<span class="video-badge">${ICONS.video}<span>On-Demand</span></span>`
        : "";

      card.innerHTML = `
        <div class="unit-card-top">
          <div class="unit-index">
            <span class="card-icon-wrap">${iconSvg}</span>
            <span class="unit-num-label">${escapeHtml(cm.key)}</span>
          </div>
          <span class="count-tag">${pool.length} Qs</span>
        </div>
        <div class="unit-card-title">${escapeHtml(title)}</div>
        <div class="unit-card-sub">${escapeHtml(subs[catKey] || "")}</div>
        <div class="unit-card-footer">
          <div class="card-badges">
            <span class="meta-note">${footerNote}</span>
            ${videoChip}
          </div>
          <span class="card-cta"><span>Start</span>${ICONS.arrowRight}</span>
        </div>
      `;
      card.addEventListener("click", () => startQuiz(modeKey, catKey));
      grid.appendChild(card);
    });

    const mixedSize = getRoundSize(modeKey, "mixed");
    $("unitMixedTitle").textContent = multi
      ? `${meta.shortTitle} Comprehensive Mix (${mixedSize} Questions)`
      : `All Topics Mixed \u2014 ${meta.shortTitle} (${mixedSize} Questions)`;
    $("unitMixedSub").textContent = multi
      ? `Randomly drawn without repeats across ${meta.shortTitle} and all 5 skills (${totalCount.toLocaleString("en-US")}-question bank)`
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

  function goHome() {
    SFX.click();
    closeVideoSilent();
    showScreen("welcomeScreen");
  }

  function goTopics() {
    openTopicSelector(currentMode);
  }

  function formatPassageParagraph(raw) {
    return escapeHtml(raw).replace(/\*\*(.+?)\*\*/g, '<strong class="p-kw">$1</strong>');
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
      orderPill.style.display = "inline-flex";
    } else {
      orderPill.style.display = "none";
    }

    if (activePassageId !== passage.id) {
      activePassageId = passage.id;
      $("passageLessonPill").textContent = passage.lesson;
      $("passageTitle").textContent = passage.title;
      const body = $("passageBody");
      body.innerHTML = passage.paragraphs.map((p) => `<p>${formatPassageParagraph(p)}</p>`).join("");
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

    const videoBank = window.UNIT_VIDEOS || window.UNIT6_VIDEOS || {};
    const vidBtn = $("watchVideoBtn");
    if (q.video && videoBank[q.video]) {
      vidBtn.style.display = "inline-flex";
      vidBtn.onclick = () => openVideo(videoBank[q.video]);
    } else {
      vidBtn.style.display = "none";
      vidBtn.onclick = null;
    }

    $("questionText").textContent = q.prompt;
    $("feedbackBar").className = "feedback-bar";

    const grid = $("answersGrid");
    grid.innerHTML = "";
    q.options.forEach((text, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.idx = i;

      if (q.type === "tf") {
        btn.className = "answer-btn tf-choice";
        btn.innerHTML = `<span class="keycap">${i === 0 ? "T" : "F"}</span><span>${i === 0 ? "True" : "False"}</span>`;
      } else {
        btn.className = "answer-btn";
        btn.innerHTML = `<span class="keycap">${LETTERS[i]}</span><span>${escapeHtml(text)}</span>`;
      }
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
    const statIcon = multi ? (ICONS[q.unitKey] || ICONS.layers) : (ICONS[q.category] || ICONS.layers);

    if (!summaryStats[statName]) {
      summaryStats[statName] = { iconSvg: statIcon, correct: 0, total: 0 };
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
    $("feedbackTitle").textContent = isCorrect ? "Correct Answer" : "Review the Correct Answer";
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

    $("starsRow").innerHTML = ICONS.starFilled.repeat(stars) + ICONS.star.repeat(5 - stars);
    $("resultHeadline").textContent =
      ratio >= 0.85 ? "Outstanding Performance" : ratio >= 0.6 ? "Well Done" : "Good Practice \u2014 Try Another Round";
    $("bigScore").textContent = `${score} / ${total}`;
    $("scorePercent").textContent = `${pct}% Accuracy`;
    $("resultSub").textContent = `WE Secondary School \u00B7 ${meta.shortTitle} \u00B7 ${catLabel}`;
    $("playAgainBtn").textContent =
      poolSize <= total
        ? `Reshuffle Round (${total} Qs)`
        : `Next Fresh Round (${total} New Qs)`;

    const summary = $("summaryGrid");
    summary.innerHTML = "";
    Object.entries(summaryStats).forEach(([name, st]) => {
      const tile = document.createElement("div");
      tile.className = "sum-tile";
      tile.innerHTML = `
        <div class="s-icon">${st.iconSvg}</div>
        <div class="s-name">${escapeHtml(name)}</div>
        <div class="s-val">${st.correct} / ${st.total}</div>
      `;
      summary.appendChild(tile);
    });

    showScreen("resultScreen");
    SFX.win();
    if (ratio >= 0.6) Confetti.burst(90);
  }

  // On-Demand Video Theater (ZERO preload — loads only on click, immediately aborts & frees on close)
  function setVideoStatus(text, isError = false) {
    const el = $("videoStatus");
    if (!el) return;
    if (!text) {
      el.textContent = "";
      el.className = "video-status";
      el.style.display = "none";
      return;
    }
    el.textContent = text;
    el.className = isError ? "video-status is-error" : "video-status";
    el.style.display = "inline-block";
  }

  function openVideo(vid) {
    SFX.click();
    const player = $("videoPlayer");
    const box = $("videoModal").querySelector(".video-box");
    if (box) box.classList.toggle("wide", vid.aspect === "wide");
    $("videoTitle").textContent = vid.title;
    setVideoStatus("Loading 3D video...");
    player.muted = false;
    player.volume = 1.0;
    player.setAttribute("src", vid.src);
    $("videoModal").classList.add("open");
    player.play().catch(() => {});
  }

  function closeVideoSilent() {
    const player = $("videoPlayer");
    if (player) {
      player.pause();
      if (player.hasAttribute("src")) {
        player.removeAttribute("src");
        player.load();
      }
    }
    setVideoStatus("");
    $("videoModal").classList.remove("open");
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

  // Utility Toggles
  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    syncUtilityButtons();
    SFX.click();
  }
  function toggleSound() {
    SFX.toggle();
    syncUtilityButtons();
  }
  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
    SFX.click();
  }

  // Bind UI Events
  $("brandHomeBtn").addEventListener("click", goHome);
  $("tabTerm1").addEventListener("click", () => switchTerm("term1"));
  $("tabTerm2").addEventListener("click", () => switchTerm("term2"));
  $("tabAllTerms").addEventListener("click", () => switchTerm("all"));
  $("allMixBtn").addEventListener("click", () => openTopicSelector(currentTerm));
  $("backToUnitsFromTopics").addEventListener("click", goHome);
  $("unitMixedBtn").addEventListener("click", () => startQuiz(currentMode, "mixed"));

  $("backTopicsBtn").addEventListener("click", goTopics);
  $("backUnitsBtn").addEventListener("click", goHome);
  $("nextBtn").addEventListener("click", nextQuestion);
  $("playAgainBtn").addEventListener("click", () => startQuiz(currentMode, currentCategory));
  $("changeTopicBtn").addEventListener("click", goTopics);
  $("chooseAnotherBtn").addEventListener("click", goHome);

  $("closeVideoBtn").addEventListener("click", closeVideo);
  $("videoModal").addEventListener("click", (e) => {
    if (e.target === $("videoModal")) closeVideo();
  });
  $("videoFullBtn").addEventListener("click", () => {
    const player = $("videoPlayer");
    SFX.click();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else if (player.requestFullscreen) {
      player.requestFullscreen().catch(() => {});
    } else if (player.webkitEnterFullscreen) {
      player.webkitEnterFullscreen();
    }
  });

  // Reading Passage Controls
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

  // Keyboard shortcuts (1-4 or A-D to pick answer, Enter for Next, Esc to close video)
  document.addEventListener("keydown", (e) => {
    if ($("videoModal").classList.contains("open")) {
      if (e.key === "Escape") closeVideo();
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

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  syncUtilityButtons();
  renderUnitSelector();
})();
