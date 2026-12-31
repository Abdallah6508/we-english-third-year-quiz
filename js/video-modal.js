/* On-demand 3D video theater: strict path allowlist, zero preload, stall timeout & focus trap */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $ } = WE.dom;
  const { SAFE_VIDEO_SRC } = WE.config;

  const STALL_TIMEOUT_MS = 20000;
  let lastFocused = null;
  let stallTimer = null;

  function clearStallTimer() {
    if (stallTimer) {
      clearTimeout(stallTimer);
      stallTimer = null;
    }
  }

  function setStatus(text, isError = false) {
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

  function open(vid) {
    if (!vid || typeof vid.src !== "string" || !SAFE_VIDEO_SRC.test(vid.src)) {
      setStatus("Invalid video path.", true);
      return;
    }
    WE.sfx.click();
    lastFocused = document.activeElement;
    const player = $("videoPlayer");
    const modal = $("videoModal");
    const box = modal.querySelector(".video-box");
    if (box) box.classList.toggle("wide", vid.aspect === "wide");
    $("videoTitle").textContent = vid.title;
    setStatus("Loading 3D video...");

    clearStallTimer();
    stallTimer = setTimeout(() => {
      if (modal.classList.contains("open") && player.readyState < 2) {
        setStatus("Video is taking longer than expected — check your connection or retry.", true);
      }
    }, STALL_TIMEOUT_MS);

    player.muted = false;
    player.volume = 1.0;
    player.setAttribute("src", vid.src);
    modal.classList.add("open");
    $("closeVideoBtn").focus();
    player.play().catch(() => undefined);
  }

  function closeSilent() {
    clearStallTimer();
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
    setStatus("");
    if (modal) modal.classList.remove("open");
    if (wasOpen && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  function close() {
    closeSilent();
    WE.sfx.click();
  }

  function handleModalKeydown(e) {
    const modal = $("videoModal");
    if (!modal.classList.contains("open")) return false;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return true;
    }
    if (e.key === "Tab") {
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
    return true;
  }

  function bind() {
    const player = $("videoPlayer");
    const modal = $("videoModal");
    player.addEventListener("canplay", () => { clearStallTimer(); setStatus(""); });
    player.addEventListener("playing", () => { clearStallTimer(); setStatus(""); });
    player.addEventListener("waiting", () => {
      if (modal.classList.contains("open") && player.getAttribute("src")) setStatus("Buffering video...");
    });
    player.addEventListener("error", () => {
      clearStallTimer();
      if (modal.classList.contains("open") && player.getAttribute("src")) {
        setStatus("Could not load video — please check connection.", true);
      }
    });
    $("closeVideoBtn").addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    $("videoFullBtn").addEventListener("click", () => {
      WE.sfx.click();
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
      else if (player.requestFullscreen) player.requestFullscreen().catch(() => undefined);
      else if (player.webkitEnterFullscreen) player.webkitEnterFullscreen();
    });
  }

  WE.videoModal = { open, close, closeSilent, handleModalKeydown, bind };
})();
