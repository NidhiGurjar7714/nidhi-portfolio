(function () {
  document.documentElement.classList.add("js");

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  const photo = document.querySelector("#profile-photo");
  const fallback = document.querySelector("#profile-fallback");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showPhoto() {
    if (!photo || photo.naturalWidth === 0) return;
    photo.hidden = false;
    if (fallback) fallback.hidden = true;
  }

  function showFallback() {
    if (photo) photo.hidden = true;
    if (fallback) fallback.hidden = false;
  }

  if (photo) {
    photo.addEventListener("load", showPhoto);
    photo.addEventListener("error", showFallback);
    if (photo.complete) {
      if (photo.naturalWidth > 0) showPhoto();
      else showFallback();
    }
  }

  function closeMenu() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    nav.classList.remove("is-open");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      if (open) closeMenu();
      else {
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close menu");
        nav.classList.add("is-open");
      }
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      const id = anchor.getAttribute("href");
      const target = id && document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", id);
    });
  });

  function setActiveLink() {
    const offset = 96;
    let current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top - offset <= 0) current = section;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", Boolean(current) && link.getAttribute("href") === "#" + current.id);
    });
  }

  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  const reveals = Array.from(document.querySelectorAll(".reveal"));
  function revealIfVisible(el) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add("is-in");
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "80px 0px 80px 0px" });
    reveals.forEach(function (el) {
      revealIfVisible(el);
      if (!el.classList.contains("is-in")) observer.observe(el);
    });
  }
})();
