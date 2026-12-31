/* Screen 4: Assessment results summary, star rating & skill breakdown */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $, makeIcon, el } = WE.dom;
  const { CATEGORY_META } = WE.config;
  const { getUnitMeta, getQuestionPool } = WE.engine;

  function render({ modeKey, categoryKey, score, total, summaryStats, onShowScreen }) {
    WE.videoModal.closeSilent();
    const ratio = total > 0 ? score / total : 0;
    const pct = Math.round(ratio * 100);
    const stars = ratio >= 0.9 ? 5 : ratio >= 0.75 ? 4 : ratio >= 0.55 ? 3 : ratio >= 0.35 ? 2 : 1;
    const meta = getUnitMeta(modeKey);
    const catLabel = categoryKey === "mixed" ? "All Topics Mixed" : CATEGORY_META[categoryKey].label;
    const poolSize = getQuestionPool(modeKey, categoryKey).length;

    const starNodes = [];
    for (let i = 0; i < 5; i++) {
      const filled = i < stars;
      starNodes.push(makeIcon("star", { className: filled ? "star-ico filled" : "star-ico", filled }));
    }
    $("starsRow").replaceChildren(...starNodes);

    $("resultHeadline").textContent =
      ratio >= 0.85 ? "Strong Result" : ratio >= 0.6 ? "Solid Progress" : "Keep Practicing";
    $("bigScore").textContent = `${score} / ${total}`;
    $("scorePercent").textContent = `${pct}% Accuracy`;
    $("resultSub").textContent = `WE Secondary School \u00B7 ${meta.shortTitle} \u00B7 ${catLabel}`;
    $("playAgainBtn").textContent =
      poolSize <= total ? `Reshuffle Round (${total} Qs)` : `Next Fresh Round (${total} New Qs)`;

    const summary = $("summaryGrid");
    summary.replaceChildren();
    Object.entries(summaryStats).forEach(([name, st]) => {
      const tile = el("div", "sum-tile");
      const icoWrap = el("div", "s-icon");
      icoWrap.appendChild(makeIcon(st.iconName));
      tile.append(icoWrap, el("div", "s-name", name), el("div", "s-val", `${st.correct} / ${st.total}`));
      summary.appendChild(tile);
    });

    onShowScreen("resultScreen");
    WE.sfx.win();
    if (ratio >= 0.6) WE.confetti.burst(80);
  }

  WE.resultsView = { render };
})();
