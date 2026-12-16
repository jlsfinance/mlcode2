/* ─────────────────────────────────────────────────────────────────────
   "Dear You" v4 — runtime
   ─────────────────────────────────────────────────────────────────────
   New beats:
   • Photo ladder — 8 photographs with handwritten captions, scroll-reveal
   • Polaroid wall — 6 tappable cards that flip on tap
   • Scratch-to-reveal — canvas gold layer over "I love you"; drag to scratch.
     Once ~45% revealed, the canvas fades and a heart burst flies up.
   ───────────────────────────────────────────────────────────────────── */
(function () {
  "use strict";

  const cfg = (() => {
    try { return JSON.parse(document.getElementById("apology-config").textContent) || {}; }
    catch (_) { return {}; }
  })();
  const from    = cfg.from || "Me";
  const to      = cfg.to   || "You";
  const stats   = cfg.stats   || {};
  const letter  = cfg.letter  || {};
  const contact = cfg.contact || {};
  const scratch   = cfg.scratch || {};


  // ── Entry gate: pull the curtains apart ──────────────────────────
  // Hold pointerdown anywhere → drag horizontally. Curtains separate
  // proportionally. Threshold: 30% of viewport width → auto-complete.
  // Either curtain can also be flicked open with a single quick swipe.
  if(cfg.sections?.opening !== false) document.body.classList.add("gate-active");
  window.EverafterLegacyOptions?.applyDOM(cfg,"dear-you");
  // Keep the real curtain page; skip hidden photos, videos, scratch canvas and auto-open timers.
  if (new URLSearchParams(window.EA_RENDER_QUERY || window.location.search).has("cardPreview")) return;
  const memories = (Array.isArray(cfg.memories) ? cfg.memories : [])
    .map((memory, sourceIndex) => memory && ({ ...memory, sourceIndex }))
    .filter(memory => memory && window.EA_LEGACY.safeURL(memory.src)).slice(0, 20);
  const polaroids = (Array.isArray(cfg.polaroids) ? cfg.polaroids : []).filter(p=>p && (p.src || p.title || p.front || p.back)).slice(0,20);
  const gate = document.getElementById("entryGate");
  const curtainL = document.getElementById("gateCurtainL");
  const curtainR = document.getElementById("gateCurtainR");
  if (gate && curtainL && curtainR && cfg.sections?.opening !== false) {
    let dragging = false;
    let startX = 0, startT = 0, lastX = 0;
    let progress = 0;          // 0..1, where 1 = open enough
    const VW = () => window.innerWidth;

    const setPullProgress = (p) => {
      progress = Math.max(0, Math.min(1, p));
      // Curtain travel: from 0 to 70% of half-screen out (so a hint of velvet
      // stays visible even at 100% drag — full open happens on release).
      const travel = progress * 70;
      curtainL.style.transform = "translateX(-" + travel.toFixed(2) + "%)";
      curtainR.style.transform = "translateX( " + travel.toFixed(2) + "%)";
    };

    const onDown = (e) => {
      if (gate.classList.contains("gate-opened")) return;
      dragging = true;
      gate.classList.add("is-dragging");
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      startX = lastX = x;
      startT = performance.now();
    };
    const onMove = (e) => {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      const cx = VW() / 2;
      // Direction-aware: drag outward from centre on either side adds progress.
      // (Drag to the right on the left half, or drag to the left on the right half.)
      // Simpler heuristic: total distance from start times direction factor.
      const dist = Math.abs(x - startX);
      // Also: any horizontal motion outward from centre counts.
      const outwardComponent = (startX < cx ? (startX - x) : (x - startX));
      const eff = Math.max(dist * 0.45, outwardComponent);
      const p = Math.max(0, eff / (VW() * 0.4));
      setPullProgress(p);
      lastX = x;
      e.preventDefault && e.preventDefault();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      gate.classList.remove("is-dragging");
      const elapsed = performance.now() - startT;
      const velocity = Math.abs(lastX - startX) / Math.max(1, elapsed);
      // Open if progress > 0.55 OR a quick flick (velocity > 1 px/ms over 100px).
      const shouldOpen = progress > 0.55 || (velocity > 0.9 && Math.abs(lastX - startX) > 100);
      if (shouldOpen) {
        openGate();
      } else {
        // Snap back
        curtainL.style.transform = "";
        curtainR.style.transform = "";
        progress = 0;
      }
    };
    const openGate = () => {
      // Clear inline transforms so the .gate-opened class controls them.
      curtainL.style.transform = "";
      curtainR.style.transform = "";
      gate.classList.add("gate-opened");
      document.body.classList.remove("gate-active");
      // After the curtains finish exiting, kick the cover scene into view-state
      // immediately so its animations fire as the visitor arrives.
      setTimeout(() => {
        const cover = document.querySelector('.scene-cover');
        if (cover) cover.classList.add('in-view');
      }, 1300);
    };

    gate.addEventListener("mousedown",  onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup",   onUp);
    gate.addEventListener("touchstart", onDown, { passive: false });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend",  onUp);

    // Fallback: if a visitor double-clicks (or hits Enter), open instantly.
    gate.addEventListener("dblclick", openGate);
    gate.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGate(); }
    });

    // Auto-open after 25s if the visitor stares at it (so the rest of the
    // page is still reachable even without the gesture).
    setTimeout(() => {
      if (!gate.classList.contains("gate-opened")) openGate();
    }, 25000);
  }

  // ── Scene 1 — cover ───────────────────────────────────────────────
  setText("coverToName", to);
  if (window.EA_LEGACY.state?.isBuilder || window.EA_LEGACY.state?.isPublic) {
    setText("unfoldFirstLine", letter.opening);
  }

  // ── Scene 3 — photo ladder ────────────────────────────────────────
  const ladder = document.getElementById("photoLadder");
  if (ladder) {
    ladder.innerHTML = memories.map((m, i) => `
      <li data-ea-memory-source="${m.sourceIndex}">
        <div class="pl-frame"><img src="${escapeHtml(window.EA_LEGACY.safeURL(m.src))}" alt="" loading="lazy"></div>
        <div class="pl-text">
          <span class="pl-index">No. ${String(i + 1).padStart(2, "0")}</span>
          <p class="pl-caption">${escapeHtml(m.caption || "")}</p>
          <p class="pl-note">${escapeHtml(m.note || "")}</p>
        </div>
      </li>
    `).join("");
  }

  // Reveal photo-ladder items as each scrolls into view.
  const ladderItems = [...document.querySelectorAll(".photo-ladder li")];
  if (typeof IntersectionObserver !== "undefined" && ladderItems.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    ladderItems.forEach((el) => io.observe(el));
  }

  // ── Scene 4 — stats ───────────────────────────────────────────────
  setText("statDaysApart",    String(stats.daysApart    != null ? stats.daysApart    : 3));
  setText("statDaysTogether", String(stats.daysTogether != null ? stats.daysTogether : 247));
  setText("statLastSeen", stats.lastSeen ? `(${stats.lastSeen}.)` : "");

  // ── Scene 5 — polaroid wall ───────────────────────────────────────
  const polGrid = document.getElementById("polaroidGrid");
  if (polGrid) {
    polGrid.innerHTML = polaroids.map((p, i) => {
      // Pick a thematic photo from the memories list for the polaroid's photo area
      const photo = typeof p.src === "string" ? p.src : (memories[i % Math.max(1, memories.length)] || {}).src || "";
      return `
        <div class="polaroid" tabindex="0" role="button" aria-label="Flip polaroid: ${escapeHtml(p.title || '')}">
          <div class="polaroid-face polaroid-face--front">
            ${photo ? `<div class="polaroid-photo" style="background-image:url('${escapeHtml(window.EA_LEGACY.safeURL(photo))}')"></div>` : ""}
            <div class="polaroid-caption">
              <span class="polaroid-title">${escapeHtml(p.title || "")}</span>
              <span class="polaroid-front-sub">${escapeHtml(p.front || "")}</span>
            </div>
          </div>
          <div class="polaroid-face polaroid-face--back">
            <span class="polaroid-back-corner">No. ${String(i + 1).padStart(2, "0")}</span>
            <p class="polaroid-back-text">${escapeHtml(p.back || "")}</p>
          </div>
        </div>
      `;
    }).join("");

    polGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".polaroid");
      if (!card) return;
      card.classList.toggle("is-flipped");
    });
    polGrid.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("polaroid")) {
        e.preventDefault();
        e.target.classList.toggle("is-flipped");
      }
    });
  }


  // ── Scene 6 — tear ────────────────────────────────────────────────
  if (letter.tearLine) setText("tearLine", letter.tearLine);

  // ── Scene 7 — reconcile ───────────────────────────────────────────
  if (Array.isArray(letter.reconcile)) {
    setText("reconcile1", letter.reconcile[0] || "");
    setText("reconcile2", letter.reconcile[1] || "");
    setText("reconcile3", letter.reconcile[2] || "");
  }

  // ── Scene 8 — scratch to reveal ───────────────────────────────────
  setText("scratchKicker",    scratch.kicker || "Use your finger.");
  setText("scratchHeadline",  scratch.headline || "Scratch the gold.");
  setText("scratchHidden",    scratch.hidden || "I love you.");
  setText("scratchSubhidden", scratch.subhidden || "");
  // Scratch canvas: init when the scene first scrolls into view (defer heavy paint).
  const scratchScene = document.querySelector(".scene-scratch");
  let scratchReady = false;
  function ensureScratchReady() { if (!scratchReady) { scratchReady = true; initScratchCanvas(); } }

  // ── Scene 9 — doors ───────────────────────────────────────────────
  setText("doorsClosing", letter.closing);
  setText("doorsSignoff", letter.signoff);
  setText("doorsSignature", from + ".");
  setText("doorsPs", letter.ps || "");
  setText("doorLocation", contact.location || "");

  setHref("doorTime", "#doors");
  setCallLink("doorCall", contact.phone);
  setHref("doorCome", "#doors");

  const replayBtn = document.getElementById("replayButton");
  if (replayBtn) replayBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));



  // ── Stats counter — ticks 0 → target when the scene scrolls in ────
  if(!memories.length) document.querySelector('[data-scene="album"]').style.display='none';
  if(!polaroids.length) document.querySelector('[data-scene="polaroids"]').style.display='none';
  const statsScene = cfg.sections?.stats === false ? null : document.querySelector(".scene-stats");
  if (statsScene) {
    const apartTarget    = parseInt(stats.daysApart    != null ? stats.daysApart    : 3, 10);
    const togetherTarget = parseInt(stats.daysTogether != null ? stats.daysTogether : 247, 10);
    const apartEl    = document.getElementById("statDaysApart");
    const togetherEl = document.getElementById("statDaysTogether");
    if (apartEl)    apartEl.textContent = "0";
    if (togetherEl) togetherEl.textContent = "0";
    let statsTicked = false;
    const tickUp = (el, target, duration) => {
      if (!el) return;
      const start = performance.now();
      const frame = (t) => {
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(eased * target));
        if (p < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    const fireStats = () => {
      if (statsTicked) return;
      statsTicked = true;
      tickUp(apartEl,    apartTarget,    700);
      tickUp(togetherEl, togetherTarget, 1900);
    };
    if (typeof IntersectionObserver !== "undefined") {
      const sio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) { fireStats(); sio.disconnect(); } });
      }, { threshold: 0.35 });
      sio.observe(statsScene);
    }
    const statPoll = setInterval(() => {
      if (statsTicked) { clearInterval(statPoll); return; }
      const r = statsScene.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        fireStats();
        clearInterval(statPoll);
      }
    }, 250);
  }


  // ── Photo ladder gentle parallax ──────────────────────────────────
  const ladderFrames = [...document.querySelectorAll(".photo-ladder .pl-frame")];
  if (ladderFrames.length) {
    let pq = 0;
    const apply = () => {
      const cy = window.innerHeight / 2;
      ladderFrames.forEach((f, i) => {
        const r = f.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const offset = (center - cy) * -0.06;
        const tilt   = (center - cy) / (window.innerHeight * 2);
        const baseRot = i % 2 === 0 ? -1.2 : 1.4;
        f.style.transform = "translateY(" + offset.toFixed(1) + "px) rotate(" + (baseRot + tilt).toFixed(2) + "deg)";
      });
      pq = 0;
    };
    const queue = () => { if (!pq) pq = requestAnimationFrame(apply); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    queue();
  }

  // ── Scroll progress ribbon ────────────────────────────────────────
  const progressFill = document.getElementById("progressFill");
  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    if (progressFill) progressFill.style.width = (p * 100).toFixed(2) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // ── Scene visibility ──────────────────────────────────────────────
  const scenes = [...document.querySelectorAll(".scene")].filter(scene=>!scene.hidden);
  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          triggerScene(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -10% 0px" });
    scenes.forEach((s) => io.observe(s));
  }
  setInterval(() => {
    scenes.forEach((s) => {
      const r = s.getBoundingClientRect();
      const visible = r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.3;
      if (visible && !s.classList.contains("in-view")) {
        s.classList.add("in-view");
        triggerScene(s);
      }
    });
  }, 300);

  // ── Videos ────────────────────────────────────────────────────────
  const letterVideo = cfg.sections?.unfold === false ? null : document.getElementById("letterVideo");
  const tearVideo = cfg.sections?.tear === false ? null : document.getElementById("tearVideo");
  const tearScene   = document.querySelector(".scene-tear");

  if (letterVideo) { letterVideo.playbackRate = 0.85; letterVideo.loop = true; }
  if (tearVideo) {
    tearVideo.playbackRate = 1; tearVideo.loop = false;
    tearVideo.addEventListener("ended", () => {
      try { tearVideo.pause(); tearVideo.currentTime = Math.max(0, tearVideo.duration - 0.05); } catch (_) {}
    });
    tearVideo.addEventListener("timeupdate", () => {
      if (tearScene && tearVideo.currentTime > 1.4) tearScene.classList.add("tear-fired");
    });
  }

  function triggerScene(el) {
    const scene = el.dataset.scene;
    if (scene === "scratch") ensureScratchReady();
    if (scene === "unfold" && letterVideo && letterVideo.paused) {
      letterVideo.play().catch(() => {});
    }
    if (scene === "tear" && tearVideo && tearVideo.paused) {
      setTimeout(() => { tearVideo.play().catch(() => {}); }, 700);
    }
  }

  // Unlock autoplay on first interaction
  const unlock = () => {
    [letterVideo, tearVideo].forEach((v) => {
      if (!v) return;
      const p = v.play(); if (p && p.catch) p.catch(() => {}); v.pause();
    });
  };
  ["scroll", "touchstart", "click"].forEach((ev) =>
    window.addEventListener(ev, function once() {
      unlock();
      window.removeEventListener(ev, once);
    }, { once: true, passive: ev !== "click" })
  );

  // ── Scratch canvas ────────────────────────────────────────────────
  function initScratchCanvas() {
    const canvas = document.getElementById("scratchCanvas");
    const card   = canvas && canvas.closest(".scratch-card");
    const scene  = canvas && canvas.closest(".scene-scratch");
    if (!canvas || !card || !scene || cfg.sections?.scratch === false) return;
    const ctx = canvas.getContext("2d");
    let painted = false;
    let revealed = false;

    function paintFoil() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width  = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.scale(dpr, dpr);

      // Warm gold foil with diagonal sheen + paper-grain speckle
      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0,   "#5a3e1a");
      grad.addColorStop(0.3, "#c69a4c");
      grad.addColorStop(0.5, "#f5d28a");
      grad.addColorStop(0.7, "#c69a4c");
      grad.addColorStop(1,   "#5a3e1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Diagonal sheen
      const sheen = ctx.createLinearGradient(-rect.width * 0.3, 0, rect.width * 1.3, rect.height);
      sheen.addColorStop(0,    "rgba(255,255,255,0)");
      sheen.addColorStop(0.45, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5,  "rgba(255,255,255,0.35)");
      sheen.addColorStop(0.55, "rgba(255,255,255,0)");
      sheen.addColorStop(1,    "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Speckle texture
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 90},${Math.random() < 0.5 ? 230 : 60},${Math.random() < 0.5 ? 170 : 30},${Math.random() * 0.18})`;
        ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 2, 2);
      }

      // Tiny scratch-line prompts (faint) to suggest the gesture
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const x = (rect.width * 0.2) + Math.random() * rect.width * 0.6;
        const y = (rect.height * 0.2) + Math.random() * rect.height * 0.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.random() * 30 - 15, y + Math.random() * 30 - 15);
        ctx.stroke();
      }

      painted = true;
    }
    paintFoil();
    window.addEventListener("resize", () => { if (painted) paintFoil(); });

    let drawing = false;
    let lastX = 0, lastY = 0;

    function pointAt(ev) {
      const rect = canvas.getBoundingClientRect();
      const t = ev.touches ? ev.touches[0] : ev;
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    }
    function scratchMove(ev) {
      if (!drawing || revealed) return;
      ev.preventDefault();
      const p = pointAt(ev);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x; lastY = p.y;
      maybeReveal();
    }
    function scratchStart(ev) {
      ev.preventDefault();
      drawing = true;
      const p = pointAt(ev);
      lastX = p.x; lastY = p.y;
      // Single dot for a tap (no movement)
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
      ctx.fill();
      maybeReveal();
    }
    function scratchEnd() { drawing = false; }

    function maybeReveal() {
      // Sample pixels to estimate how much has been scratched.
      // Done in a throttled way (every ~120ms).
      maybeReveal._last = maybeReveal._last || 0;
      const now = performance.now();
      if (now - maybeReveal._last < 120) return;
      maybeReveal._last = now;
      try {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let clear = 0;
        const step = 24; // sample every Nth pixel for speed
        for (let i = 3; i < img.data.length; i += 4 * step) {
          if (img.data[i] < 30) clear++;
        }
        const total = img.data.length / (4 * step);
        const pct = clear / total;
        if (pct > 0.42 && !revealed) {
          revealed = true;
          card.classList.add("is-revealed");
          scene.classList.add("hearts-fly");
          setTimeout(() => scene.classList.remove("hearts-fly"), 2500);
        }
      } catch (_) {}
    }

    canvas.addEventListener("mousedown",  scratchStart);
    canvas.addEventListener("mousemove",  scratchMove);
    window.addEventListener("mouseup",    scratchEnd);
    canvas.addEventListener("touchstart", scratchStart, { passive: false });
    canvas.addEventListener("touchmove",  scratchMove,  { passive: false });
    canvas.addEventListener("touchend",   scratchEnd);
  }

  // ── Helpers ───────────────────────────────────────────────────────
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value != null) el.textContent = value;
  }
  function setHref(id, href) {
    const el = document.getElementById(id);
    if (el && href) el.setAttribute("href", href);
  }
  function setCallLink(id, phone) {
    const el = document.getElementById(id);
    if (!el) return;
    const raw = String(phone || "").trim();
    const number = /^\+?[\d ().-]+$/.test(raw) ? raw.replace(/[ ().-]/g, "") : "";
    const href = /^\+?\d{8,15}$/.test(number) ? window.EA_LEGACY.safeURL("tel:" + number) : "";
    if (href) {
      el.setAttribute("href", href);
      el.removeAttribute("aria-disabled");
      el.removeAttribute("title");
    } else {
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      el.setAttribute("title", "A phone number has not been added.");
    }
  }
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  if (window.EA_LEGACY?.state?.project) window.EA_PUBLIC_RENDER_READY?.();
})();
