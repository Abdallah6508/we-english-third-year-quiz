/* Application bootstrapper, global error boundary, race-safe async navigation & hash router */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $, makeIcon, el } = WE.dom;
  const { TERM_UNITS, UNIT_CATALOG } = WE.config;
  const { loadPrefs, savePrefs, clearAllProgress } = WE.storage;

  const initialPrefs = loadPrefs();
  if (initialPrefs.theme === "dark" || initialPrefs.theme === "light") {
    document.documentElement.setAttribute("data-theme", initialPrefs.theme);
  }

  let currentTerm = TERM_UNITS[initialPrefs.term] ? initialPrefs.term : "term1";
  let currentMode = "unit1";
  let navToken = 0; // Cancels stale async unit loads when user clicks another unit rapidly

  function setBanner(message, type = "") {
    const banner = $("appBanner");
    if (!banner) return;
    if (!message) {
      banner.hidden = true;
      banner.className = "app-banner";
      $("appBannerText").textContent = "";
      $("appBannerAction").hidden = true;
      return;
    }
    banner.hidden = false;
    banner.className = type ? `app-banner ${type}` : "app-banner";
    $("appBannerText").textContent = message;
    $("appBannerAction").hidden = type !== "is-error";
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function setHash(hash) {
    if (window.location.hash !== hash) window.location.hash = hash;
  }

  function syncUtilityButtons() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    $("themeBtn").replaceChildren(makeIcon(isDark ? "sun" : "moon"), el("span", "", isDark ? "Light" : "Dark"));
    const soundBtn = $("soundBtn");
    soundBtn.replaceChildren(makeIcon(WE.sfx.isOn() ? "volOn" : "volOff"));
    soundBtn.title = WE.sfx.isOn() ? "Sound On (Click to Mute)" : "Sound Muted (Click to Unmute)";
    soundBtn.setAttribute("aria-label", WE.sfx.isOn() ? "Sound On" : "Sound Muted");
    $("fullBtn").replaceChildren(makeIcon("fullscreen"));
  }

  function goHome(updateHash = true) {
    navToken++;
    setBanner("");
    WE.confetti.stop();
    WE.videoModal.closeSilent();
    WE.sfx.click();
    if (updateHash) setHash(`#${currentTerm}`);
    WE.homeView.render(currentTerm, openTopicSelector);
    showScreen("welcomeScreen");
  }

  function switchTerm(termKey, updateHash = true) {
    if (!TERM_UNITS[termKey] || termKey === currentTerm) return;
    currentTerm = termKey;
    savePrefs({ term: termKey });
    WE.sfx.click();
    if (updateHash) setHash(`#${termKey}`);
    WE.homeView.render(currentTerm, openTopicSelector);
  }

  async function openTopicSelector(modeKey, updateHash = true) {
    const token = ++navToken;
    currentMode = modeKey;
    WE.sfx.click();
    WE.confetti.stop();
    WE.videoModal.closeSilent();

    const meta = WE.engine.getUnitMeta(modeKey);
    const label = meta ? meta.shortTitle : modeKey;
    setBanner(`Loading ${label} question bank...`, "is-loading");

    try {
      await WE.loader.ensureModeLoaded(modeKey);
      if (token !== navToken) return;
      setBanner("");
      if (updateHash) setHash(`#unit/${modeKey}`);
      WE.topicView.render(modeKey, (mk, cat) => WE.quizView.start(mk, cat));
      showScreen("topicScreen");
    } catch (err) {
      if (token !== navToken) return;
      console.error("Unit bank load failed:", err);
      setBanner(`Could not load ${label}. Please check your connection or offline files and try again.`, "is-error");
    }
  }

  function resetAllProgress() {
    if (!window.confirm("Clear saved practice progress across all units? You will start fresh rounds from all 1,740 questions.")) {
      return;
    }
    clearAllProgress();
    WE.sfx.click();
    WE.homeView.render(currentTerm, openTopicSelector);
  }

  function applyHashRoute() {
    const raw = window.location.hash.replace(/^#/, "");
    if (TERM_UNITS[raw]) {
      currentTerm = raw;
      savePrefs({ term: raw });
      WE.videoModal.closeSilent();
      setBanner("");
      WE.homeView.render(currentTerm, openTopicSelector);
      showScreen("welcomeScreen");
      return;
    }
    if (raw.startsWith("unit/")) {
      const mk = raw.slice(5);
      if (TERM_UNITS[mk] || UNIT_CATALOG[mk]) {
        openTopicSelector(mk, false);
        return;
      }
    }
    WE.videoModal.closeSilent();
    setBanner("");
    WE.homeView.render(currentTerm, openTopicSelector);
    showScreen("welcomeScreen");
  }

  // Global error boundary so runtime faults show recovery controls instead of a broken screen
  window.addEventListener("error", (ev) => {
    console.error("Runtime error:", ev.message);
    setBanner("Something went wrong on this screen. Click Return Home to continue.", "is-error");
  });
  window.addEventListener("unhandledrejection", (ev) => {
    console.error("Unhandled promise rejection:", ev.reason);
    setBanner("A background request failed. Please try again or return home.", "is-error");
  });

  WE.videoModal.bind();
  WE.quizView.bind(showScreen);

  $("brandHomeBtn").addEventListener("click", () => goHome(true));
  $("appBannerAction").addEventListener("click", () => goHome(true));
  $("tabTerm1").addEventListener("click", () => switchTerm("term1"));
  $("tabTerm2").addEventListener("click", () => switchTerm("term2"));
  $("tabAllTerms").addEventListener("click", () => switchTerm("all"));
  $("resetProgressBtn").addEventListener("click", resetAllProgress);
  $("allMixBtn").addEventListener("click", () => openTopicSelector(currentTerm));
  $("backToUnitsFromTopics").addEventListener("click", () => goHome(true));
  $("unitMixedBtn").addEventListener("click", () => WE.quizView.start(currentMode, "mixed"));
  $("backTopicsBtn").addEventListener("click", () => openTopicSelector(currentMode));
  $("backUnitsBtn").addEventListener("click", () => goHome(true));
  $("changeTopicBtn").addEventListener("click", () => openTopicSelector(currentMode));
  $("chooseAnotherBtn").addEventListener("click", () => goHome(true));

  $("themeBtn").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    savePrefs({ theme: next });
    syncUtilityButtons();
    WE.sfx.click();
  });
  $("soundBtn").addEventListener("click", () => {
    WE.sfx.toggle();
    syncUtilityButtons();
  });
  $("fullBtn").addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => undefined);
    else document.exitFullscreen?.().catch(() => undefined);
    WE.sfx.click();
  });

  window.addEventListener("hashchange", applyHashRoute);
  document.addEventListener("keydown", (e) => {
    if (WE.videoModal.handleModalKeydown(e)) return;
    WE.quizView.handleKeydown(e);
  });

  syncUtilityButtons();
  applyHashRoute();
})();
