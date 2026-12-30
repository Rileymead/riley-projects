(() => {
  const projects = window.PROJECTS || [];
  const $ = (id) => document.getElementById(id);

  const viewport = $("viewport");
  const cylinder = $("cylinder");
  const details = $("details");

  const MIN_SLOTS = 12;               // keeps spacing nice when there are only a few projects
  const slots = Math.max(projects.length, MIN_SLOTS);
  const step = 360 / slots;

  let index = 0;                      // selected project
  let position = 0;                   // current (possibly fractional) rotation, in cards
  let radius = 0;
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

  function layout() {
    const w = cards[0] ? cards[0].offsetWidth : 260;
    const gap = w * 0.08;
    radius = (w / 2 + gap) / Math.tan((step / 2) * (Math.PI / 180));
    cards.forEach((card, i) => {
      card.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
    });
    render();
  }

  function render() {
    cylinder.style.transform = `translateZ(${-radius}px) rotateY(${-position * step}deg)`;

    cards.forEach((card, i) => {
      const d = Math.abs(i - position);
      card.style.opacity = d > 4.5 ? 0 : clamp(1 - d * 0.2, 0.12, 1);
      card.style.filter = `brightness(${clamp(1 - d * 0.22, 0.35, 1)}) saturate(${clamp(1 - d * 0.25, 0.4, 1)})`;
      card.classList.toggle("is-active", i === index && Math.abs(position - index) < 0.01);
    });
  }

  // ── Selection ───────────────────────────────────────────

  function select(i, { instant = false } = {}) {
    if (!projects.length) return;
    i = clamp(i, 0, projects.length - 1);
    const changed = i !== index;
    index = i;
    position = i;
    render();
    dots.forEach((d, k) => d.classList.toggle("is-active", k === i));

    if (changed && !instant) {
      details.classList.add("is-swapping");
      clearTimeout(select.t);
      select.t = setTimeout(() => {
        fillDetails(projects[index]);
        details.classList.remove("is-swapping");
      }, 180);
    } else {
      fillDetails(projects[i]);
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
    if (e.key === "ArrowRight" || e.key === "d") select(index + 1);
    else if (e.key === "ArrowLeft" || e.key === "a") select(index - 1);
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(projects.length - 1);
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
      select(index + Math.sign(delta));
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
    const w = cards[0] ? cards[0].offsetWidth : 260;
    const max = projects.length - 1;
    let p = dragStartPos - dx / (w * 1.1);
    // a little resistance past the ends
    if (p < 0) p = p * 0.3;
    if (p > max) p = max + (p - max) * 0.3;
    position = p;
    render();
  });

  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    if (moved) select(Math.round(position));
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

  window.addEventListener("resize", layout);
  layout();
  select(0, { instant: true });
  viewport.focus({ preventScroll: true });
})();
