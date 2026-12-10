(function ($) {
  "use strict";

  if (!$) return;

  $(function () {
    // 1. Project category filtering (projects.html)
    const $filterButtons = $("[data-filter]");
    const $projectCards = $("[data-category]");
    const $filterStatus = $("#projects-filter-status");

    if ($filterButtons.length && $projectCards.length) {
      $filterButtons.on("click", function () {
        const $btn = $(this);
        const category = $btn.attr("data-filter");

        $filterButtons.attr("aria-pressed", "false");
        $btn.attr("aria-pressed", "true");

        let visibleCount = 0;
        $projectCards.each(function () {
          const $card = $(this);
          const match = category === "all" || $card.attr("data-category") === category;
          if (match) {
            visibleCount += 1;
            $card.stop(true, true).fadeIn(180);
          } else {
            $card.stop(true, true).hide();
          }
        });

        const label = category === "all" ? "all categories" : category.toUpperCase();
        $filterStatus.text("Showing " + visibleCount + " project(s) in " + label + ".");
      });
    }

    // 2. Copy-to-clipboard helper (contact.html & resume.html)
    $("[data-copy-text]").on("click", function () {
      const $button = $(this);
      const text = $button.attr("data-copy-text");
      const targetId = $button.attr("data-copy-status");
      const $status = targetId ? $("#" + targetId) : $();

      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            $status.text("Copied " + text + " to clipboard.");
          },
          function () {
            $status.text("Copy failed; please select and copy manually.");
          }
        );
      } else {
        $status.text("Value: " + text);
      }
    });

    // 3. Accessible contact form validation & mailto draft builder (contact.html)
    const form = document.getElementById("contact-form");
    if (!form) return;

    const $form = $(form);
    const $fields = $form.find("input[required], textarea[required]");
    const $status = $("#contact-status");
    const messages = {
      name: "Please enter your full name.",
      email: "Please enter your email address.",
      subject: "Please enter a subject.",
      message: "Please write a message."
    };

    form.noValidate = true;

    function validateField(field) {
      let error = "";
      if (!field.value.trim()) {
        error = messages[field.name] || "This field is required.";
      } else if (field.type === "email" && field.validity.typeMismatch) {
        error = "Please enter a valid email address (e.g., name@example.com).";
      }

      const $err = $("#" + field.id + "-error");
      $err.text(error).prop("hidden", !error);
      if (error) {
        $(field).attr("aria-invalid", "true");
      } else {
        $(field).removeAttr("aria-invalid");
      }
      return !error;
    }

    $fields.on("input blur", function () {
      if ($(this).is('[aria-invalid="true"]') || this.value.trim() !== "") {
        validateField(this);
      }
    });

    $form.on("submit", function (event) {
      let firstInvalid = null;
      $fields.each(function () {
        if (!validateField(this) && !firstInvalid) {
          firstInvalid = this;
        }
      });

      if (firstInvalid) {
        event.preventDefault();
        $status.addClass("is-error").text("Please fix the highlighted fields before sending.");
        firstInvalid.focus();
        return;
      }

      event.preventDefault();
      const name = $.trim($("#contact-name").val());
      const email = $.trim($("#contact-email").val());
      const subject = $.trim($("#contact-subject").val());
      const message = $.trim($("#contact-message").val());

      const body = message + "\r\n\r\nFrom: " + name + " <" + email + ">";
      const recipient = $form.attr("data-recipient") || "samarth.nayak@example.com";
      const mailtoUrl =
        "mailto:" +
        encodeURIComponent(recipient) +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      $status.removeClass("is-error").text("Opening your email app with the composed message...");
      window.location.href = mailtoUrl;
    });
  });
})(window.jQuery);
