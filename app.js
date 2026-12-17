/* ============================================================================
   WE English Third Year — Unified 6-Unit Anti-Repeat Random Quiz Engine
   600-Question Bank (6 Units × 100 Qs) -> 20 Fresh Randomized Questions / Round!
   5 full zero-repeat rounds per unit & zero back-to-back repeats on wrap-around.
   ============================================================================ */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const SHAPES = ["▲", "◆", "●", "■"];
  const UNIT_ROUND_SIZE = 20;
  const MIX_ROUND_SIZE = 50;
  const UNIT_ORDER = ["unit1", "unit2", "unit3", "unit4", "unit5", "unit6"];

  function getRoundSize(modeKey) {
    return modeKey === "all" ? MIX_ROUND_SIZE : UNIT_ROUND_SIZE;
  }

  // Fisher-Yates unbiased shuffle
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Per-unit localStorage persistence for unseen tracking & last-round exclusion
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
    if (modeKey === "all") {
      return {
        key: "all",
        shortTitle: "All 6 Units",
        title: "Mega Mix (Units 1–6)",
        emoji: "🌟",
        accent: "#8b5cf6"
      };
    }
    return window.QUIZ_UNITS[modeKey];
  }

  function getQuestionPool(modeKey) {
    if (modeKey === "all") {
      const combined = [];
      for (const uk of UNIT_ORDER) {
        const u = window.QUIZ_UNITS[uk];
        if (!u) continue;
        u.questions.forEach((q) => {
          combined.push({
            ...q,
            unitKey: u.key,
            unitBadge: `${u.emoji} ${u.shortTitle}`,
            groupKey: u.shortTitle
          });
        });
      }
      return combined;
    }
    const u = window.QUIZ_UNITS[modeKey];
    return u.questions.map((q) => ({
      ...q,
      unitKey: u.key,
      unitBadge: `${u.emoji} ${u.shortTitle}: ${u.title}`,
      groupKey: q.topic
    }));
  }

  // Randomize A/B/C/D option order for MCQ questions (keep True/False in standard True | False order)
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

  // Pick a balanced set of ROUND_SIZE (20) questions from a list, round-robin by groupKey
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

  // Build a fresh random round (20 Qs per unit, 50 Qs for All 6 Units Mega Mix)
  // Guarantees ZERO repeats until all 100 (or 600) are played AND ZERO back-to-back repeats on wrap-around!
  function buildFreshRound(modeKey) {
    const all = getQuestionPool(modeKey);
    const roundSize = getRoundSize(modeKey);
    const ver = modeKey === "all" ? "v3" : "v2";
    const seenKey = `we_quiz_${modeKey}_seen_${ver}`;
    const lastKey = `we_quiz_${modeKey}_last_${ver}`;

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
      const newSeen = new Set(picked.map((q) => q.id));
      saveIdSet(seenKey, newSeen);
      saveIdSet(lastKey, newSeen);
      return shuffle(picked).map(randomizeChoices);
    }

    const picked = pickBalanced(unseen, roundSize);
    picked.forEach((q) => seen.add(q.id));
    saveIdSet(seenKey, seen);
    saveIdSet(lastKey, new Set(picked.map((q) => q.id)));
    return shuffle(picked).map(randomizeChoices);
  }

  // Expose helper for automated testing if needed
  window.__buildFreshRound = buildFreshRound;

  // Offline Web Audio API gentle sounds
  const SFX = (() => {
    let ctx = null;
    let on = true;
    function playTone(freq, dur, type = "triangle", vol = 0.14, delay = 0) {
      if (!on) return;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    return {
      toggle() { on = !on; return on; },
      click() { playTone(520, 0.06, "triangle", 0.08); },
      correct() {
        playTone(523.25, 0.11, "triangle", 0.15, 0);
        playTone(659.25, 0.11, "triangle", 0.15, 0.09);
        playTone(783.99, 0.25, "triangle", 0.16, 0.18);
      },
      wrong() {
        playTone(250, 0.16, "sawtooth", 0.1, 0);
        playTone(190, 0.26, "sawtooth", 0.1, 0.14);
      },
      win() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, "triangle", 0.16, i * 0.11));
      }
    };
  })();

  // Confetti burst
  const Confetti = (() => {
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    let parts = [];
    let raf = null;
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.addEventListener("resize", resize);
    resize();
    function burst(n = 80) {
      const cols = ["#8b5cf6", "#06b6d4", "#fbbf24", "#ec4899", "#10b981", "#ffffff"];
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * canvas.width,
          y: -20 - Math.random() * 100,
          vx: (Math.random() - 0.5) * 6,
          vy: 3 + Math.random() * 5,
          size: 7 + Math.random() * 6,
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 10,
          color: cols[i % cols.length],
          life: 140 + Math.random() * 60
        });
      }
      if (!raf) tick();
    }
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => p.life > 0 && p.y < canvas.height + 30);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.rot += p.vrot; p.life--;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(tick) : null;
    }
    return { burst };
  })();

  // Quiz State
  let currentMode = "unit1";
  let roundQuestions = [];
  let index = 0;
  let score = 0;
  let locked = false;
  let summaryStats = {};

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Render the 6 Unit Cards on the Home Screen
  function renderUnitSelector() {
    const grid = $("unitGrid");
    grid.innerHTML = "";
    UNIT_ORDER.forEach((uk) => {
      const u = window.QUIZ_UNITS[uk];
      if (!u) return;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "unit-card";
      card.dataset.unit = u.key;
      card.style.setProperty("--u-accent", u.accent);
      const videoTag = u.hasVideos ? " • 🎬 3D Videos" : "";
      card.innerHTML = `
        <div class="unit-card-top">
          <span class="unit-emoji">${u.emoji}</span>
          <span class="unit-num-pill">${escapeHtml(u.shortTitle)}</span>
        </div>
        <div class="unit-card-title">${escapeHtml(u.title)}</div>
        <div class="unit-card-meta">
          <span>${u.questions.length} Qs • 20/Round${videoTag}</span>
          <span class="unit-card-cta">Start →</span>
        </div>
      `;
      card.addEventListener("click", () => startUnitQuiz(u.key));
      grid.appendChild(card);
    });
  }

  function startUnitQuiz(modeKey) {
    currentMode = modeKey;
    roundQuestions = buildFreshRound(modeKey);
    index = 0;
    score = 0;
    locked = false;
    summaryStats = {};
    SFX.click();
    showScreen("quizScreen");
    renderQuestion();
  }

  function goHome() {
    SFX.click();
    closeVideoSilent();
    showScreen("welcomeScreen");
  }

  function renderQuestion() {
    const q = roundQuestions[index];
    locked = false;

    $("qCounter").textContent = `Question ${index + 1} / ${roundQuestions.length}`;
    $("progressFill").style.width = `${(index / roundQuestions.length) * 100}%`;
    $("scorePill").textContent = `⭐ Score: ${score}`;

    $("unitPill").textContent = q.unitBadge;

    const badge = $("topicBadge");
    badge.textContent = `${q.icon} ${q.topic}`;
    badge.style.background = q.color;

    const vidBtn = $("watchVideoBtn");
    if (q.video && window.UNIT6_VIDEOS && window.UNIT6_VIDEOS[q.video]) {
      vidBtn.style.display = "inline-flex";
      vidBtn.onclick = () => openVideo(window.UNIT6_VIDEOS[q.video]);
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
        btn.className = `answer-btn ${i === 0 ? "tf-true" : "tf-false"}`;
        btn.textContent = i === 0 ? "✓ True" : "✕ False";
      } else {
        btn.className = `answer-btn c${i}`;
        btn.innerHTML = `<span class="shape-badge">${SHAPES[i]}</span><span>${escapeHtml(text)}</span>`;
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

    const statName = currentMode === "all" ? q.groupKey : q.topic;
    const statIcon = currentMode === "all" ? (window.QUIZ_UNITS[q.unitKey]?.emoji || "📘") : q.icon;
    const statColor = currentMode === "all" ? (window.QUIZ_UNITS[q.unitKey]?.accent || q.color) : q.color;

    if (!summaryStats[statName]) {
      summaryStats[statName] = { icon: statIcon, color: statColor, correct: 0, total: 0 };
    }
    summaryStats[statName].total++;

    if (isCorrect) {
      score++;
      summaryStats[statName].correct++;
      $("scorePill").textContent = `⭐ Score: ${score}`;
      SFX.correct();
      Confetti.burst(55);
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
    $("feedbackTitle").textContent = isCorrect ? "🎉 Correct! Well done!" : "💡 Good try! Here's the right answer:";
    $("feedbackText").textContent = q.explanation;
    $("nextBtn").textContent = index === roundQuestions.length - 1 ? "See Final Score 🏆" : "Next Question →";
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
    const total = roundQuestions.length;
    const ratio = score / total;
    const stars = ratio >= 0.9 ? 5 : ratio >= 0.75 ? 4 : ratio >= 0.55 ? 3 : ratio >= 0.35 ? 2 : 1;
    const meta = getUnitMeta(currentMode);

    $("starsRow").textContent = "⭐".repeat(stars) + "☆".repeat(5 - stars);
    $("resultHeadline").textContent =
      ratio >= 0.85 ? "Outstanding Work!" : ratio >= 0.6 ? "Great Job, Class!" : "Nice Effort — Let's Try Again!";
    $("bigScore").textContent = `${score} / ${total}`;
    $("resultSub").textContent = `WE Secondary School of Applied Technology • ${meta.shortTitle}: ${meta.title}`;
    $("playAgainBtn").textContent = `🔄 Play Again (${getRoundSize(currentMode)} New Qs)`;

    const summary = $("summaryGrid");
    summary.innerHTML = "";
    Object.entries(summaryStats).forEach(([name, st]) => {
      const tile = document.createElement("div");
      tile.className = "sum-tile";
      tile.innerHTML = `
        <div class="s-icon">${st.icon}</div>
        <div class="s-name">${escapeHtml(name)}</div>
        <div class="s-val" style="color:${st.color}">${st.correct} / ${st.total}</div>
      `;
      summary.appendChild(tile);
    });

    showScreen("resultScreen");
    SFX.win();
    Confetti.burst(160);
  }

  // Video Popup
  function openVideo(vid) {
    SFX.click();
    const player = $("videoPlayer");
    $("videoTitle").textContent = vid.title;
    if (player.getAttribute("src") !== vid.src) player.setAttribute("src", vid.src);
    player.currentTime = 0;
    $("videoModal").classList.add("open");
    player.play().catch(() => {});
  }
  function closeVideoSilent() {
    $("videoPlayer").pause();
    $("videoModal").classList.remove("open");
  }
  function closeVideo() {
    closeVideoSilent();
    SFX.click();
  }

  // Utility Toggles
  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    $("themeBtn1").textContent = next === "dark" ? "☀️ Daylight" : "🌙 Dark";
    $("themeBtn2").textContent = next === "dark" ? "☀️" : "🌙";
    SFX.click();
  }
  function toggleSound() {
    const on = SFX.toggle();
    $("soundBtn1").textContent = on ? "🔊" : "🔇";
    $("soundBtn2").textContent = on ? "🔊" : "🔇";
  }
  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
    SFX.click();
  }

  // Bind UI Events
  $("allMixBtn").addEventListener("click", () => startUnitQuiz("all"));
  $("backUnitsBtn").addEventListener("click", goHome);
  $("nextBtn").addEventListener("click", nextQuestion);
  $("playAgainBtn").addEventListener("click", () => startUnitQuiz(currentMode));
  $("chooseAnotherBtn").addEventListener("click", goHome);

  $("closeVideoBtn").addEventListener("click", closeVideo);
  $("videoFullBtn").addEventListener("click", () => $("videoPlayer").requestFullscreen?.().catch(() => {}));

  $("themeBtn1").addEventListener("click", toggleTheme);
  $("themeBtn2").addEventListener("click", toggleTheme);
  $("soundBtn1").addEventListener("click", toggleSound);
  $("soundBtn2").addEventListener("click", toggleSound);
  $("fullBtn1").addEventListener("click", toggleFullscreen);
  $("fullBtn2").addEventListener("click", toggleFullscreen);

  // Keyboard shortcuts (1-4 to pick answer, Enter for Next, Esc to close video)
  document.addEventListener("keydown", (e) => {
    if ($("videoModal").classList.contains("open")) {
      if (e.key === "Escape") closeVideo();
      return;
    }
    if (!$("quizScreen").classList.contains("active")) return;
    if (locked && e.key === "Enter") { nextQuestion(); return; }
    const idx = { "1": 0, "2": 1, "3": 2, "4": 3 }[e.key];
    if (idx !== undefined && idx < roundQuestions[index].options.length) chooseAnswer(idx);
  });

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  renderUnitSelector();
})();
