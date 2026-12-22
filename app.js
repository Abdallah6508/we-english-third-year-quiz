/* ============================================================================
   WE English Third Year — Unified 6-Unit & 5-Section Anti-Repeat Quiz Engine
   870-Question Bank (6 Units × [50 Vocab, 50 Grammar, 15 Reading, 15 Listening, 15 Writing])
   + 12 Built-in Curriculum Reading Passages (Split-Screen + Grouped Passage Order)
   - Any Individual Section:     15 Fresh Random Qs / Round
   - All Topics Mixed in a Unit: 20 Fresh Random Qs (from 145 Qs)
   - Full Mega Mix (All 6 Units):50 Fresh Random Qs (from 870 Qs)
   ============================================================================ */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const SHAPES = ["▲", "◆", "●", "■"];
  const UNIT_ORDER = ["unit1", "unit2", "unit3", "unit4", "unit5", "unit6"];

  const CATEGORY_ORDER = ["vocabulary", "grammar", "reading", "listening", "writing"];
  const CATEGORY_META = {
    vocabulary: { key: "vocabulary", label: "Vocabulary & Idioms", icon: "💬", color: "#8b5cf6" },
    grammar:    { key: "grammar",    label: "Grammar",             icon: "⚙️", color: "#f59e0b" },
    reading:    { key: "reading",    label: "Reading",             icon: "📖", color: "#06b6d4" },
    listening:  { key: "listening",  label: "Listening",           icon: "🎧", color: "#ec4899" },
    writing:    { key: "writing",    label: "Writing & Skills",    icon: "✍️", color: "#10b981" }
  };

  // Specific curriculum subtitles per unit so each section card feels tailored
  const UNIT_SECTION_SUBS = {
    unit1: {
      vocabulary: "Medical terms & hard-work idioms",
      grammar:    "Present Perfect Simple & Continuous",
      reading:    "Hospital Nurse & Beyond the White Coat",
      listening:  "3D Videos: Emergency Call (123) & Caring Hearts",
      writing:    "Personal Blog Post & Shift Reports"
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
    all: {
      vocabulary: "All 6 Units Vocabulary & Idioms",
      grammar:    "All 6 Units Grammar Rules Combined",
      reading:    "All 6 Units Reading Passages Combined",
      listening:  "All 6 Units Listening & 10 3D Videos",
      writing:    "All 6 Units Essay & Writing Skills"
    }
  };

  function getRoundSize(modeKey, categoryKey) {
    if (modeKey === "all" && categoryKey === "mixed") return 50;
    if (categoryKey === "mixed") return 20;
    return 15;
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
        title: "Units 1–6 Mega Mix",
        emoji: "🌟",
        accent: "#8b5cf6",
        hasVideos: true
      };
    }
    return window.QUIZ_UNITS[modeKey];
  }

  function getQuestionPool(modeKey, categoryKey = "mixed") {
    const combined = [];
    const targetUnits = modeKey === "all" ? UNIT_ORDER : [modeKey];
    for (const uk of targetUnits) {
      const u = window.QUIZ_UNITS[uk];
      if (!u) continue;
      u.questions.forEach((q) => {
        if (categoryKey !== "mixed" && q.category !== categoryKey) return;
        combined.push({
          ...q,
          unitKey: u.key,
          unitBadge: modeKey === "all" ? `${u.emoji} ${u.shortTitle}` : `${u.emoji} ${u.shortTitle}: ${u.title}`,
          groupKey: modeKey === "all" ? u.shortTitle : q.topic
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

  // Group Reading questions consecutively by passage (shuffled group order + shuffled within each passage)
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

  // Anti-repeat random round builder per (modeKey, categoryKey)
  function buildFreshRound(modeKey, categoryKey = "mixed") {
    const all = getQuestionPool(modeKey, categoryKey);
    const roundSize = Math.min(getRoundSize(modeKey, categoryKey), all.length);
    const seenKey = `we_quiz_${modeKey}_${categoryKey}_seen_v6`;
    const lastKey = `we_quiz_${modeKey}_${categoryKey}_last_v6`;

    const finalize = (picked) => {
      const arranged = categoryKey === "reading" ? orderReadingByPassage(picked) : shuffle(picked);
      return arranged.map(randomizeChoices);
    };

    // If the pool size equals the round size (e.g., 15-Q Reading/Listening/Writing in a single unit),
    // include all questions freshly shuffled (and grouped by passage for Reading) every round.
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

  // App State
  let currentMode = "unit1";
  let currentCategory = "mixed";
  let roundQuestions = [];
  let index = 0;
  let score = 0;
  let locked = false;
  let summaryStats = {};
  let activePassageId = null;
  let passageFontScale = 1.02;

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Screen 1: Render 6 Unit Cards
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
          <span>${u.questions.length} Qs • 5 Sections${videoTag}</span>
          <span class="unit-card-cta">Open →</span>
        </div>
      `;
      card.addEventListener("click", () => openTopicSelector(u.key));
      grid.appendChild(card);
    });
  }

  // Screen 2: Render the 5 Sections + All Mixed Button for the Selected Unit (or All 6 Units)
  function openTopicSelector(modeKey) {
    currentMode = modeKey;
    SFX.click();
    closeVideoSilent();

    const meta = getUnitMeta(modeKey);
    const totalCount = getQuestionPool(modeKey, "mixed").length;
    $("selectedUnitTag").textContent = `${meta.emoji} ${meta.shortTitle}: ${meta.title} • ${totalCount} Questions`;
    $("topicHeading").textContent = modeKey === "all" ? "Choose Section (All 6 Units)" : "Choose Your Section";

    const grid = $("topicGrid");
    grid.innerHTML = "";

    const subs = UNIT_SECTION_SUBS[modeKey] || UNIT_SECTION_SUBS.all;
    const perSectionRound = getRoundSize(modeKey, "vocabulary");

    CATEGORY_ORDER.forEach((catKey) => {
      const cm = CATEGORY_META[catKey];
      const pool = getQuestionPool(modeKey, catKey);
      const hasUnitVideos = Boolean(meta.hasVideos) && catKey === "listening";
      const icon = hasUnitVideos ? "🎬" : cm.icon;
      const title = hasUnitVideos
        ? (modeKey === "all" ? "All Listening 3D" : "Listening 3D")
        : (modeKey === "all" ? `All ${cm.label}` : cm.label);

      const card = document.createElement("button");
      card.type = "button";
      card.className = "unit-card";
      card.dataset.category = catKey;
      card.style.setProperty("--u-accent", cm.color);
      const cardMetaText =
        catKey === "reading"
          ? `${perSectionRound} Qs • With Passages`
          : `${perSectionRound} Fresh Qs / Round`;
      card.innerHTML = `
        <div class="unit-card-top">
          <span class="unit-emoji">${icon}</span>
          <span class="unit-num-pill">${pool.length} Qs</span>
        </div>
        <div class="unit-card-title">${escapeHtml(title)}</div>
        <div class="unit-card-sub">${escapeHtml(subs[catKey] || "")}</div>
        <div class="unit-card-meta">
          <span>${cardMetaText}</span>
          <span class="unit-card-cta">Start →</span>
        </div>
      `;
      card.addEventListener("click", () => startQuiz(modeKey, catKey));
      grid.appendChild(card);
    });

    const mixedSize = getRoundSize(modeKey, "mixed");
    $("unitMixedBtn").textContent =
      modeKey === "all"
        ? `🌟 Full Mega Mix (All Units & Sections) — ${mixedSize} Fresh Random Questions (${totalCount} Bank)`
        : `🌟 All Topics Mixed (${meta.shortTitle}) — ${mixedSize} Fresh Random Questions (${totalCount} Bank)`;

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
    $("passageCollapseBtn").textContent = "▲ Hide";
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
      $("passageLessonPill").textContent = `📖 ${passage.lesson}`;
      $("passageTitle").textContent = passage.title;
      const body = $("passageBody");
      body.innerHTML = passage.paragraphs.map((p) => `<p>${formatPassageParagraph(p)}</p>`).join("");
      body.scrollTop = 0;
      pane.classList.remove("swap-anim");
      void pane.offsetWidth;
      pane.classList.add("swap-anim");
      // On mobile, expand automatically when switching to a brand-new passage
      pane.classList.remove("collapsed");
      $("passageCollapseBtn").textContent = "▲ Hide";
    }
  }

  function renderQuestion() {
    closeVideoSilent();
    const q = roundQuestions[index];
    locked = false;

    renderPassagePane(q);

    $("qCounter").textContent = `Question ${index + 1} / ${roundQuestions.length}`;
    $("progressFill").style.width = `${(index / roundQuestions.length) * 100}%`;
    $("scorePill").textContent = `⭐ Score: ${score}`;

    $("unitPill").textContent = q.unitBadge;

    const badge = $("topicBadge");
    badge.textContent = `${q.icon} ${q.topic}`;
    badge.style.background = q.color;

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
    closeVideoSilent();
    const total = roundQuestions.length;
    const ratio = score / total;
    const stars = ratio >= 0.9 ? 5 : ratio >= 0.75 ? 4 : ratio >= 0.55 ? 3 : ratio >= 0.35 ? 2 : 1;
    const meta = getUnitMeta(currentMode);
    const catLabel = currentCategory === "mixed" ? "All Topics Mixed" : CATEGORY_META[currentCategory].label;
    const poolSize = getQuestionPool(currentMode, currentCategory).length;

    $("starsRow").textContent = "⭐".repeat(stars) + "☆".repeat(5 - stars);
    $("resultHeadline").textContent =
      ratio >= 0.85 ? "Outstanding Work!" : ratio >= 0.6 ? "Great Job, Class!" : "Nice Effort — Let's Try Again!";
    $("bigScore").textContent = `${score} / ${total}`;
    $("resultSub").textContent = `WE Secondary School • ${meta.shortTitle} • ${catLabel}`;
    $("playAgainBtn").textContent =
      poolSize <= total
        ? `🔄 Play Again (Reshuffle ${total} Qs)`
        : `🔄 Play Again (${total} New Qs)`;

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

  // On-Demand Video Popup (zero preload — only downloads when user explicitly clicks Watch 3D Video,
  // and immediately cancels any in-flight download + frees memory when closed)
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
    setVideoStatus("⏳ Loading 3D video...");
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
        player.load(); // Halts any active network download immediately
      }
    }
    setVideoStatus("");
    $("videoModal").classList.remove("open");
  }
  function closeVideo() {
    closeVideoSilent();
    SFX.click();
  }

  // Video loading state feedback
  $("videoPlayer").addEventListener("canplay", () => setVideoStatus(""));
  $("videoPlayer").addEventListener("playing", () => setVideoStatus(""));
  $("videoPlayer").addEventListener("waiting", () => {
    if ($("videoModal").classList.contains("open") && $("videoPlayer").getAttribute("src")) {
      setVideoStatus("⏳ Buffering 3D video...");
    }
  });
  $("videoPlayer").addEventListener("error", () => {
    if ($("videoModal").classList.contains("open") && $("videoPlayer").getAttribute("src")) {
      setVideoStatus("⚠️ Could not load video — check connection and try again.", true);
    }
  });

  // Utility Toggles (synced across all screens)
  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    document.querySelectorAll(".theme-toggle").forEach((b) => (b.textContent = next === "dark" ? "☀️ Daylight" : "🌙 Dark"));
    document.querySelectorAll(".theme-toggle-short").forEach((b) => (b.textContent = next === "dark" ? "☀️" : "🌙"));
    SFX.click();
  }
  function toggleSound() {
    const on = SFX.toggle();
    document.querySelectorAll(".sound-toggle").forEach((b) => (b.textContent = on ? "🔊" : "🔇"));
  }
  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
    SFX.click();
  }

  // Bind UI Events
  $("allMixBtn").addEventListener("click", () => openTopicSelector("all"));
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

  // Reading Passage Controls (Font Size + Mobile Collapse)
  function applyPassageFont() {
    $("passageBody").style.setProperty("--passage-fs", `${passageFontScale.toFixed(2)}rem`);
  }
  $("passageFontUp").addEventListener("click", () => {
    passageFontScale = Math.min(1.42, passageFontScale + 0.1);
    applyPassageFont();
    SFX.click();
  });
  $("passageFontDown").addEventListener("click", () => {
    passageFontScale = Math.max(0.84, passageFontScale - 0.1);
    applyPassageFont();
    SFX.click();
  });
  $("passageCollapseBtn").addEventListener("click", () => {
    const pane = $("passagePane");
    const isCollapsed = pane.classList.toggle("collapsed");
    $("passageCollapseBtn").textContent = isCollapsed ? "▼ Read Passage" : "▲ Hide";
    SFX.click();
  });

  document.querySelectorAll(".theme-toggle, .theme-toggle-short").forEach((b) => b.addEventListener("click", toggleTheme));
  document.querySelectorAll(".sound-toggle").forEach((b) => b.addEventListener("click", toggleSound));
  document.querySelectorAll(".full-toggle").forEach((b) => b.addEventListener("click", toggleFullscreen));

  // Keyboard shortcuts (1-4 to pick answer, Enter for Next, Esc to close video)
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
    const idx = { "1": 0, "2": 1, "3": 2, "4": 3 }[e.key];
    const currentQ = roundQuestions[index];
    if (idx !== undefined && currentQ && idx < currentQ.options.length) chooseAnswer(idx);
  });

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  renderUnitSelector();
})();
