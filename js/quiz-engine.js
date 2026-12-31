/* CSPRNG shuffling, balanced category selection, passage grouping & non-repeating round builder */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { TERM_UNITS, UNIT_CATALOG } = WE.config;
  const { loadIdSet, saveIdSet } = WE.storage;

  // Unbiased CSPRNG integer in [0, max) via rejection sampling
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
    return Date.now() % max;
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

  function getUnitMeta(modeKey) {
    if (modeKey === "term1") {
      return { key: "term1", number: 0, shortTitle: "Term 1 (Units 1\u20136)", title: "First Term Assessment (Units 1\u20136)", hasVideos: true };
    }
    if (modeKey === "term2") {
      return { key: "term2", number: 0, shortTitle: "Term 2 (Units 7\u201312)", title: "Second Term Assessment (Units 7\u201312)", hasVideos: false };
    }
    if (modeKey === "all") {
      return { key: "all", number: 0, shortTitle: "All 12 Units", title: "Full-Year Assessment (Units 1\u201312)", hasVideos: true };
    }
    return (window.QUIZ_UNITS && window.QUIZ_UNITS[modeKey]) || UNIT_CATALOG[modeKey];
  }

  function getQuestionPool(modeKey, categoryKey = "mixed") {
    const combined = [];
    const targetUnits = TERM_UNITS[modeKey] || [modeKey];
    const multi = isMultiUnitMode(modeKey);
    for (const uk of targetUnits) {
      const u = window.QUIZ_UNITS && window.QUIZ_UNITS[uk];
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

  // Group reading questions by passage so students complete Passage 1 before Passage 2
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

  WE.engine = {
    randomInt,
    shuffle,
    isMultiUnitMode,
    getRoundSize,
    getUnitMeta,
    getQuestionPool,
    buildFreshRound
  };
})();
