/* On-demand lazy loader for unit question banks with deduplication, timeout, jittered retry & validation */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { SAFE_UNIT_KEY, TERM_UNITS, ASSET_VERSION } = WE.config;

  const LOAD_TIMEOUT_MS = 12000;
  const MAX_ATTEMPTS = 2;
  const inFlight = new Map();

  function isValidLoadedUnit(unitKey) {
    const u = window.QUIZ_UNITS && window.QUIZ_UNITS[unitKey];
    return Boolean(u && Array.isArray(u.questions) && u.questions.length > 0);
  }

  function buildScriptSrc(unitKey) {
    const isFile = window.location && window.location.protocol === "file:";
    return isFile ? `data/${unitKey}.js` : `data/${unitKey}.js?v=${ASSET_VERSION}`;
  }

  function injectUnitScript(unitKey) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = buildScriptSrc(unitKey);
      script.async = true;

      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        script.remove();
        reject(new Error(`Timed out loading ${unitKey}`));
      }, LOAD_TIMEOUT_MS);

      script.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (isValidLoadedUnit(unitKey)) resolve(window.QUIZ_UNITS[unitKey]);
        else reject(new Error(`Invalid question bank format in ${unitKey}`));
      };

      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        reject(new Error(`Failed to load ${unitKey}`));
      };

      document.body.appendChild(script);
    });
  }

  async function loadUnitWithRetry(unitKey) {
    let lastError = null;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        return await injectUnitScript(unitKey);
      } catch (err) {
        lastError = err;
        if (attempt < MAX_ATTEMPTS) {
          const jitterMs = 250 + (Date.now() % 250);
          await new Promise((r) => setTimeout(r, jitterMs));
        }
      }
    }
    throw lastError;
  }

  function ensureUnit(unitKey) {
    if (!SAFE_UNIT_KEY.test(unitKey)) {
      return Promise.reject(new Error(`Unknown unit key: ${unitKey}`));
    }
    if (isValidLoadedUnit(unitKey)) {
      return Promise.resolve(window.QUIZ_UNITS[unitKey]);
    }
    if (inFlight.has(unitKey)) {
      return inFlight.get(unitKey);
    }
    const promise = loadUnitWithRetry(unitKey).finally(() => {
      inFlight.delete(unitKey);
    });
    inFlight.set(unitKey, promise);
    return promise;
  }

  function ensureModeLoaded(modeKey) {
    const targets = TERM_UNITS[modeKey] || [modeKey];
    return Promise.all(targets.map(ensureUnit));
  }

  WE.loader = { ensureUnit, ensureModeLoaded, isValidLoadedUnit };
})();
