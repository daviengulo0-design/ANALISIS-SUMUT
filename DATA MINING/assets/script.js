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
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".primary-nav a[href^='#']"));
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
      var offset = (header ? header.offsetHeight : 0) + 140;
      var current = null;
      trackedSections.forEach(function (section) {
        var top = section.getBoundingClientRect().top + window.scrollY;
        if (top <= window.scrollY + offset) current = section;
      });
      setActive(current ? current.id : null);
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
