/* Persistent preferences & per-unit practice progress (resilient under file:// privacy limits) */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { PREFS_KEY, UNIT_ORDER, CATEGORY_ORDER } = WE.config;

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
    writeStorage(PREFS_KEY, { ...loadPrefs(), ...patch });
  }

  function loadIdSet(key) {
    const parsed = readStorage(key, []);
    return new Set(Array.isArray(parsed) ? parsed : []);
  }

  function saveIdSet(key, set) {
    writeStorage(key, [...set]);
  }

  // Counts practiced unique IDs for a unit using ID prefix (works before lazy-loading unit data)
  function getUnitPracticedCount(unitKey) {
    const prefix = `${unitKey}_`;
    const practiced = new Set();
    const categories = ["mixed", ...CATEGORY_ORDER];
    for (const mode of [unitKey, "term1", "term2", "all"]) {
      for (const cat of categories) {
        for (const id of loadIdSet(`we_quiz_${mode}_${cat}_seen_v6`)) {
          if (typeof id === "string" && id.startsWith(prefix)) practiced.add(id);
        }
      }
    }
    return practiced.size;
  }

  function hasAnyProgress() {
    return UNIT_ORDER.some((uk) => getUnitPracticedCount(uk) > 0);
  }

  function clearAllProgress() {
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
  }

  WE.storage = {
    loadPrefs,
    savePrefs,
    loadIdSet,
    saveIdSet,
    getUnitPracticedCount,
    hasAnyProgress,
    clearAllProgress
  };
})();
