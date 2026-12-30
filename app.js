(() => {
  const projects = window.PROJECTS || [];
  const $ = (id) => document.getElementById(id);

  const viewport = $("viewport");
  const cylinder = $("cylinder");
  const details = $("details");

  const N = projects.length;
  const step = 360 / Math.max(N, 1);  // every card gets an equal slice of the ring

  // Two ring shapes to compare: "tilted" (seen from slightly above) and "level" (eye level).
  const RINGS = ["tilted", "level"];
  let ring = (() => {
    const q = new URLSearchParams(location.search).get("ring");
    if (RINGS.includes(q)) return q;
    try { return RINGS.includes(localStorage.getItem("ring")) ? localStorage.getItem("ring") : "tilted"; }
    catch { return "tilted"; }
  })();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let index = 0;                      // selected project
  let position = 0;                   // current rotation, in cards (unbounded: the ring wraps)
  let target = 0;                     // where position is easing to
  let cardW = 260;
  const cards = [];
  const dots = [];

  // ── Helpers ─────────────────────────────────────────────

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const initials = (title) =>
    title
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");

  // Graphite tones, varied slightly per card so neighbours read as separate.
  const GRAYS = ["#5a5754", "#4c4b4e", "#56524f", "#48494c", "#5d5955", "#4f4e51"];

  const artFor = (p, i) => {
    if (p.image) return `url("${p.image}")`;
    const g = p.tone || GRAYS[i % GRAYS.length];
    return [
      `radial-gradient(120% 70% at 15% 0%, rgba(240, 228, 212, 0.22) 0%, transparent 60%)`,
      `linear-gradient(165deg, ${g} 0%, #1b1b1d 100%)`,
    ].join(", ");
  };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // ── Build ───────────────────────────────────────────────

  projects.forEach((p, i) => {
    const card = el("div", "card");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", p.title);

    const art = el("div", "card__art");
    art.style.backgroundImage = artFor(p, i);
    card.appendChild(art);

    if (p.logo && !p.image) {
      const wrap = el("div", "card__logo");
      const img = el("img");
      img.src = p.logo;
      img.alt = "";
      img.draggable = false;
      wrap.appendChild(img);
      card.appendChild(wrap);
    } else if (!p.image) {
      card.appendChild(el("div", "card__monogram", initials(p.title)));
    }
    card.appendChild(el("div", "card__label", p.title));

    card.addEventListener("click", () => {
      if (moved) return;
      if (i === index) openActive();
      else select(i);
    });

    cylinder.appendChild(card);
    cards.push(card);

    const dot = el("button", "dot");
    dot.setAttribute("aria-label", `Go to ${p.title}`);
    dot.addEventListener("click", () => select(i));
    $("dots").appendChild(dot);
    dots.push(dot);
  });

  $("count").textContent = `${projects.length} project${projects.length === 1 ? "" : "s"}`;

  // ── Layout ──────────────────────────────────────────────

  const mod = (v, n) => ((v % n) + n) % n;
  const wrapDeg = (d) => mod(d + 180, 360) - 180;   // -180..180

  function layout() {
    cardW = cards[0] ? cards[0].offsetWidth : 260;
    document.body.dataset.ring = ring;
    render(performance.now());
  }

  function render(t) {
    const w = cardW;
    // Ring radius: wide enough that neighbours don't overlap.
    const R = ring === "tilted" ? w * Math.max(1.55, N * 0.24) : w * Math.max(1.1, N * 0.17);
    const lift = ring === "tilted" ? w * 0.85 : 0;     // how much higher the back of the ring sits

    cards.forEach((card, i) => {
      const a = wrapDeg((i - position) * step);        // 0 = front, ±180 = back
      const rad = (a * Math.PI) / 180;
      const x = Math.sin(rad) * R;
      const z = (Math.cos(rad) - 1) * R;               // front card sits at z = 0
      const back = (1 - Math.cos(rad)) / 2;            // 0 at the front, 1 at the back
      const bob = reduced ? 0 : Math.sin(t * 0.0011 + i * 1.7) * 5;
      const y = -back * lift + bob;

      let rot;
      if (ring === "tilted") {
        rot = a * 0.35;                                 // mostly facing you, turned a little
      } else {
        rot = Math.abs(a) <= 90 ? a : a - Math.sign(a) * 180; // tangent to the ring, never back-to-front
      }

      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rot.toFixed(2)}deg)`;

      const blur = clamp((back - 0.15) * 4, 0, 3);
      const bright = clamp(1 - back * 0.6, 0.4, 1);
      card.style.filter = `brightness(${bright.toFixed(3)}) saturate(${clamp(1 - back * 0.6, 0.4, 1).toFixed(3)}) blur(${blur.toFixed(2)}px)`;
      card.style.opacity = clamp(1.15 - back * 0.55, 0.5, 1).toFixed(3);
      card.style.zIndex = String(1000 - Math.round(back * 1000));
      card.classList.toggle("is-active", i === index && Math.abs(position - target) < 0.02);
    });
  }

  // Ease position toward target every frame; the float keeps the loop running.
  function frame(t) {
    if (!dragging) {
      const d = target - position;
      position = Math.abs(d) < 0.0005 ? target : position + d * (reduced ? 1 : 0.12);
    }
    render(t);
    requestAnimationFrame(frame);
  }

  // ── Selection ───────────────────────────────────────────

  // Go to project i by the shortest way round, or move by a relative step.
  function select(i, { instant = false, by = null } = {}) {
    if (!N) return;
    if (by != null) target = Math.round(target) + by;
    else {
      const cur = mod(Math.round(target), N);
      let delta = mod(i - cur, N);
      if (delta > N / 2) delta -= N;
      target = Math.round(target) + delta;
    }
    if (instant) position = target;
    const next = mod(target, N);
    const changed = next !== index;
    index = next;
    dots.forEach((d, k) => d.classList.toggle("is-active", k === index));

    if (changed && !instant) {
      details.classList.add("is-swapping");
      clearTimeout(select.t);
      select.t = setTimeout(() => {
        fillDetails(projects[index]);
        details.classList.remove("is-swapping");
      }, 180);
    } else {
      fillDetails(projects[index]);
    }
  }

  function fillDetails(p) {
    $("d-title").textContent = p.title;
    $("d-status").textContent = p.status || "";
    $("d-status").style.display = p.status ? "" : "none";
    $("d-year").textContent = p.year ? `· ${p.year}` : "";
    $("d-summary").textContent = p.summary || "";

    const tags = $("d-tags");
    tags.replaceChildren(...(p.tags || []).map((t) => el("li", null, t)));

    const actions = $("d-actions");
    actions.replaceChildren();
    if (p.link) actions.appendChild(button("Open", p.link, true));
    if (p.source) actions.appendChild(button("Source", p.source, !p.link));
    if (!p.link && !p.source) {
      const b = el("span", "btn btn--disabled", "Nothing to open yet");
      actions.appendChild(b);
    }
  }

  function button(label, href, primary) {
    const a = el("a", `btn${primary ? " btn--primary" : ""}`, label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  function openActive() {
    const p = projects[index];
    const href = p && (p.link || p.source);
    if (href) window.open(href, "_blank", "noopener");
  }

  // ── Input: keyboard ─────────────────────────────────────

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "d") select(0, { by: 1 });
    else if (e.key === "ArrowLeft" || e.key === "a") select(0, { by: -1 });
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(N - 1);
    else if (e.key === "v" || e.key === "V") setRing(ring === "tilted" ? "level" : "tilted");
    else if (e.key === "c" || e.key === "C") location.href = "contact.html";
    else if (e.key === "Enter" && document.activeElement?.tagName !== "A") openActive();
    else return;
    e.preventDefault();
  });

  // ── Input: wheel / trackpad ─────────────────────────────

  let wheelLock = 0;
  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 8) return;
      const now = performance.now();
      if (now < wheelLock) return;
      wheelLock = now + 320;
      select(0, { by: Math.sign(delta) });
    },
    { passive: false }
  );

  // ── Input: drag / swipe ─────────────────────────────────

  let dragStartX = 0;
  let dragStartPos = 0;
  let dragging = false;
  let moved = false;

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    dragStartX = e.clientX;
    dragStartPos = position;
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    if (!moved && Math.abs(dx) > 4) {
      moved = true;
      viewport.classList.add("is-dragging");
    }
    if (!moved) return;
    position = dragStartPos - dx / (cardW * 1.1);
  });

  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    if (moved) {
      target = Math.round(position);
      select(mod(target, N));
    }
    // let the click handler see `moved` before resetting it
    setTimeout(() => (moved = false), 0);
  });

  // ── Clock ───────────────────────────────────────────────

  const clock = $("clock");
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };
  tick();
  setInterval(tick, 10_000);

  // ── Go ──────────────────────────────────────────────────

  // ── Ring shape switch ───────────────────────────────────

  const switches = document.querySelectorAll("[data-ring]");
  function setRing(r) {
    ring = r;
    try { localStorage.setItem("ring", r); } catch {}
    switches.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ring === r)));
    layout();
  }
  switches.forEach((b) => b.addEventListener("click", () => setRing(b.dataset.ring)));

  window.addEventListener("resize", layout);
  setRing(ring);
  select(0, { instant: true });
  requestAnimationFrame(frame);
  viewport.focus({ preventScroll: true });
})();
