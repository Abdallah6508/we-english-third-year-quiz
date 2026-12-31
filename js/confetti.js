/* Reduced-motion-aware celebration canvas with explicit stop/cleanup */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const { $ } = WE.dom;
  const { randomInt } = WE.engine;

  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");
  let parts = [];
  let raf = null;

  function prefersReducedMotion() {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter((p) => p.life > 0 && p.y < canvas.height + 24);
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.rot += p.vrot;
      p.life--;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : null;
  }

  function burst(n = 60) {
    if (prefersReducedMotion()) return;
    const cols = ["#4f1d7a", "#c88a12", "#15803d", "#7b52ab", "#d6b15e"];
    for (let i = 0; i < n; i++) {
      parts.push({
        x: randomInt(Math.max(1, canvas.width)),
        y: -16 - randomInt(80),
        vx: (randomInt(100) / 100 - 0.5) * 4.5,
        vy: 2.6 + (randomInt(100) / 100) * 4.2,
        size: 6 + (randomInt(100) / 100) * 5,
        rot: randomInt(360),
        vrot: (randomInt(100) / 100 - 0.5) * 8,
        color: cols[i % cols.length],
        life: 120 + randomInt(50)
      });
    }
    if (!raf) tick();
  }

  function stop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
    parts = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  WE.confetti = { burst, stop };
})();
