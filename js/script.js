"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const heroImage = document.querySelector("#hero-image");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Keep the composition intact if a local image cannot be loaded.
  document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      image.style.opacity = "0";
      const fallback = image.closest(".hero-media, .sport-card, .featured-media, .gallery-item");
      if (fallback) fallback.classList.add("image-fallback");
    });
  });

  // Fixed navigation styling and mobile menu state.
  const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const closeMenu = () => {
    menuToggle.classList.remove("active");
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Відкрити меню");
    document.body.classList.remove("menu-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.classList.toggle("active");
    mainNav.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Закрити меню" : "Відкрити меню");
    document.body.classList.toggle("menu-open", isOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  // Reveal elements and highlight the current navigation section.
  const revealItems = document.querySelectorAll(".reveal");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealItems.forEach((item) => sectionObserver.observe(item));

  const observedSections = document.querySelectorAll("main section[id]");
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  observedSections.forEach((section) => navObserver.observe(section));

  // Light parallax is disabled for users who prefer reduced motion.
  if (!reduceMotion) {
    let ticking = false;
    const applyParallax = () => {
      const offset = Math.min(window.scrollY * 0.16, 120);
      heroImage.style.transform = `translateY(${offset}px) scale(1.02)`;
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(applyParallax);
        ticking = true;
      }
    }, { passive: true });
  }

  // Animated counters start only once the statistics section becomes visible.
  const counters = document.querySelectorAll(".counter");
  let countersStarted = false;
  const statsSection = document.querySelector(".stats");
  const animateCounter = (counter) => {
    const target = Number(counter.dataset.target);
    const duration = reduceMotion ? 0 : 1600;
    const startTime = performance.now();
    const step = (now) => {
      const progress = duration === 0 ? 1 : Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = String(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !countersStarted) {
      countersStarted = true;
      counters.forEach(animateCounter);
    }
  }, { threshold: 0.35 });
  counterObserver.observe(statsSection);

  // Accessible lightbox with keyboard close and focus return.
  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = document.querySelector(".lightbox-image");
  const lightboxClose = document.querySelector(".lightbox-close");
  let previousFocus = null;

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    lightboxImage.src = "";
    if (previousFocus) previousFocus.focus();
  };

  document.querySelectorAll("[data-lightbox]").forEach((item) => {
    item.addEventListener("click", () => {
      previousFocus = item;
      const image = item.querySelector("img");
      lightboxImage.src = item.dataset.lightbox;
      lightboxImage.alt = image ? image.alt : "Перегляд спортивної фотографії";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      lightboxClose.focus();
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });
});
