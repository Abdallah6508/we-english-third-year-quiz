/* Screen 1: Institutional Home Dashboard, Term 1/2/All switcher & editorial unit cards */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $, makeIcon, el } = WE.dom;
  const { UNIT_ORDER, TERM_UNITS, TERM1_UNITS, UNIT_CATALOG, TOTAL_VIDEOS } = WE.config;
  const { getUnitPracticedCount, hasAnyProgress } = WE.storage;

  function render(currentTerm, onOpenUnit) {
    const grid = $("unitGrid");
    grid.replaceChildren();
    const activeUnits = TERM_UNITS[currentTerm] || TERM1_UNITS;

    document.querySelectorAll(".term-tab").forEach((tab) => {
      const isActive = tab.dataset.term === currentTerm;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    const totalAllQs = UNIT_ORDER.reduce((s, uk) => s + UNIT_CATALOG[uk].questionCount, 0);
    const totalAllPassages = UNIT_ORDER.reduce((s, uk) => s + UNIT_CATALOG[uk].passageCount, 0);
    $("metricUnits").textContent = String(UNIT_ORDER.length).padStart(2, "0");
    $("metricQuestions").textContent = totalAllQs.toLocaleString("en-US");
    $("metricPassages").textContent = String(totalAllPassages);
    $("metricVideos").textContent = String(TOTAL_VIDEOS);

    const termQs = activeUnits.reduce((s, uk) => s + UNIT_CATALOG[uk].questionCount, 0);
    const termPassages = activeUnits.reduce((s, uk) => s + UNIT_CATALOG[uk].passageCount, 0);
    const hasTermVideos = activeUnits.some((uk) => UNIT_CATALOG[uk].hasVideos);

    if (currentTerm === "term1") {
      $("termSummaryNote").textContent = `Showing Units 01\u201306 \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages \u00B7 ${TOTAL_VIDEOS} 3D Videos`;
      $("megaKicker").textContent = "Term 1 Full Review";
      $("megaTitle").textContent = "First Term Mixed Assessment (Units 1\u20136)";
      $("megaSub").textContent = `Practice one skill across Term 1 or start a 50-question mixed round from the ${termQs.toLocaleString("en-US")}-question bank.`;
    } else if (currentTerm === "term2") {
      $("termSummaryNote").textContent = `Showing Units 07\u201312 \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages`;
      $("megaKicker").textContent = "Term 2 Full Review";
      $("megaTitle").textContent = "Second Term Mixed Assessment (Units 7\u201312)";
      $("megaSub").textContent = `Practice one skill across Term 2 or start a 50-question mixed round from the ${termQs.toLocaleString("en-US")}-question bank.`;
    } else {
      $("termSummaryNote").textContent = `Showing All ${activeUnits.length} Units \u00B7 ${termQs.toLocaleString("en-US")} Questions \u00B7 ${termPassages} Passages${hasTermVideos ? ` \u00B7 ${TOTAL_VIDEOS} 3D Videos` : ""}`;
      $("megaKicker").textContent = "Full-Year Review";
      $("megaTitle").textContent = `All ${activeUnits.length} Units Mixed Assessment`;
      $("megaSub").textContent = `Practice one skill across both terms or start a 50-question mixed round from the full ${termQs.toLocaleString("en-US")}-question bank.`;
    }

    $("resetProgressBtn").hidden = !hasAnyProgress();

    activeUnits.forEach((uk) => {
      const u = UNIT_CATALOG[uk];
      if (!u) return;
      const numStr = String(u.number).padStart(2, "0");
      const practiced = getUnitPracticedCount(u.key);

      const card = el("button", "unit-card");
      card.type = "button";
      card.dataset.unit = u.key;

      const top = el("div", "unit-card-top");
      const idxWrap = el("div", "unit-index");
      idxWrap.append(el("span", "unit-numeral", numStr), el("span", "unit-num-label", "Unit"));
      top.append(idxWrap, el("span", "count-tag", `${u.questionCount} Qs`));

      const titleEl = el("div", "unit-card-title", u.title);
      const focusEl = el("div", "unit-card-focus", u.focus);

      const footer = el("div", "unit-card-footer");
      const badges = el("div", "card-badges");
      badges.appendChild(el("span", "meta-note", "5 Sections"));

      if (u.hasVideos) {
        const vBadge = el("span", "video-badge");
        vBadge.append(makeIcon("video"), el("span", "", "3D Video"));
        badges.appendChild(vBadge);
      }
      if (practiced > 0) {
        badges.appendChild(el("span", "progress-chip", `${practiced}/${u.questionCount} done`));
      }

      const cta = el("span", "card-cta");
      cta.append(el("span", "", "Open"), makeIcon("arrowRight"));
      footer.append(badges, cta);

      card.append(top, titleEl, focusEl, footer);
      card.addEventListener("click", () => onOpenUnit(u.key));
      grid.appendChild(card);
    });

    $("megaIconSlot").replaceChildren(makeIcon("layers"));
    $("unitMixedIconSlot").replaceChildren(makeIcon("layers"));
  }

  WE.homeView = { render };
})();
