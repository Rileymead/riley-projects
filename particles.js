// Slow, warm bokeh drifting through a diagonal band, like dust in a light beam.
(() => {
  const canvas = document.getElementById("particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0, h = 0, dpr = 1;
  let particles = [];

  // A soft round sprite, tinted warm, reused for every particle.
  const sprite = (() => {
    const s = 64, c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, "rgba(255, 214, 160, 1)");
    grad.addColorStop(0.35, "rgba(232, 180, 120, 0.55)");
    grad.addColorStop(1, "rgba(220, 160, 100, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return c;
  })();

  // The band runs from lower-left to mid-right.
  const bandY = (x) => h * (0.78 - 0.32 * (x / w));

  function spawn(anywhere) {
    const x = anywhere ? Math.random() * w : -20;
    const spread = h * 0.22;
    const y = bandY(x) + (Math.random() + Math.random() - 1) * spread;
    const big = Math.random() < 0.25;
    return {
      x, y,
      r: big ? 6 + Math.random() * 10 : 1 + Math.random() * 3.5,
      a: big ? 0.08 + Math.random() * 0.14 : 0.25 + Math.random() * 0.5,
      vx: 0.04 + Math.random() * 0.12,
      vy: -0.02 - Math.random() * 0.05,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8,
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(140, (w * h) / 9000));
    particles = Array.from({ length: count }, () => spawn(true));
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      if (!reduced) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > w + 20 || p.y < -20) Object.assign(p, spawn(false));
      }
      const twinkle = 0.65 + 0.35 * Math.sin(t * 0.001 * p.speed + p.phase);
      ctx.globalAlpha = p.a * twinkle;
      const d = p.r * 4;
      ctx.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    if (!reduced) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", () => { resize(); if (reduced) draw(0); });
  resize();
  requestAnimationFrame(draw);
})();
