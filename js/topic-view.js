/* Screen 2: Asymmetric skill syllabus selector for a unit or multi-unit review */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $, makeIcon, el } = WE.dom;
  const { CATEGORY_ORDER, CATEGORY_META, UNIT_SECTION_SUBS } = WE.config;
  const { isMultiUnitMode, getRoundSize, getUnitMeta, getQuestionPool } = WE.engine;

  function render(modeKey, onStartQuiz) {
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
      card.addEventListener("click", () => onStartQuiz(modeKey, catKey));
      grid.appendChild(card);
    });

    const mixedSize = getRoundSize(modeKey, "mixed");
    $("unitMixedTitle").textContent = multi
      ? `${meta.shortTitle} Mixed Exam (${mixedSize} Questions)`
      : `All Topics Mixed \u2014 ${meta.shortTitle} (${mixedSize} Questions)`;
    $("unitMixedSub").textContent = multi
      ? `Randomized without repeats across ${meta.shortTitle} and all 5 skills (${totalCount.toLocaleString("en-US")}-question bank)`
      : `Balanced mix across Vocabulary, Grammar, Reading, Listening, and Writing (${totalCount}-question bank)`;
  }

  WE.topicView = { render };
})();
