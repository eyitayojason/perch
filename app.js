(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Top scroll progress hairline
  const progressEl = document.getElementById("scroll-progress");
  function updateScrollProgress() {
    if (!progressEl) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressEl.style.transform = `scaleX(${ratio})`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 2. Hero cursor spotlight + smooth 3D phone tilt
  const hero = document.getElementById("hero");
  const spotlight = document.getElementById("hero-spotlight");
  const phoneFrame = document.getElementById("phone-frame");

  if (!prefersReducedMotion && hero && spotlight) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      spotlight.style.setProperty("--mx", `${x.toFixed(1)}%`);
      spotlight.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  }

  if (!prefersReducedMotion && phoneFrame) {
    phoneFrame.addEventListener("pointermove", (e) => {
      const rect = phoneFrame.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      phoneFrame.classList.add("is-tilting");
      phoneFrame.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      phoneFrame.style.setProperty("--px", `${px.toFixed(1)}%`);
      phoneFrame.style.setProperty("--py", `${py.toFixed(1)}%`);
    });
    phoneFrame.addEventListener("pointerleave", () => {
      phoneFrame.classList.remove("is-tilting");
      phoneFrame.style.transform = "";
    });
  }

  // 3. Cursor spotlight on Bento & Platform cards
  if (!prefersReducedMotion) {
    document.querySelectorAll(".bento-card, .platform-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--cx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--cy", `${e.clientY - rect.top}px`);
      });
    });
  }

  // 4. Mobile menu
  const menuBtn = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
      });
    });
  }

  // 5. Interactive Hero Monitoring Simulation + Sliding Pill Indicator
  const composition = document.getElementById("device-composition");
  const tabs = Array.from(document.querySelectorAll(".stage-tab"));
  const indicator = document.getElementById("stage-indicator");

  const ui = {
    pill: document.getElementById("phone-status-pill"),
    hudText: document.getElementById("hud-live-text"),
    headline: document.getElementById("phone-headline"),
    freshness: document.getElementById("phone-freshness"),
    subcopy: document.getElementById("phone-subcopy"),
    person: document.getElementById("metric-person"),
    weapon: document.getElementById("metric-weapon"),
    evidence: document.getElementById("metric-evidence"),
    engine: document.getElementById("float-engine"),
    engineMeta: document.getElementById("float-engine-meta"),
    rightLabel: document.getElementById("float-right-label"),
    rightValue: document.getElementById("float-right-value"),
    rightMeta: document.getElementById("float-right-meta"),
    detectionTag: document.getElementById("detection-tag"),
  };

  const MODES = {
    armed: {
      pill: "ARMED",
      hudText: "LIVE · 0.4s",
      headline: "Perimeter clear & fresh",
      freshness: "0.4s",
      subcopy: "Decoded frame verified on device. Full view protected with zero cloud uploads.",
      person: "Healthy",
      weapon: "Standby",
      evidence: "Local RAM",
      engine: "On-device · Active",
      engineMeta: "Person + Weapon models ready",
      rightLabel: "Color Discipline",
      rightValue: "Teal means safe",
      rightMeta: "Amber appears only for motion or threats",
    },
    alert: {
      pill: "ALERT",
      hudText: "MOTION · 0.3s",
      headline: "Person detected at gate",
      freshness: "0.3s",
      subcopy: "Continuous presence exceeded 3.0s dwell threshold. Local alert and Sentinel clip captured.",
      person: "Detected",
      weapon: "0 hits",
      evidence: "Clip saved",
      engine: "Alert triggered",
      engineMeta: "Dwell verified locally in 750ms window",
      rightLabel: "Active Threat State",
      rightValue: "Amber demands review",
      rightMeta: "Review captured frames before acting",
    },
    interrupted: {
      pill: "STALE",
      hudText: "NO FRAME · 16s",
      headline: "Monitoring interrupted",
      freshness: "16.2s",
      subcopy: "Freshness exceeded 3s gate and sustained 15s outage. Local notification raised while reconnecting.",
      person: "Waiting",
      weapon: "Paused",
      evidence: "Retained",
      engine: "Watchdog · Escalated",
      engineMeta: "Honest fault reporting — never fakes green",
      rightLabel: "Freshness Gate",
      rightValue: "Outage surfaced",
      rightMeta: "Clears automatically once live frames resume",
    },
  };

  let activeMode = "armed";
  let dwellSeconds = 3.2;

  function positionIndicator(tab) {
    if (!indicator || !tab) return;
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft - 5}px)`;
  }

  function applyMode(mode) {
    const data = MODES[mode];
    if (!data || !composition) return;
    activeMode = mode;
    dwellSeconds = 3.2;
    composition.setAttribute("data-state", mode);

    tabs.forEach((tab) => {
      const isMatch = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
      if (isMatch) positionIndicator(tab);
    });

    ui.pill.textContent = data.pill;
    ui.hudText.textContent = data.hudText;
    ui.headline.textContent = data.headline;
    ui.freshness.textContent = data.freshness;
    ui.subcopy.textContent = data.subcopy;
    ui.person.textContent = data.person;
    ui.weapon.textContent = data.weapon;
    ui.evidence.textContent = data.evidence;
    ui.engine.textContent = data.engine;
    ui.engineMeta.textContent = data.engineMeta;
    ui.rightLabel.textContent = data.rightLabel;
    ui.rightValue.textContent = data.rightValue;
    ui.rightMeta.textContent = data.rightMeta;
    if (ui.detectionTag) ui.detectionTag.textContent = "PERSON · DWELL 3.2s";
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => applyMode(tab.dataset.mode));
  });

  // Position sliding pill on load & resize
  const initialTab = document.querySelector(".stage-tab.is-active");
  if (initialTab) {
    requestAnimationFrame(() => positionIndicator(initialTab));
  }
  window.addEventListener("resize", () => {
    const active = document.querySelector(".stage-tab.is-active");
    if (active) positionIndicator(active);
  });

  // Live freshness heartbeat + dwell counter + Watchdog Bento live readout
  const wdAgeEl = document.getElementById("wd-live-age");
  const wdFillEl = document.getElementById("wd-fill");

  if (!prefersReducedMotion) {
    const ticks = [0.3, 0.4, 0.5, 0.4, 0.6, 0.3];
    let idx = 0;
    window.setInterval(() => {
      idx = (idx + 1) % ticks.length;
      const val = ticks[idx];
      const label = `${val.toFixed(1)}s`;

      if (wdAgeEl) wdAgeEl.textContent = `${label} / 3.0s`;
      if (wdFillEl) wdFillEl.style.width = `${Math.round((1 - val / 3.0) * 100)}%`;

      if (activeMode === "armed") {
        ui.freshness.textContent = label;
        ui.hudText.textContent = `LIVE · ${label}`;
      } else if (activeMode === "alert") {
        dwellSeconds = dwellSeconds >= 5.8 ? 3.2 : Number((dwellSeconds + 0.4).toFixed(1));
        ui.freshness.textContent = label;
        ui.hudText.textContent = `MOTION · ${label}`;
        if (ui.detectionTag) ui.detectionTag.textContent = `PERSON · DWELL ${dwellSeconds.toFixed(1)}s`;
      }
    }, 1400);
  }

  // 6. Sentinel timeline item selection + live mini-player sync
  const sentinelItems = Array.from(document.querySelectorAll(".sentinel-item"));
  const sentinelTitle = document.getElementById("sentinel-player-title");
  const sentinelTag = document.getElementById("sentinel-player-tag");
  const sentinelFill = document.getElementById("sentinel-scrubber-fill");

  const SENTINEL_DATA = [
    { title: "Gate entry · Person — Frame 4 of 6", tag: "LOCAL CLIP", progress: "68%" },
    { title: "Perimeter armed — Baseline verified", tag: "HEALTHY", progress: "100%" },
    { title: "Stream recovered — Freshness 0.4s", tag: "CLEARED", progress: "84%" },
  ];

  sentinelItems.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      sentinelItems.forEach((item) => {
        const selected = item === btn;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      const info = SENTINEL_DATA[index];
      if (info) {
        if (sentinelTitle) sentinelTitle.textContent = info.title;
        if (sentinelTag) sentinelTag.textContent = info.tag;
        if (sentinelFill) sentinelFill.style.width = info.progress;
      }
    });
  });

  // 7. Accessible FAQ Accordion
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      faqTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute("aria-expanded", "false");
          const otherId = other.getAttribute("aria-controls");
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });
})();
