// Liberty County Child Care Answers: menu, phone config, and lead form.
// Config lives in assets/config.js (window.SITE_CONFIG).
(function () {
  var cfg = window.SITE_CONFIG || {};

  // Apply the configured phone number to every phone link.
  if (cfg.phoneDisplay && cfg.phoneHref) {
    document.querySelectorAll("[data-phone]").forEach(function (a) {
      a.href = cfg.phoneHref;
      if (a.textContent.indexOf("555-0147") !== -1) {
        a.textContent = a.textContent.replace("(936) 555-0147", cfg.phoneDisplay);
      }
      var label = a.getAttribute("aria-label");
      if (label && label.indexOf("555-0147") !== -1) {
        a.setAttribute("aria-label", label.replace("(936) 555-0147", cfg.phoneDisplay));
      }
    });
  }

  // Mobile menu.
  var btn = document.querySelector("[data-menu-btn]");
  var nav = document.querySelector("[data-mobile-nav]");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.hidden;
      nav.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  // Lead form: delivers to Web3Forms (see assets/config.js).
  document.querySelectorAll("[data-lead-form]").forEach(function (form) {
    var errorEl = form.querySelector("[data-form-error]");
    var submitBtn = form.querySelector("[data-submit]");
    var successEl = form.parentElement.querySelector("[data-form-success]");

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorEl.hidden = true;
      var get = function (name) {
        var el = form.elements[name];
        return el ? String(el.value || "").trim() : "";
      };
      // Honeypot: silently accept bot submissions without delivering them.
      if (get("website")) {
        form.hidden = true;
        successEl.innerHTML = '<p class="thanks">Thanks. Your request was received.</p>';
        successEl.hidden = false;
        return;
      }
      var firstName = get("firstName"), lastName = get("lastName");
      var phone = get("phone"), email = get("email"), zip = get("zip");
      if (!firstName || !lastName) { showError("Please enter your first and last name."); return; }
      if (phone.replace(/\D/g, "").length < 10) { showError("Please enter a valid 10-digit mobile phone number."); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError("Enter a valid email address, or leave it blank."); return; }
      if (!/^\d{5}$/.test(zip)) { showError("Please enter your 5-digit ZIP code."); return; }
      if (!form.elements.consent.checked) {
        showError("Please check the consent box so providers may contact you about openings.");
        return;
      }

      var city = get("city");
      var payload = {
        access_key: cfg.web3formsAccessKey,
        subject: "New Liberty County child care lead",
        from_name: cfg.siteName || "Liberty County Child Care Answers",
        name: firstName + " " + lastName,
        phone: phone,
        email: email,
        zip: zip,
        preferred_city: city === "Other" ? "Elsewhere in Liberty County, TX" : city + ", TX",
        child_age_group: get("childAge"),
        care_type: get("careNeeded"),
        desired_start_date: get("startDate") || "Not specified",
        hours_needed: get("hoursNeeded") || "Not specified",
        ccs_subsidy_interest: get("subsidy"),
        notes: get("notes") || "None",
        source_page: window.location.pathname,
        submitted_at: new Date().toISOString(),
        consent: "Yes. Parent agreed contact details and care needs may be shared with local child care providers in Dayton, Cleveland and Liberty County, Texas, who may call, text or email about openings, tours, pricing and enrollment.",
        botcheck: ""
      };
      if (email) payload.replyto = email;

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      fetch(cfg.web3formsEndpoint || "https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return null; }).then(function (data) {
            return res.ok && data && data.success === true;
          });
        })
        .catch(function () { return false; })
        .then(function (ok) {
          if (!ok) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send my request";
            showError("Your request could not be sent. Please call or text " +
              (cfg.phoneDisplay || "(936) 555-0147") + " so we can help you directly.");
            return;
          }
          form.hidden = true;
          successEl.innerHTML =
            '<p class="thanks">Thanks, ' + firstName.replace(/[<>&"]/g, "") + ". Your request was received.</p>" +
            "<p>Local child care providers may call, text or email you about openings, tours, pricing and enrollment.</p>" +
            '<p>Need to talk now? Call <a href="' + (cfg.phoneHref || "tel:+19365550147") + '">' +
            (cfg.phoneDisplay || "(936) 555-0147") + "</a>.</p>";
          successEl.hidden = false;
          successEl.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    });
  });
})();
