"use strict";
document.documentElement.classList.add("js");

if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupNavbar() {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  if (!header || !inner || !menu) return;

  let lastWidth = 0;
  let frame = 0;

  function sync(force = false) {
    const w = header.clientWidth;
    const isWide = header.classList.contains("is-wide");
    if (!force && !isWide && w <= lastWidth) return;
    lastWidth = w;

    const wasOpen = !isWide && menu.matches(":popover-open");
    if (wasOpen && menu.hidePopover) menu.hidePopover();

    header.classList.add("is-measuring", "is-wide");
    menu.removeAttribute("popover");

    if (inner.scrollWidth > inner.clientWidth) {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      if (wasOpen && menu.showPopover) menu.showPopover();
    }

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => header.classList.remove("is-measuring"));
  }

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => sync(false));
    ro.observe(header);
    ro.observe(menu);
  } else {
    window.addEventListener("resize", () => sync(true));
  }

  menu.addEventListener("click", (e) => {
    if (e.target.closest("a") && !header.classList.contains("is-wide") && menu.hidePopover) menu.hidePopover();
  });

  document.fonts?.ready.then(() => sync(true));
  sync(true);
}

function setupRoleTicker() {
  const box = document.querySelector("[data-role-ticker]");
  const out = box?.querySelector("[data-role-text]");
  const btn = box?.querySelector("[data-role-toggle]");
  const icon = btn?.querySelector("use");
  if (!box || !out || !btn || !icon) return;

  const roles = [
    "Computer Science & Engineering Student",
    "Full-Stack Web Developer",
    "AI & Machine Learning Enthusiast",
    "Python & JavaScript Programmer"
  ];
  let i = 0, len = roles[0].length, del = true, paused = false, timer = 0;

  const tick = () => {
    const text = roles[i];
    len += del ? -1 : 1;
    out.textContent = text.slice(0, len);
    if (len === 0) { i = (i + 1) % roles.length; del = false; timer = setTimeout(tick, 280); }
    else if (len === text.length) { del = true; timer = setTimeout(tick, 2400); }
    else { timer = setTimeout(tick, del ? 32 : 52); }
  };

  const sync = () => {
    clearTimeout(timer);
    const reduced = reducedMotion.matches;
    btn.hidden = reduced;
    const active = !reduced && !paused;
    box.classList.toggle("is-typing", active);
    btn.setAttribute("aria-label", paused ? "Play role animation" : "Pause role animation");
    icon.setAttribute("href", paused ? "assets/icons.svg#play" : "assets/icons.svg#pause");
    if (reduced) { i = 0; len = roles[0].length; out.textContent = roles[0]; del = true; }
    else if (active) { timer = setTimeout(tick, 2200); }
  };

  btn.addEventListener("click", () => { paused = !paused; sync(); });
  reducedMotion.addEventListener("change", sync);
  sync();
}

function setupRevealAndHelpers() {
  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-revealed");
        io.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-revealed"));
  }

  const topBtn = document.querySelector("[data-back-to-top]");
  const brand = document.querySelector(".brand");
  if (topBtn) {
    const toggleTop = () => { topBtn.hidden = window.scrollY < 380 && document.activeElement !== topBtn; };
    window.addEventListener("scroll", toggleTop, { passive: true });
    topBtn.addEventListener("blur", toggleTop);
    topBtn.addEventListener("click", () => {
      brand?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
    toggleTop();
  }

  document.querySelectorAll("[data-print-page]").forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", () => window.print());
  });
}

setupNavbar();
setupRoleTicker();
setupRevealAndHelpers();
