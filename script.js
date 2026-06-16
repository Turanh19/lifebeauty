/* ====================================================================
   Life Beauty & Health Spa — Interactions & Booking System
   ==================================================================== */
(function () {
  "use strict";

  /* ---------- Service categories (display order) ---------- */
  const CATEGORIES = [
    "Facials & Skin Care",
    "Injectables",
    "Body & Wellness",
    "Lashes & Brows",
    "IV Therapy & Lab"
  ];

  /* ---------- Services data (extracted from services photo) ---------- */
  const SERVICES = [
    { name: "Facials", cat: "Facials & Skin Care", desc: "Customized facials to cleanse, hydrate, and renew your complexion." },
    { name: "Hydra Facials", cat: "Facials & Skin Care", desc: "Deep cleansing and intense hydration for an instant healthy glow." },
    { name: "Micro-needling", cat: "Facials & Skin Care", desc: "Stimulate collagen to improve texture, tone, and skin firmness." },
    { name: "Anti-Aging Treatments", cat: "Facials & Skin Care", desc: "Advanced therapies that rejuvenate and revitalize your skin." },
    { name: "Botox", cat: "Injectables", desc: "Smooth fine lines and wrinkles with expert injectable treatments." },
    { name: "Fillers", cat: "Injectables", desc: "Restore volume and enhance contours for a refreshed, natural look." },
    { name: "Cavitation", cat: "Body & Wellness", desc: "Non-invasive body contouring to target stubborn areas." },
    { name: "Weight Loss", cat: "Body & Wellness", desc: "Personalized programs to help you reach your wellness goals." },
    { name: "Laser Hair Removal", cat: "Body & Wellness", desc: "Long-lasting, smooth results with safe, effective laser technology." },
    { name: "Eyelash Extensions", cat: "Lashes & Brows", desc: "Full, beautiful lashes tailored to your desired style." },
    { name: "Brow Artistry", cat: "Lashes & Brows", desc: "Expertly shaped and defined brows that frame your face." },
    { name: "IV Vitamin Therapy", cat: "IV Therapy & Lab", desc: "Replenish essential vitamins and nutrients for total wellness." },
    { name: "IV Hydration Therapy", cat: "IV Therapy & Lab", desc: "Rapid rehydration to restore energy and feel your best." },
    { name: "Hangover IV Therapy", cat: "IV Therapy & Lab", desc: "Fast relief and recovery with a revitalizing IV blend." },
    { name: "Laboratory Work", cat: "IV Therapy & Lab", desc: "Comprehensive lab testing to support your health journey." }
  ];

  /* ---------- Operating hours (0 = Sunday … 6 = Saturday) ---------- */
  const HOURS = {
    0: null,            // Sunday closed
    1: [10, 18],        // Mon
    2: [10, 18],
    3: [10, 18],
    4: [10, 18],
    5: [10, 18],
    6: [10, 17]         // Sat 10–5
  };

  /* ---------- DOM ready ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    buildServiceTabs();
    buildServiceCards();
    populateServiceSelect();
    setupDateConstraints();
    setupNav();
    setupHeaderScroll();
    setupReveal();
    setupBookingForm();
    document.getElementById("year").textContent = new Date().getFullYear();
  });

  /* ---------- Category filter tabs ---------- */
  function buildServiceTabs() {
    const tabs = document.getElementById("servicesTabs");
    if (!tabs) return;

    const all = ["All Services"].concat(CATEGORIES);
    all.forEach(function (cat, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "service-tab" + (i === 0 ? " active" : "");
      btn.textContent = cat;
      btn.setAttribute("data-cat", cat);
      btn.addEventListener("click", function () { filterServices(cat, btn); });
      tabs.appendChild(btn);
    });
  }

  function filterServices(cat, btn) {
    document.querySelectorAll(".service-tab").forEach(function (b) { b.classList.remove("active"); });
    if (btn) btn.classList.add("active");
    document.querySelectorAll(".service-card").forEach(function (card) {
      const show = cat === "All Services" || card.getAttribute("data-cat") === cat;
      card.style.display = show ? "" : "none";
    });
  }

  /* ---------- Service cards ---------- */
  function buildServiceCards() {
    const grid = document.getElementById("servicesGrid");
    if (!grid) return;
    const frag = document.createDocumentFragment();

    // Render grouped by category so the order is logical
    const ordered = SERVICES.slice().sort(function (a, b) {
      return CATEGORIES.indexOf(a.cat) - CATEGORIES.indexOf(b.cat);
    });

    ordered.forEach(function (s) {
      const card = document.createElement("article");
      card.className = "service-card reveal";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", "Book " + s.name);
      card.setAttribute("data-cat", s.cat);

      const head = document.createElement("div");
      head.className = "service-head";

      const icon = document.createElement("div");
      icon.className = "service-icon";
      icon.textContent = "\u2726"; // ✦ uniform decorative glyph
      icon.setAttribute("aria-hidden", "true");

      const name = document.createElement("h3");
      name.className = "service-name";
      name.textContent = s.name;
      head.append(icon, name);

      const tag = document.createElement("span");
      tag.className = "service-cat";
      tag.textContent = s.cat;

      const desc = document.createElement("p");
      desc.className = "service-desc";
      desc.textContent = s.desc;

      const btn = document.createElement("span");
      btn.className = "service-book";
      btn.textContent = "Book this →";

      card.append(head, tag, desc, btn);
      card.addEventListener("click", function () { selectAndScroll(s.name); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectAndScroll(s.name); }
      });
      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  function populateServiceSelect() {
    const select = document.getElementById("service");
    if (!select) return;
    SERVICES.forEach(function (s) {
      const opt = document.createElement("option");
      opt.value = s.name;
      opt.textContent = s.name;
      select.appendChild(opt);
    });
  }

  function selectAndScroll(serviceName) {
    const select = document.getElementById("service");
    if (select) {
      select.value = serviceName;
      clearError("service");
    }
    const booking = document.getElementById("booking");
    if (booking) booking.scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- Date constraints (no past dates, no Sundays) ---------- */
  function setupDateConstraints() {
    const dateInput = document.getElementById("date");
    const timeSelect = document.getElementById("time");
    if (!dateInput) return;

    const today = new Date();
    dateInput.min = toISODate(today);

    const max = new Date();
    max.setMonth(max.getMonth() + 3);
    dateInput.max = toISODate(max);

    dateInput.addEventListener("change", function () {
      clearError("date");
      buildTimeOptions(dateInput.value, timeSelect);
    });
  }

  function buildTimeOptions(dateStr, timeSelect) {
    if (!timeSelect) return;
    timeSelect.innerHTML = '<option value="">Select a time…</option>';
    if (!dateStr) return;

    const day = parseISODate(dateStr).getDay();
    const range = HOURS[day];

    if (!range) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Closed on this day — please pick another";
      opt.disabled = true;
      timeSelect.appendChild(opt);
      return;
    }

    const [open, close] = range;
    // 30-minute slots; last slot 30 min before close
    for (let h = open; h < close; h++) {
      for (let m = 0; m < 60; m += 30) {
        if (h === close - 1 && m > 30) continue;
        const label = formatTime(h, m);
        const opt = document.createElement("option");
        opt.value = pad(h) + ":" + pad(m);
        opt.textContent = label;
        timeSelect.appendChild(opt);
      }
    }
  }

  /* ---------- Navigation ---------- */
  function setupNav() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function setupHeaderScroll() {
    const header = document.getElementById("header");
    if (!header) return;
    const onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  function setupReveal() {
    const items = document.querySelectorAll(
      ".about-text, .about-photo, .feature-text, .feature-photo, .section-head, .booking-intro, .booking-form, .contact-info, .contact-map"
    );
    items.forEach(function (el) { el.classList.add("reveal"); });

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("visible"); });
      return;
    }

    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    // Observe existing + dynamically added cards
    requestAnimationFrame(function () {
      document.querySelectorAll(".reveal").forEach(function (el) { obs.observe(el); });
    });
  }

  /* ---------- Booking form ---------- */
  function setupBookingForm() {
    const form = document.getElementById("bookingForm");
    if (!form) return;

    // Clear errors as the user fixes fields
    ["name", "email", "phone", "service", "date", "time"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", function () { clearError(id); });
      if (el) el.addEventListener("change", function () { clearError(id); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      hideFeedback();

      const data = {
        name: val("name"),
        email: val("email"),
        phone: val("phone"),
        service: val("service"),
        date: val("date"),
        time: val("time"),
        notes: val("notes")
      };

      const errors = validate(data);
      if (Object.keys(errors).length) {
        Object.keys(errors).forEach(function (id) { showError(id, errors[id]); });
        const firstId = Object.keys(errors)[0];
        const firstEl = document.getElementById(firstId);
        if (firstEl) firstEl.focus();
        showFeedback("error", "Please fix the highlighted fields", "A few details need your attention before we can submit your request.");
        return;
      }

      submitBooking(form, data);
    });
  }

  function validate(d) {
    const errors = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = (d.phone || "").replace(/\D/g, "");

    if (!d.name || d.name.length < 2) errors.name = "Please enter your full name.";
    if (!d.email) errors.email = "Please enter your email.";
    else if (!emailRe.test(d.email)) errors.email = "Please enter a valid email address.";
    if (!d.phone) errors.phone = "Please enter your phone number.";
    else if (phoneDigits.length < 10) errors.phone = "Please enter a valid phone number.";
    if (!d.service) errors.service = "Please choose a service.";

    if (!d.date) {
      errors.date = "Please choose a date.";
    } else {
      const picked = parseISODate(d.date);
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (picked < today) errors.date = "Please choose a date in the future.";
      else if (!HOURS[picked.getDay()]) errors.date = "We are closed that day. Please pick another date.";
    }

    if (!d.time) errors.time = "Please choose a time.";
    return errors;
  }

  function submitBooking(form, data) {
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Submitting…";

    // Simulate an async booking request with error handling.
    setTimeout(function () {
      try {
        const bookings = JSON.parse(localStorage.getItem("lbhs_bookings") || "[]");
        const ref = "LBHS-" + Date.now().toString().slice(-6);
        bookings.push(Object.assign({ reference: ref, createdAt: new Date().toISOString() }, data));
        localStorage.setItem("lbhs_bookings", JSON.stringify(bookings));

        const niceDate = parseISODate(data.date).toLocaleDateString(undefined, {
          weekday: "long", year: "numeric", month: "long", day: "numeric"
        });
        const niceTime = formatTimeFromValue(data.time);

        showFeedback(
          "success",
          "Request received — thank you, " + data.name.split(" ")[0] + "!",
          "Your " + data.service + " appointment request for " + niceDate + " at " + niceTime +
          " has been submitted (Ref " + ref + "). We will contact you shortly to confirm. Need it sooner? Call +1 (305) 399-7806."
        );

        form.reset();
        document.getElementById("time").innerHTML = '<option value="">Select a time…</option>';
        document.getElementById("formFeedback").scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (err) {
        showFeedback(
          "error",
          "Something went wrong",
          "We could not submit your request right now. Please try again or call us at +1 (305) 399-7806."
        );
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    }, 700);
  }

  /* ---------- Feedback / error helpers ---------- */
  function showError(id, msg) {
    const field = document.getElementById(id);
    if (field && field.closest(".field")) field.closest(".field").classList.add("invalid");
    const el = document.querySelector('[data-error-for="' + id + '"]');
    if (el) el.textContent = msg;
  }
  function clearError(id) {
    const field = document.getElementById(id);
    if (field && field.closest(".field")) field.closest(".field").classList.remove("invalid");
    const el = document.querySelector('[data-error-for="' + id + '"]');
    if (el) el.textContent = "";
  }
  function showFeedback(type, title, msg) {
    const box = document.getElementById("formFeedback");
    if (!box) return;
    box.className = "form-feedback show " + type;
    box.innerHTML = "<strong></strong><span></span>";
    box.querySelector("strong").textContent = title;
    box.querySelector("span").textContent = msg;
  }
  function hideFeedback() {
    const box = document.getElementById("formFeedback");
    if (box) box.className = "form-feedback";
  }

  /* ---------- Small utilities ---------- */
  function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function pad(n) { return String(n).padStart(2, "0"); }
  function toISODate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISODate(s) { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function formatTime(h, m) {
    const ampm = h >= 12 ? "PM" : "AM";
    let hour = h % 12; if (hour === 0) hour = 12;
    return hour + ":" + pad(m) + " " + ampm;
  }
  function formatTimeFromValue(v) {
    const p = v.split(":");
    return formatTime(+p[0], +p[1]);
  }
})();
