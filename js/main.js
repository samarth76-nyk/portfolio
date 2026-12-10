"use strict";

document.documentElement.classList.add("js");

// Feature-detect native Popover API; load polyfill only when missing.
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupResponsiveNavbar() {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  const button = header?.querySelector(".menu-button");
  if (!header || !inner || !menu || !button) return;

  let lastMeasuredWidth = 0;
  let measuringFrame = 0;

  function syncNavLayout(forceMeasure = false) {
    const currentWidth = header.clientWidth;
    const isCurrentlyWide = header.classList.contains("is-wide");

    // When collapsed, only re-measure if header width grew unless forced.
    if (!forceMeasure && !isCurrentlyWide && currentWidth <= lastMeasuredWidth) {
      return;
    }
    lastMeasuredWidth = currentWidth;

    const wasOpen = !isCurrentlyWide && menu.matches(":popover-open");
    if (wasOpen && typeof menu.hidePopover === "function") {
      menu.hidePopover();
    }

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    menu.removeAttribute("popover");

    const fitsInline = inner.scrollWidth <= inner.clientWidth;

    if (!fitsInline) {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      if (wasOpen && typeof menu.showPopover === "function") {
        menu.showPopover();
      }
    }

    cancelAnimationFrame(measuringFrame);
    measuringFrame = requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => syncNavLayout(false));
    observer.observe(header);
    observer.observe(menu);
  } else {
    window.addEventListener("resize", () => syncNavLayout(true));
  }

  menu.addEventListener("click", (event) => {
    if (
      event.target.closest("a") &&
      !header.classList.contains("is-wide") &&
      typeof menu.hidePopover === "function"
    ) {
      menu.hidePopover();
    }
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => syncNavLayout(true));
  }
  syncNavLayout(true);
}

function setupRoleTicker() {
  const wrapper = document.querySelector("[data-role-ticker]");
  if (!wrapper) return;

  const output = wrapper.querySelector("[data-role-text]");
  const toggleBtn = wrapper.querySelector("[data-role-toggle]");
  const iconUse = toggleBtn?.querySelector("use");
  if (!output || !toggleBtn || !iconUse) return;

  const roles = [
    "Computer Science & Engineering Student",
    "Full-Stack Web Developer",
    "AI & Machine Learning Enthusiast",
    "Python & JavaScript Programmer"
  ];

  let index = 0;
  let charCount = roles[0].length;
  let deleting = true;
  let paused = false;
  let timerId = 0;

  function schedule(ms) {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(tick, ms);
  }

  function tick() {
    const current = roles[index];
    charCount += deleting ? -1 : 1;
    output.textContent = current.slice(0, charCount);

    if (charCount === 0) {
      index = (index + 1) % roles.length;
      deleting = false;
      schedule(280);
    } else if (charCount === current.length) {
      deleting = true;
      schedule(2400);
    } else {
      schedule(deleting ? 32 : 52);
    }
  }

  function syncState() {
    window.clearTimeout(timerId);
    const reduced = reducedMotionQuery.matches;
    toggleBtn.hidden = reduced;
    const active = !reduced && !paused;
    wrapper.classList.toggle("is-typing", active);
    toggleBtn.setAttribute("aria-label", paused ? "Play role animation" : "Pause role animation");
    iconUse.setAttribute("href", paused ? "assets/icons.svg#play" : "assets/icons.svg#pause");

    if (reduced) {
      index = 0;
      charCount = roles[0].length;
      output.textContent = roles[0];
      deleting = true;
    } else if (active) {
      schedule(2200);
    }
  }

  toggleBtn.addEventListener("click", () => {
    paused = !paused;
    syncState();
  });

  reducedMotionQuery.addEventListener("change", syncState);
  syncState();
}

function setupScrollReveal() {
  const targets = document.querySelectorAll("[data-reveal]");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window) || reducedMotionQuery.matches) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupBackToTop() {
  const btn = document.querySelector("[data-back-to-top]");
  const brand = document.querySelector(".brand");
  if (!btn) return;

  const update = () => {
    btn.hidden = window.scrollY < 380 && document.activeElement !== btn;
  };

  window.addEventListener("scroll", update, { passive: true });
  btn.addEventListener("blur", update);
  btn.addEventListener("click", () => {
    brand?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth"
    });
  });
  update();
}

function setupPrintButtons() {
  document.querySelectorAll("[data-print-page]").forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener("click", () => window.print());
  });
}

setupResponsiveNavbar();
setupRoleTicker();
setupScrollReveal();
setupBackToTop();
setupPrintButtons();
