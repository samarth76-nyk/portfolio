(function ($) {
  "use strict";
  if (!$) return;
  $(function () {
    $("[data-filter]").on("click", function () {
      const cat = $(this).attr("data-filter");
      $("[data-filter]").attr("aria-pressed", "false");
      $(this).attr("aria-pressed", "true");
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
    $(form).on("submit", function (e) {
      e.preventDefault();
      const bad = $fields.filter((_, el) => !validate(el)).get(0);
      if (bad) { $("#contact-status").addClass("is-error").text("Please fix the highlighted fields."); return bad.focus(); }
      const to = $(form).attr("data-recipient") || "samarth.nayak@example.com";
      const sub = $.trim($("#contact-subject").val()), msg = `${$.trim($("#contact-message").val())}\r\n\r\nFrom: ${$.trim($("#contact-name").val())} <${$.trim($("#contact-email").val())}>`;
      $("#contact-status").removeClass("is-error").text("Opening your email app...");
      location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(msg)}`;
    });
  });
})(window.jQuery);
