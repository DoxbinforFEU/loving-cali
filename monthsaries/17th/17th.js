/* 17TH MONTHSARY — Mikhail × Cali. Vanilla JS + GSAP/ScrollTrigger. */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const G = !!(window.gsap && window.ScrollTrigger);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const NS = "http://www.w3.org/2000/svg";
  if (G) { gsap.registerPlugin(ScrollTrigger); if (window.ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin); }

  /* ---------- managers ---------- */
  // PerformanceManager: nonessential tweens are tracked in a Set and dropped if the device struggles.
  const Perf = {
    lite: false, fps: 0, fx: new Set(),
    track(t) { this.fx.add(t); if (this.lite) t.kill(); return t; },
    set(v) {
      this.lite = v;
      document.documentElement.classList.toggle("lite", v);
      if (v) { this.fx.forEach((t) => t.kill()); this.fx.clear(); }
    },
    init() {
      const n = navigator;
      if ((n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2)) this.set(true);
      if (!G) return;
      // Measure the real frame rate once after load; degrade only if clearly struggling.
      let frames = 0, t0 = 0;
      const tick = (t) => {
        if (document.hidden) { t0 = 0; frames = 0; return; }
        if (!t0) { t0 = t; return; }
        if (++frames === 150) { gsap.ticker.remove(tick); this.fps = frames / (t - t0); if (this.fps < 40) this.set(true); }
      };
      gsap.ticker.add(tick);
      document.addEventListener("visibilitychange", () => {
        gsap.globalTimeline.paused(document.hidden);
        document.documentElement.classList.toggle("is-hidden", document.hidden);
      });
    },
  };
  // AnimationManager: named modules in a Map, started once each (a Set blocks duplicate init).
  const Modules = {
    reg: new Map(), active: new Set(),
    add(name, init) { this.reg.set(name, init); return this; },
    start(name) { const f = this.reg.get(name); if (!f || this.active.has(name)) return; this.active.add(name); f(); },
    startAll() { this.reg.forEach((_, k) => this.start(k)); },
  };

  // The loader must never trap the page.
  const failsafe = setTimeout(() => { const l = $("[data-loader]"); if (l) l.hidden = true; }, 5000);

  /* ---------- helpers ---------- */
  function splitChars(el) {
    const t = el.textContent;
    el.setAttribute("aria-label", t);
    el.textContent = "";
    t.split(" ").forEach((word, i, a) => {
      const w = document.createElement("span");
      w.className = "w";
      w.setAttribute("aria-hidden", "true");
      [...word].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "c";
        c.textContent = ch;
        w.append(c);
      });
      el.append(w);
      if (i < a.length - 1) el.append(" ");
    });
    return $$(".c", el);
  }
  function splitWords(el) {
    const t = el.textContent.trim();
    el.setAttribute("aria-label", t);
    el.textContent = "";
    return t.split(/\s+/).map((word) => {
      const s = document.createElement("span");
      s.className = "wd";
      s.setAttribute("aria-hidden", "true");
      s.textContent = word;
      el.append(s);
      return s;
    });
  }

  /* ---------- content builders ---------- */
  const el = (n, a, p) => {
    const e = document.createElementNS(NS, n);
    for (const k in a) e.setAttribute(k, a[k]);
    if (p) p.append(e);
    return e;
  };
  // [x, y, radius, petals, colour]
  const FLOWERS = [
    [200, 138, 66, 9, "#E8AFB7"], [118, 208, 52, 8, "#EDE3D5"], [284, 202, 54, 8, "#C29299"],
    [152, 298, 44, 7, "#E8AFB7"], [252, 304, 46, 7, "#EDE3D5"], [200, 232, 40, 6, "#d9808f"],
  ];
  function buildBouquet() {
    const svg = $("[data-bq]");
    const stems = el("g", {}, svg);
    el("path", { d: "M170 452 Q200 466 230 452", fill: "none", stroke: "#E8AFB7", "stroke-width": 7, "stroke-linecap": "round", class: "tie" }, svg);
    FLOWERS.forEach(([x, y, r]) => {
      el("path", { d: `M200 500 Q${200 + (x - 200) * 0.25} ${(500 + y) / 2} ${x} ${y + r * 0.2}`, class: "stem", fill: "none", stroke: "#6f7b5c", "stroke-width": 3, "stroke-linecap": "round" }, stems);
    });
    FLOWERS.forEach(([x, y, r, n, c]) => {
      const pos = el("g", { transform: `translate(${x} ${y})` }, svg);
      const fl = el("g", { class: "fl" }, pos);
      for (let i = 0; i < n; i++) {
        const g = el("g", { transform: `rotate(${(i * 360) / n})` }, fl);
        el("ellipse", { class: "pt", cx: 0, cy: -r * 0.5, rx: r * 0.3, ry: r * 0.5, fill: c, "fill-opacity": 0.9, stroke: "#0F0A0E", "stroke-width": 0.8 }, g);
      }
      el("circle", { class: "ct", r: r * 0.16, fill: "#D9B48A" }, fl);
    });
  }

  /* ---------- intro ---------- */
  function intro(done) {
    const loader = $("[data-loader]");
    if (!G || reduced) { loader.hidden = true; clearTimeout(failsafe); return done(); }
    const n = $("[data-count]"), o = { v: 0 };
    gsap.timeline({ onComplete: () => clearTimeout(failsafe) })
      .to(o, { v: 17, duration: 1.8, ease: "power2.inOut", onUpdate: () => (n.textContent = pad(Math.round(o.v))) })
      .to(loader, { yPercent: -100, duration: 1, ease: "expo.inOut" }, "+=.2")
      .add(() => { loader.hidden = true; done(); }, "-=.45");
  }
  function heroIn() {
    if (!G || reduced) return;
    const chars = splitChars($("[data-hero]"));
    gsap.set(chars, { yPercent: 115, rotate: 6 });
    gsap.set($$("[data-fade]"), { autoAlpha: 0, y: 14, filter: "blur(8px)" });
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(chars, { yPercent: 0, rotate: 0, duration: 1.6, stagger: 0.05 })
      .to($$("[data-fade]"), { autoAlpha: 1, y: 0, filter: "blur(0px)", clearProps: "filter", duration: 1.1, stagger: 0.25 }, "-=1.1");
    const amb = Perf.track(gsap.to("[data-glow]", { x: -50, y: 40, duration: 12, ease: "sine.inOut", yoyo: true, repeat: -1 }));
    ScrollTrigger.create({ trigger: "#top", start: "top bottom", end: "bottom top", onToggle: (s) => amb.paused(!s.isActive) });
  }

  /* ---------- scroll storytelling ---------- */
  function initScroll() {
    if (!G) return;
    const mm = gsap.matchMedia();
    mm.add({ ok: "(prefers-reduced-motion: no-preference)", desk: "(min-width: 768px)", wide: "(min-width: 900px)" }, (ctx) => {
      const { ok, desk, wide } = ctx.conditions;
      if (!ok) return;
      const cleanups = [];

      gsap.to("[data-bar]", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

      // Hero: independent depth layers (title, ghost numeral, glow, copy).
      const hs = { trigger: "#top", start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero]", { yPercent: -14, scale: 1.12, transformOrigin: "0% 100%", ease: "none", scrollTrigger: hs });
      gsap.to(".ghost", { yPercent: 24, xPercent: -6, ease: "none", scrollTrigger: hs });
      gsap.to("[data-glow]", { yPercent: -40, ease: "none", scrollTrigger: hs });
      gsap.to(".hero__s,.hero__date", { yPercent: -70, ease: "none", scrollTrigger: hs });

      // Scene tone: the page's base colour shifts as chapters change.
      const TONES = { top: "#0F0A0E", dedication: "#140b11", time: "#1d0f19", memories: "#0F0A0E", notes: "#170d14", letter: "#26161f", gift: "#110a0f" };
      Object.entries(TONES).forEach(([id, col]) => ScrollTrigger.create({
        trigger: "#" + id, start: "top 55%", end: "bottom 55%",
        onToggle: (s) => s.isActive && gsap.to(document.documentElement, { "--base": col, duration: 1.4, ease: "sine.inOut", overwrite: "auto" }),
      }));

      // Section titles: three different mask treatments.
      $$(".sec-t").forEach((t) => {
        const st = { trigger: t, start: "top 86%", once: true };
        if (t.closest("#memories")) gsap.from(splitChars(t), { yPercent: 115, rotate: 5, duration: 1.4, stagger: 0.04, ease: "expo.out", scrollTrigger: st });
        else if (t.closest("#notes")) gsap.from(t, { clipPath: "inset(0 100% 0 0)", x: -40, duration: 1.5, ease: "expo.inOut", scrollTrigger: st });
        else gsap.from(splitWords(t), { opacity: 0, scale: 1.35, duration: 1.5, stagger: 0.2, ease: "power3.out", scrollTrigger: st });
      });

      // Dedication: words come into focus as you read.
      gsap.fromTo(splitWords($("[data-ded]")), { opacity: 0.12 }, {
        opacity: 1, stagger: 0.12, ease: "none",
        scrollTrigger: { trigger: "#dedication", start: "top 65%", end: "bottom 75%", scrub: true },
      });

      // Time: pinned horizontal run through the seventeen months.
      const tr = $("[data-track]"), cnt = $("[data-month]");
      if (wide) {
      const dist = () => tr.scrollWidth - innerWidth;
      const hz = gsap.to(tr, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: "#time", pin: true, scrub: 0.6, start: "top top", end: () => "+=" + dist(), invalidateOnRefresh: true,
          onUpdate: (s) => (cnt.textContent = pad(Math.min(17, 1 + Math.floor(s.progress * 17)))),
        },
      });

      $$(".m").forEach((m) => gsap.fromTo($("i", m), { scale: 0.78, opacity: 0.35 }, {
        scale: 1, opacity: 1, ease: "none", transformOrigin: "0% 100%",
        scrollTrigger: { trigger: m, containerAnimation: hz, start: "left 88%", end: "left 42%", scrub: true },
      }));

      // Photo parallax: each picture pans inside its frame while the frames ride at alternating heights.
      $$(".m").forEach((m, i) => {
        const st = { trigger: m, containerAnimation: hz, start: "left right", end: "right left", scrub: true };
        gsap.fromTo($("img", m), { xPercent: -10 }, { xPercent: 10, ease: "none", scrollTrigger: st });
        gsap.fromTo($(".m__ph", m), { y: i % 2 ? -24 : 24 }, { y: i % 2 ? 24 : -24, ease: "none", scrollTrigger: { ...st } });
      });

      } else if ("IntersectionObserver" in window) {
        // Phones: the pictures drift vertically as the page scrolls past.
        gsap.fromTo($$(".m img"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: "#time", start: "top bottom", end: "bottom top", scrub: true } });
        // Phones and small tablets: no pin. The row scrolls natively and the counter follows what is in view.
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) cnt.textContent = $("i", e.target).textContent; }), { root: tr, threshold: 0.6 });
        $$(".m").forEach((m) => io.observe(m));
        cleanups.push(() => io.disconnect());
      }

      // Memories: each photograph has its own reveal; layers drift at different speeds.
      const REV = ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 100%)", "circle(0% at 50% 50%)", "inset(0% 100% 0% 0%)", "inset(50% 50% 50% 50%)", "inset(0% 0% 100% 0%)", null, "inset(100% 0% 0% 0%)", "inset(0% 0% 0% 100%)", "inset(0% 100% 0% 0%)", "circle(0% at 50% 50%)", "inset(50% 50% 50% 50%)", "inset(0% 0% 100% 0%)", "inset(0% 0% 0% 100%)", "inset(100% 0% 0% 0%)", "inset(0% 100% 0% 0%)", null];
      const SPEED = [0, -16, 6, -10, 4, -20, 0, 8, -14, 6, -8, 12, -18, 4, -12, 8, 0];
      $$(".mem figure").forEach((f, i) => {
        const img = $("img", f), from = REV[i], big = !from;
        // One timeline (one ScrollTrigger) per photo for its reveal...
        const tl = gsap.timeline(big ? { scrollTrigger: { trigger: f, start: "top 92%", end: "center 45%", scrub: true } } : { paused: true });
        if (!big) ScrollTrigger.create({ trigger: f, start: "top 86%", once: true, onEnter: () => tl.play() });
        if (big) {
          tl.fromTo(f, { clipPath: "inset(18% 14% 18% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 }, 0);
          if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, ease: "none", duration: 1 }, 0);
        } else {
          const to = from.startsWith("circle") ? "circle(80% at 50% 50%)" : "inset(0% 0% 0% 0%)";
          tl.fromTo(f, { clipPath: from }, { clipPath: to, duration: 1.6, ease: "expo.out" }, 0);
          if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0);
        }
        // ...and one more for depth drift (desktop only, dropped in lite mode).
        if (desk && (SPEED[i] || img)) {
          const par = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: 0.5 } });
          if (SPEED[i]) par.fromTo(f, { yPercent: SPEED[i] * -0.5 }, { yPercent: SPEED[i] * 0.5 }, 0);
          if (img) par.fromTo(img, { yPercent: -6 }, { yPercent: 6 }, 0);
          Perf.track(par);
        }
      });
      // Oversized word sits behind the photographs; they pass in front of it.
      gsap.fromTo("[data-ghost]", { yPercent: 20, xPercent: -4 }, { yPercent: -35, xPercent: 6, ease: "none", scrollTrigger: { trigger: "#memories", start: "top bottom", end: "bottom top", scrub: true } });

      // Letter: rises into place in perspective, then reads line by line.
      gsap.fromTo("[data-paper]", { rotateX: 16, y: 90, scale: 0.92, transformOrigin: "50% 100%" }, { rotateX: 0, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: "#letter", start: "top 90%", end: "top 35%", scrub: true } });
      gsap.from($$("[data-paper] p"), {
        opacity: 0, y: 24, stagger: 0.4, ease: "none",
        scrollTrigger: { trigger: "[data-paper]", start: "top 75%", end: "bottom 80%", scrub: 0.6 },
      });

      // Bouquet: stems draw, petals unfold, then a slow sway while visible.
      const svg = $("[data-bq]");
      const stems = $$(".stem", svg);
      stems.forEach((s) => { const L = s.getTotalLength(); s.style.strokeDasharray = L; s.style.strokeDashoffset = L; });
      const flowers = $$(".fl", svg);
      gsap.set($(".tie", svg), { opacity: 0 });
      gsap.set($$(".pt", svg), { scale: 0, transformOrigin: "50% 100%" });
      gsap.set($$(".ct", svg), { scale: 0, transformOrigin: "50% 50%" });
      const sway = gsap.to("[data-sway]", { rotation: 1.6, transformOrigin: "50% 100%", duration: 4.5, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
      const tl = gsap.timeline({ paused: true })
        .to(stems, { strokeDashoffset: 0, duration: 2, stagger: 0.18, ease: "power2.inOut" });
      flowers.forEach((f, i) => {
        tl.to($$(".pt", f), { scale: 1, duration: 1.3, stagger: 0.07, ease: "back.out(1.5)" }, 1 + i * 0.4)
          .to($(".ct", f), { scale: 1, duration: 0.8, ease: "back.out(2)" }, 1.8 + i * 0.4);
      });
      tl.to($(".tie", svg), { opacity: 1, duration: 1 }, 3.2);
      ScrollTrigger.create({ trigger: "#gift", start: "top 55%", once: true, onEnter: () => tl.play() });
      ScrollTrigger.create({ trigger: "#gift", start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? sway.play() : sway.pause()) });

      // Poems: three distinct text treatments.
      $$(".poem .l").forEach((l) => (l.innerHTML = `<span class="li">${l.innerHTML}</span>`));
      $$(".poem").forEach((p, i) => {
        const ls = $$(".l", p), li = $$(".li", p), t = { trigger: p, start: "top 74%", once: true };
        gsap.from($("h3", p), { clipPath: "inset(0 100% 0 0)", x: -24, duration: 1.2, ease: "expo.out", scrollTrigger: t });
        if (i === 0) gsap.from(li, { yPercent: 115, duration: 1.3, stagger: 0.28, ease: "expo.out", scrollTrigger: t });
        if (i === 1) gsap.from(ls, { clipPath: "inset(0 100% 0 0)", x: -30, duration: 1.4, stagger: 0.3, ease: "power4.out", scrollTrigger: t });
        if (i === 2) gsap.from(li, { yPercent: 115, opacity: 0, ease: "none", stagger: 0.5, scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 60%", scrub: 0.6 } });
      });
      return () => cleanups.forEach((f) => f());
    });
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------- sealed notes ---------- */
  function initNotes() {
    $(".notes ul").addEventListener("click", (e) => {
      const b = e.target.closest(".note");
      if (!b) return;
      b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"));
      if (G) { clearTimeout(initNotes.t); initNotes.t = setTimeout(() => ScrollTrigger.refresh(), 750); }
    });
  }

  /* ---------- music: plays only on the visitor's click ---------- */
  function initPlayer() {
    const a = $("[data-audio]"), root = $("[data-player]");
    const btn = $("[data-play]"), seek = $("[data-seek]"), vol = $("[data-vol]");
    const sync = () => { btn.textContent = a.paused ? "Play" : "Pause"; root.classList.toggle("is-playing", !a.paused); btn.setAttribute("aria-label", a.paused ? "Play music" : "Pause music"); };
    a.volume = vol.value / 100;
    btn.addEventListener("click", () => { a.paused ? a.play().catch(() => {}) : a.pause(); });
    a.addEventListener("play", sync);
    a.addEventListener("pause", sync);
    a.addEventListener("timeupdate", () => { if (a.duration) seek.value = (a.currentTime / a.duration) * 1000; });
    seek.addEventListener("input", () => { if (a.duration) a.currentTime = (seek.value / 1000) * a.duration; });
    vol.addEventListener("input", () => (a.volume = vol.value / 100));
    a.addEventListener("error", () => (root.hidden = true));
    const min = $("[data-min]");
    min.addEventListener("click", () => {
      const m = root.classList.toggle("pl--min");
      min.setAttribute("aria-expanded", String(!m));
      min.setAttribute("aria-label", m ? "Expand player" : "Minimize player");
    });
    sync();
  }

  /* ---------- navigation: smooth anchors, active section, menu, back-to-top ---------- */
  function initNav() {
    const menu = $("[data-menu]"), panel = $("[data-menu-panel]");
    const setMenu = (o) => { panel.classList.toggle("open", o); menu.setAttribute("aria-expanded", String(o)); menu.textContent = o ? "Close" : "Menu"; };
    menu.addEventListener("click", () => setMenu(!panel.classList.contains("open")));
    $$("[data-go]").forEach((a) => a.addEventListener("click", (e) => {
      const t = $(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      setMenu(false);
      if (G && window.ScrollToPlugin && !reduced) gsap.to(window, { scrollTo: { y: t }, duration: 1.4, ease: "power3.inOut" });
      else t.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }));
    if (!G) return;
    $$("[data-nav-link]").forEach((a) => ScrollTrigger.create({
      trigger: $(a.getAttribute("href")), start: "top 50%", end: "bottom 50%",
      onToggle: (s) => a.classList.toggle("is-active", s.isActive),
    }));
    ScrollTrigger.create({ start: 700, end: "max", onToggle: (s) => $("[data-top]").classList.toggle("show", s.isActive) });
  }

  /* ---------- fullscreen photo viewer (FLIP-style open/close) ---------- */
  function initViewer() {
    const figs = $$(".mem figure"), lb = $("[data-lb]"), im = $("[data-lb-img]"), cnt = $("[data-lb-count]");
    const anim = G && !reduced;
    let cur = -1, opener = null, tx = 0, busy = false;
    const lock = (ms) => { busy = true; setTimeout(() => (busy = false), ms); };
    const place = (o) => Object.assign(im.style, { width: o.width + "px", height: o.height + "px", left: o.left + "px", top: o.top + "px" });
    const fit = () => {
      const r = im.naturalWidth / im.naturalHeight || 0.75;
      let w = innerWidth * 0.92, h = w / r;
      const mh = innerHeight * 0.82;
      if (h > mh) { h = mh; w = h * r; }
      return { width: w, height: h, left: (innerWidth - w) / 2, top: (innerHeight - h) / 2 };
    };
    const rectOf = (f) => { const b = f.getBoundingClientRect(); return { width: b.width, height: b.height, left: b.left, top: b.top }; };
    const imgOf = (i) => $("img", figs[i]);
    function show(i, from, fade) {
      cur = i;
      const s = imgOf(i);
      im.src = s.currentSrc || s.src;
      im.alt = s.alt;
      cnt.textContent = `${pad(i + 1)} / ${figs.length}`;
      (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => {
        if (cur !== i) return;
        if (from && anim) gsap.fromTo(im, { ...from, opacity: 1 }, { ...fit(), duration: 0.9, ease: "expo.out" });
        else { place(fit()); if (fade && anim) gsap.fromTo(im, { opacity: 0 }, { opacity: 1, duration: 0.35 }); else im.style.opacity = 1; }
      });
    }
    function open(i) {
      if (busy || !imgOf(i)) return;
      lock(950);
      opener = document.activeElement;
      lb.hidden = false;
      document.documentElement.style.overflow = "hidden";
      if (anim) gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      show(i, rectOf(figs[i]));
      $("[data-lb-close]").focus();
    }
    function step(d) {
      if (busy) return;
      lock(600);
      let i = cur;
      do { i = (i + d + figs.length) % figs.length; } while (!imgOf(i) && i !== cur);
      if (anim) gsap.to(im, { opacity: 0, duration: 0.18, onComplete: () => show(i, null, true) });
      else show(i);
    }
    function close() {
      if (cur < 0) return;
      if (G) gsap.killTweensOf([im, lb]);
      busy = false;
      const done = () => { lb.hidden = true; document.documentElement.style.overflow = ""; cur = -1; if (opener) opener.focus(); };
      if (!anim) return done();
      const r = rectOf(figs[cur]), visible = r.top < innerHeight && r.top + r.height > 0;
      if (visible) gsap.to(im, { ...r, duration: 0.7, ease: "expo.inOut" });
      else gsap.to(im, { opacity: 0, duration: 0.4 });
      gsap.to(lb, { opacity: 0, duration: 0.5, delay: 0.25, onComplete: done });
    }
    figs.forEach((f, i) => {
      f.tabIndex = 0;
      f.setAttribute("role", "button");
      f.setAttribute("aria-label", `Open photo ${i + 1} of ${figs.length}`);
      f.addEventListener("click", () => open(i));
      f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
    });
    $("[data-lb-close]").addEventListener("click", close);
    $("[data-lb-prev]").addEventListener("click", () => step(-1));
    $("[data-lb-next]").addEventListener("click", () => step(1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    lb.addEventListener("touchstart", (e) => (tx = e.changedTouches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }, { passive: true });
    document.addEventListener("keydown", (e) => {
      if (cur < 0) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        const b = $$("button", lb), first = b[0], last = b[b.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let q = 0;
    addEventListener("resize", () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { if (cur >= 0) place(fit()); }); });
  }

  /* ---------- cursor + magnetic controls (fine pointers, motion allowed) ---------- */
  function initCursor() {
    if (!G || reduced || !matchMedia("(pointer: fine)").matches) return;
    const c = $("[data-cursor]");
    c.hidden = false;
    const qx = gsap.quickTo(c, "x", { duration: 0.4, ease: "power3.out" });
    const qy = gsap.quickTo(c, "y", { duration: 0.4, ease: "power3.out" });
    addEventListener("mousemove", (e) => { qx(e.clientX); qy(e.clientY); c.classList.add("on"); }, { passive: true });
    document.addEventListener("mouseleave", () => c.classList.remove("on"));
    document.addEventListener("pointerover", (e) => {
      const s = e.target.closest(".mem figure") ? "view" : e.target.closest("a,button,input,.note") ? "link" : "";
      if (c.dataset.s === s) return;
      c.dataset.s = s;
      c.textContent = s === "view" ? "View" : "";
    });
    $$(".mag").forEach((el) => {
      let r = null;
      el.addEventListener("pointerenter", () => (r = el.getBoundingClientRect()));
      el.addEventListener("pointermove", (e) => {
        if (!r) return;
        gsap.to(el, { overwrite: "auto", x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3.out" });
      });
      el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.5)" }));
    });
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    buildBouquet();
    Perf.init();
    Modules.add("notes", initNotes).add("player", initPlayer).add("scroll", initScroll).add("nav", initNav).add("viewer", initViewer).add("cursor", initCursor);
    intro(heroIn);
    Modules.startAll();
  });
})();