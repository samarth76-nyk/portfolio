(function ($) {
  "use strict";
  if (!$) return;

  $(function () {
    // Project category filter
    const $btns = $("[data-filter]");
    const $cards = $("[data-category]");
    $btns.on("click", function () {
      const cat = $(this).attr("data-filter");
      $btns.attr("aria-pressed", "false");
      $(this).attr("aria-pressed", "true");
      let shown = 0;
      $cards.each(function () {
        const match = cat === "all" || $(this).attr("data-category") === cat;
        if (match) { shown++; $(this).stop(true, true).fadeIn(180); }
        else { $(this).stop(true, true).hide(); }
      });
      $("#projects-filter-status").text(`Showing ${shown} project(s) in ${cat.toUpperCase()}.`);
    });

    // Copy to clipboard
    $("[data-copy-text]").on("click", function () {
      const text = $(this).attr("data-copy-text");
      const $status = $("#" + $(this).attr("data-copy-status"));
      navigator.clipboard?.writeText(text).then(
        () => $status.text(`Copied ${text} to clipboard.`),
        () => $status.text("Copy failed; please copy manually.")
      );
    });

    // Contact form validation & mailto composer
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.noValidate = true;
    const $fields = $(form).find("input[required], textarea[required]");
    const msgs = {
      name: "Please enter your full name.",
      email: "Please enter your email address.",
      subject: "Please enter a subject.",
      message: "Please write a message."
    };

    function validate(el) {
      let err = "";
      if (!el.value.trim()) err = msgs[el.name] || "This field is required.";
      else if (el.type === "email" && el.validity.typeMismatch) err = "Enter a valid email address.";
      $("#" + el.id + "-error").text(err).prop("hidden", !err);
      $(el).attr("aria-invalid", err ? "true" : null);
      return !err;
    }

    $fields.on("input blur", function () {
      if ($(this).is('[aria-invalid="true"]') || this.value.trim()) validate(this);
    });

    $(form).on("submit", function (e) {
      const firstBad = $fields.filter((_, el) => !validate(el)).get(0);
      if (firstBad) {
        e.preventDefault();
        $("#contact-status").addClass("is-error").text("Please fix the highlighted fields.");
        firstBad.focus();
        return;
      }
      e.preventDefault();
      const recipient = $(form).attr("data-recipient") || "samarth.nayak@example.com";
      const subject = $.trim($("#contact-subject").val());
      const body = `${$.trim($("#contact-message").val())}\r\n\r\nFrom: ${$.trim($("#contact-name").val())} <${$.trim($("#contact-email").val())}>`;
      $("#contact-status").removeClass("is-error").text("Opening your email app...");
      window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  });
})(window.jQuery);
