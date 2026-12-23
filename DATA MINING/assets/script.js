(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var header = document.getElementById("site-header");
  var toggle = header ? header.querySelector(".nav-toggle") : null;
  var nav = document.getElementById("primary-nav");

  function closeNav() {
    if (!header || !toggle) return;
    header.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (header && toggle && nav) {
    toggle.addEventListener("click", function () {
      var isOpen = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!header.classList.contains("nav-open")) return;
      if (!header.contains(event.target)) closeNav();
    });

    var desktopQuery = window.matchMedia("(min-width: 1081px)");
    var handleDesktop = function (event) {
      if (event.matches) closeNav();
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", handleDesktop);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleDesktop);
    }
  }

  if (header) {
    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  var dialog = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var openers = document.querySelectorAll("[data-lightbox]");

  if (dialog && lightboxImg && lightboxCaption && lightboxClose) {
    openers.forEach(function (opener) {
      opener.addEventListener("click", function () {
        lightboxImg.src = opener.getAttribute("data-lightbox");
        lightboxImg.alt = opener.getAttribute("data-caption") || "Tangkapan layar laporan";
        lightboxCaption.textContent = opener.getAttribute("data-caption") || "";
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      });
    });

    lightboxImg.addEventListener("error", function () {
      if (lightboxImg.getAttribute("src")) {
        lightboxCaption.textContent = "Gambar gagal dimuat. Muat ulang halaman lalu coba lagi.";
      }
    });

    lightboxClose.addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", function () {
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = "";
    });
  }

  var showcase = document.getElementById("showcase");
  if (showcase) {
    var slides = Array.prototype.slice.call(showcase.querySelectorAll(".slide"));
    var caption = document.getElementById("showcase-caption");
    var currentEl = document.getElementById("slide-current");
    var totalEl = document.getElementById("slide-total");
    var prevBtn = document.getElementById("slide-prev");
    var nextBtn = document.getElementById("slide-next");
    var current = Math.max(slides.findIndex(function (slide) {
      return slide.classList.contains("is-active");
    }), 0);

    function pad(value) {
      return value < 10 ? "0" + value : String(value);
    }

    function showSlide(index) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      if (currentEl) currentEl.textContent = pad(current + 1);
      if (totalEl) totalEl.textContent = pad(slides.length);
      if (caption) {
        caption.textContent = slides[current].getAttribute("data-caption") || "";
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        showSlide(current - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        showSlide(current + 1);
      });
    }
    showSlide(current);
  }

  var chartTip = document.createElement("div");
  chartTip.className = "chart-tip";
  chartTip.setAttribute("aria-hidden", "true");
  document.body.appendChild(chartTip);

  var tipTargets = document.querySelectorAll("[data-tip]");

  function showTip(target) {
    var rect = target.getBoundingClientRect();
    chartTip.textContent = target.getAttribute("data-tip");
    chartTip.style.left = rect.left + rect.width / 2 + "px";
    chartTip.style.top = rect.top + rect.height / 2 + "px";
    chartTip.classList.add("is-visible");
  }

  function hideTip() {
    chartTip.classList.remove("is-visible");
  }

  tipTargets.forEach(function (target) {
    target.addEventListener("mouseenter", function () {
      showTip(target);
    });
    target.addEventListener("mouseleave", hideTip);
    target.addEventListener("focus", function () {
      showTip(target);
    });
    target.addEventListener("blur", hideTip);
  });

  window.addEventListener("scroll", hideTip, { passive: true });
  window.addEventListener("resize", hideTip);

  var revealItems = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || typeof IntersectionObserver === "undefined") {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var trackedSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var isActive = id !== null && link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if (trackedSections.length) {
    var ticking = false;

    var updateActive = function () {
      ticking = false;
      var offset = (header ? header.offsetHeight : 0) + 160;
      var currentSection = null;
      trackedSections.forEach(function (section) {
        var top = section.getBoundingClientRect().top + window.scrollY;
        if (top <= window.scrollY + offset) currentSection = section;
      });
      setActive(currentSection ? currentSection.id : null);
    };

    var requestActiveUpdate = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActive);
    };

    window.addEventListener("scroll", requestActiveUpdate, { passive: true });
    window.addEventListener("resize", requestActiveUpdate);
    window.addEventListener("hashchange", requestActiveUpdate);
    updateActive();
  }
})();
