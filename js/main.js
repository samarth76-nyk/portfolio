"use strict";
document.documentElement.classList.add("js");
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// Responsive popover navbar
(() => {
  const header = document.querySelector(".site-header"), inner = header?.querySelector(".header-inner"), menu = document.getElementById("site-menu");
  if (!header || !inner || !menu) return;
  let lastW = 0, raf = 0;

  const sync = (force = false) => {
    const w = header.clientWidth, wide = header.classList.contains("is-wide");
    if (!force && !wide && w <= lastW) return;
    lastW = w;
    const open = !wide && menu.matches(":popover-open");
    if (open) menu.hidePopover?.();
    header.classList.add("is-measuring", "is-wide");
    menu.removeAttribute("popover");
    if (inner.scrollWidth > inner.clientWidth) {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      if (open) menu.showPopover?.();
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => header.classList.remove("is-measuring"));
  };

  if ("ResizeObserver" in window) { const ro = new ResizeObserver(() => sync()); ro.observe(header); ro.observe(menu); }
  else addEventListener("resize", () => sync(true));
  menu.addEventListener("click", (e) => { if (e.target.closest("a") && !header.classList.contains("is-wide")) menu.hidePopover?.(); });
  document.fonts?.ready.then(() => sync(true));
  sync(true);
})();

// Hero role ticker with pause toggle
(() => {
  const box = document.querySelector("[data-role-ticker]"), out = box?.querySelector("[data-role-text]"), btn = box?.querySelector("[data-role-toggle]"), icon = btn?.querySelector("use");
  if (!box || !out || !btn || !icon) return;
  const roles = ["Computer Science & Engineering Student", "Full-Stack Web Developer", "AI & Machine Learning Enthusiast", "Python & JavaScript Programmer"];
  let i = 0, n = roles[0].length, del = true, paused = false, t = 0;

  const tick = () => {
    const s = roles[i];
    out.textContent = s.slice(0, n += del ? -1 : 1);
    if (n === 0) { i = (i + 1) % roles.length; del = false; t = setTimeout(tick, 280); }
    else if (n === s.length) { del = true; t = setTimeout(tick, 2400); }
    else t = setTimeout(tick, del ? 32 : 52);
  };
  const sync = () => {
    clearTimeout(t);
    btn.hidden = reduced.matches;
    const active = !reduced.matches && !paused;
    box.classList.toggle("is-typing", active);
    btn.setAttribute("aria-label", paused ? "Play role animation" : "Pause role animation");
    icon.setAttribute("href", paused ? "assets/icons.svg#play" : "assets/icons.svg#pause");
    if (reduced.matches) { i = 0; n = roles[0].length; out.textContent = roles[0]; del = true; }
    else if (active) t = setTimeout(tick, 2200);
  };
  btn.addEventListener("click", () => { paused = !paused; sync(); });
  reduced.addEventListener("change", sync);
  sync();
})();

// Scroll reveals, back-to-top, and print buttons
const reveals = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !reduced.matches) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else reveals.forEach((el) => el.classList.add("is-revealed"));

const topBtn = document.querySelector("[data-back-to-top]"), brand = document.querySelector(".brand");
if (topBtn) {
  const toggleTop = () => { topBtn.hidden = scrollY < 380 && document.activeElement !== topBtn; };
  addEventListener("scroll", toggleTop, { passive: true });
  topBtn.addEventListener("blur", toggleTop);
  topBtn.addEventListener("click", () => { brand?.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" }); });
  toggleTop();
}
document.querySelectorAll("[data-print-page]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => print()); });
