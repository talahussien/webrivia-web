/* ==========================================================================
   Webriva — Site Interactions
   Vanilla JS, no dependencies
   ========================================================================== */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     1. Navigation — mobile toggle + scroll state
     ------------------------------------------------------------------------ */
  const nav = document.querySelector(".nav");
  const navToggle = document.querySelector(".nav__toggle");

  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  }

  function openNav() {
    if (!nav) return;
    nav.classList.add("is-open");
    document.body.classList.add("nav-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "true");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) {
        closeNav();
      } else {
        openNav();
      }
    });
  }

  // Close mobile menu when a link is clicked
  document.querySelectorAll(".mobile-menu .nav__link").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  // Close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  // Scroll state for nav shadow
  let lastScroll = 0;
  function handleNavScroll() {
    if (!nav) return;
    const y = window.scrollY;
    if (y > 8) {
      nav.classList.add("nav--scrolled");
    } else {
      nav.classList.remove("nav--scrolled");
    }
    lastScroll = y;
  }
  window.addEventListener("scroll", handleNavScroll, { passive: true });
  handleNavScroll();

  /* ------------------------------------------------------------------------
     2. Active navigation link based on current page
     ------------------------------------------------------------------------ */
  (function setActiveNav() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    const links = document.querySelectorAll(".nav__link");
    links.forEach(function (link) {
      const href = link.getAttribute("href");
      if (!href) return;
      if (href === path || (path === "" && href === "index.html")) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  })();

  /* ------------------------------------------------------------------------
     3. Smooth scrolling for in-page anchors
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || href === "#" || href === "#0") {
        e.preventDefault();
        return;
      }
      const target = document.querySelector(href);
      if (!target) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      closeNav();
      const navH = nav ? nav.offsetHeight : 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - navH - 16;
      if (prefersReducedMotion) {
        window.scrollTo(0, top);
      } else {
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Scroll reveal animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const animatedEls = document.querySelectorAll("[data-animate]");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    animatedEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    animatedEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. Portfolio filtering
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll("[data-category]");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = this.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      this.classList.add("is-active");
      this.setAttribute("aria-selected", "true");

      projectCards.forEach(function (card) {
        const cats = card.getAttribute("data-category");
        if (!cats) return;
        const catList = cats.split(" ");
        const show = filter === "all" || catList.indexOf(filter) !== -1;
        if (show) {
          card.style.display = "";
          card.classList.remove("is-visible");
          // Re-trigger fade in
          requestAnimationFrame(function () {
            card.classList.add("is-visible");
          });
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    const btn = item.querySelector(".faq-item__q");
    const answer = item.querySelector(".faq-item__a");
    if (!btn || !answer) return;
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      const isOpen = item.classList.contains("is-open");
      // Close all other items
      faqItems.forEach(function (other) {
        if (other !== item) {
          other.classList.remove("is-open");
          const otherBtn = other.querySelector(".faq-item__q");
          const otherA = other.querySelector(".faq-item__a");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          if (otherA) otherA.style.maxHeight = "0";
        }
      });
      if (isOpen) {
        item.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        answer.style.maxHeight = "0";
      } else {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Back to top button
     ------------------------------------------------------------------------ */
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    function toggleBackToTop() {
      if (window.scrollY > 500) {
        backToTop.classList.add("is-visible");
      } else {
        backToTop.classList.remove("is-visible");
      }
    }
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    backToTop.addEventListener("click", function () {
      if (prefersReducedMotion) {
        window.scrollTo(0, 0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Contact form validation
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    const alertBox = contactForm.querySelector(".form-alert");
    const submitBtn = contactForm.querySelector("[type=submit]");

    function setFieldError(field, message) {
      const wrapper = field.closest(".field");
      if (!wrapper) return;
      const errorEl = wrapper.querySelector(".field__error");
      if (message) {
        wrapper.classList.add("has-error");
        if (errorEl) errorEl.textContent = message;
        field.setAttribute("aria-invalid", "true");
      } else {
        wrapper.classList.remove("has-error");
        if (errorEl) errorEl.textContent = "";
        field.removeAttribute("aria-invalid");
      }
    }

    function validateField(field) {
      const value = (field.value || "").trim();
      const type = field.getAttribute("type");
      const name = field.name;

      if (field.hasAttribute("required") && !value) {
        setFieldError(field, "This field is required.");
        return false;
      }

      if (name === "email" && value) {
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(value)) {
          setFieldError(field, "Please enter a valid email address.");
          return false;
        }
      }

      if (type === "tel" && value) {
        const phoneRe = /^[+]?[\d\s()-]{7,20}$/;
        if (!phoneRe.test(value)) {
          setFieldError(field, "Please enter a valid phone number.");
          return false;
        }
      }

      setFieldError(field, "");
      return true;
    }

    // Live validation on blur
    contactForm
      .querySelectorAll("input, select, textarea")
      .forEach(function (field) {
        field.addEventListener("blur", function () {
          validateField(field);
        });
        field.addEventListener("input", function () {
          const wrapper = field.closest(".field");
          if (wrapper && wrapper.classList.contains("has-error")) {
            validateField(field);
          }
        });
      });

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      let valid = true;
      let firstInvalid = null;

      contactForm
        .querySelectorAll("input, select, textarea")
        .forEach(function (field) {
          const ok = validateField(field);
          if (!ok && !firstInvalid) firstInvalid = field;
          if (!ok) valid = false;
        });

      if (!valid) {
        showAlert(
          "error",
          "Please fill in all required fields correctly."
        );
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // --- Frontend-ready: connect your backend here ---
      // To connect Formspree:  set the form action to your endpoint and
      // remove e.preventDefault() above, or submit via fetch():
      //
      //   fetch("https://formspree.io/f/XXXX", {
      //     method: "POST",
      //     body: new FormData(contactForm),
      //     headers: { Accept: "application/json" }
      //   }).then(...).catch(...);
      //
      // For EmailJS / Firebase / Supabase, wire up the send here.

      const originalText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      // Simulated success — replace with real submission
      setTimeout(function () {
        showAlert("success", "Thank you! Your message has been prepared. Connect a backend to complete sending.");
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }, 800);
    });

    function showAlert(type, message) {
      if (!alertBox) return;
      alertBox.className = "form-alert is-visible form-alert--" + type;
      const msgEl = alertBox.querySelector(".form-alert__msg");
      if (msgEl) {
        msgEl.textContent = message;
      } else {
        alertBox.textContent = message;
      }
      alertBox.setAttribute("role", "alert");
      alertBox.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. Prevent broken anchor links
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href="#"], a[href=""]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
    });
  });

  /* ------------------------------------------------------------------------
     10. Update FAQ max-height on window resize (recalculation)
     ------------------------------------------------------------------------ */
  let resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      faqItems.forEach(function (item) {
        if (item.classList.contains("is-open")) {
          const answer = item.querySelector(".faq-item__a");
          if (answer) {
            answer.style.maxHeight = answer.scrollHeight + "px";
          }
        }
      });
    }, 150);
  });
})();
