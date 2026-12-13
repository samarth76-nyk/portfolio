"use strict";
document.documentElement.classList.add("js");
if (!Object.hasOwn(HTMLElement.prototype, "popover")) import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// Responsive popover navbar
(() => {
  const hdr = document.querySelector(".site-header"), inner = hdr?.querySelector(".header-inner"), menu = document.getElementById("site-menu");
  if (!hdr || !inner || !menu) return;
  let lastW = 0, raf = 0;
  const sync = (force = false) => {
    const w = hdr.clientWidth, wide = hdr.classList.contains("is-wide");
    if (!force && !wide && w <= lastW) return;
    lastW = w;
    const open = !wide && menu.matches(":popover-open");
    if (open) menu.hidePopover?.();
    hdr.classList.add("is-measuring", "is-wide");
    menu.removeAttribute("popover");
    if (inner.scrollWidth > inner.clientWidth) { hdr.classList.remove("is-wide"); menu.setAttribute("popover", "auto"); if (open) menu.showPopover?.(); }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => hdr.classList.remove("is-measuring"));
  };
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(() => sync()); ro.observe(hdr); ro.observe(menu); } else addEventListener("resize", () => sync(true));
  menu.addEventListener("click", (e) => { if (e.target.closest("a") && !hdr.classList.contains("is-wide")) menu.hidePopover?.(); });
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
    const s = roles[i]; out.textContent = s.slice(0, n += del ? -1 : 1);
    if (n === 0) { i = (i + 1) % roles.length; del = false; t = setTimeout(tick, 280); }
    else if (n === s.length) { del = true; t = setTimeout(tick, 2400); }
    else t = setTimeout(tick, del ? 32 : 52);
  };
  const sync = () => {
    clearTimeout(t); btn.hidden = reduced.matches;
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

// Scroll reveals, back-to-top, and print
const reveals = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !reduced.matches) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); } }), { threshold: .08 });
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

// jQuery: project filtering, clipboard copy & contact form validation
if (window.jQuery) jQuery(($) => {
  $("[data-filter]").on("click", function () {
    const cat = $(this).attr("data-filter");
    $("[data-filter]").attr("aria-pressed", "false"); $(this).attr("aria-pressed", "true");
    let shown = 0;
    $("[data-category]").each(function () {
      const ok = cat === "all" || $(this).attr("data-category") === cat;
      if (ok) { shown++; $(this).stop(true, true).fadeIn(180); } else $(this).stop(true, true).hide();
    });
    $("#projects-filter-status").text(`Showing ${shown} project(s) in ${cat.toUpperCase()}.`);
  });

  $("[data-copy-text]").on("click", function () {
    const text = $(this).attr("data-copy-text"), $out = $("#" + $(this).attr("data-copy-status"));
    navigator.clipboard?.writeText(text).then(() => $out.text(`Copied ${text}`), () => $out.text("Copy failed."));
  });

  const form = document.getElementById("contact-form");
  if (!form) return;
  form.noValidate = true;
  const $fields = $(form).find("input[required], textarea[required]");
  const validate = (el) => {
    const err = !el.value.trim() ? `Please enter your ${el.name}.` : el.type === "email" && el.validity.typeMismatch ? "Enter a valid email." : "";
    $("#" + el.id + "-error").text(err).prop("hidden", !err);
    $(el).attr("aria-invalid", err ? "true" : null);
    return !err;
  };
  $fields.on("input blur", function () { if ($(this).is('[aria-invalid="true"]') || this.value.trim()) validate(this); });
  $(form).on("submit", (e) => {
    e.preventDefault();
    const bad = $fields.filter((_, el) => !validate(el)).get(0);
    if (bad) { $("#contact-status").addClass("is-error").text("Please fix the highlighted fields."); return bad.focus(); }
    const to = $(form).attr("data-recipient") || "samarth.nayak@example.com";
    const sub = $.trim($("#contact-subject").val()), msg = `${$.trim($("#contact-message").val())}\r\n\r\nFrom: ${$.trim($("#contact-name").val())} <${$.trim($("#contact-email").val())}>`;
    $("#contact-status").removeClass("is-error").text("Opening your email app...");
    location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(msg)}`;
  });
});
