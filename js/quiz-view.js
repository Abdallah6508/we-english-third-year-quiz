/* Screen 3: Focused quiz workspace & split-screen reading booklet */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $, el } = WE.dom;
  const { LETTERS } = WE.config;
  const { isMultiUnitMode, buildFreshRound } = WE.engine;

  let currentMode = "unit1";
  let currentCategory = "mixed";
  let roundQuestions = [];
  let index = 0;
  let score = 0;
  let locked = false;
  let summaryStats = {};
  let activePassageId = null;
  let passageFontScale = 0.98;
  let showScreenCb = () => {};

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
    const passage = q.passage && window.UNIT_PASSAGES ? window.UNIT_PASSAGES[q.passage] : null;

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
    WE.videoModal.closeSilent();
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
      vidBtn.onclick = () => WE.videoModal.open(videoBank[q.video]);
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
      WE.sfx.correct();
    } else {
      WE.sfx.wrong();
    }

    document.querySelectorAll("#answersGrid .answer-btn").forEach((btn) => {
      const i = Number(btn.dataset.idx);
      btn.disabled = true;
      if (i === q.answer) btn.classList.add("is-correct");
      else if (i === chosen && !isCorrect) btn.classList.add("is-wrong");
      else btn.classList.add("dimmed");
    });

    const bar = $("feedbackBar");
    bar.className = `feedback-bar show ${isCorrect ? "good" : "bad"}`;
    $("feedbackTitle").textContent = isCorrect ? "Correct" : "Check the Explanation";
    $("feedbackText").textContent = q.explanation;
    $("nextBtnLabel").textContent = index === roundQuestions.length - 1 ? "View Final Results" : "Next Question";
    $("progressFill").style.width = `${((index + 1) / roundQuestions.length) * 100}%`;
  }

  function nextQuestion() {
    WE.sfx.click();
    if (index + 1 < roundQuestions.length) {
      index++;
      renderQuestion();
    } else {
      WE.resultsView.render({
        modeKey: currentMode,
        categoryKey: currentCategory,
        score,
        total: roundQuestions.length,
        summaryStats,
        onShowScreen: showScreenCb
      });
    }
  }

  function start(modeKey, categoryKey) {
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
    WE.confetti.stop();
    WE.sfx.click();
    showScreenCb("quizScreen");
    renderQuestion();
  }

  function handleKeydown(e) {
    if (!$("quizScreen").classList.contains("active")) return;
    if (locked && e.key === "Enter") {
      e.preventDefault();
      nextQuestion();
      return;
    }
    const idx = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 }[e.key.toLowerCase()];
    const currentQ = roundQuestions[index];
    if (idx !== undefined && currentQ && idx < currentQ.options.length) chooseAnswer(idx);
  }

  function bind(onShowScreen) {
    showScreenCb = onShowScreen;
    $("nextBtn").addEventListener("click", nextQuestion);
    $("playAgainBtn").addEventListener("click", () => start(currentMode, currentCategory));

    const applyPassageFont = () => $("passageBody").style.setProperty("--passage-fs", `${passageFontScale.toFixed(2)}rem`);
    $("passageFontUp").addEventListener("click", () => {
      passageFontScale = Math.min(1.38, passageFontScale + 0.08);
      applyPassageFont();
      WE.sfx.click();
    });
    $("passageFontDown").addEventListener("click", () => {
      passageFontScale = Math.max(0.82, passageFontScale - 0.08);
      applyPassageFont();
      WE.sfx.click();
    });
    $("passageCollapseBtn").addEventListener("click", () => {
      const isCollapsed = $("passagePane").classList.toggle("collapsed");
      $("passageCollapseBtn").textContent = isCollapsed ? "Show Passage" : "Hide";
      WE.sfx.click();
    });
  }

  WE.quizView = { bind, start, handleKeydown };
})();
