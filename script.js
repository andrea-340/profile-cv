document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("navbar");
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const revealItems = document.querySelectorAll(".reveal");
  const progressItems = document.querySelectorAll(".progress-item");
  const counters = document.querySelectorAll(".stat-number");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const yearNode = document.getElementById("current-year");

  if (yearNode) {
    yearNode.textContent = new Date().getFullYear();
  }

  function closeMenu() {
    if (!toggle || !menu) {
      return;
    }

    toggle.classList.remove("active");
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("active");
  }

  function updateActiveLink() {
    const scrollPoint = window.scrollY + 140;
    let currentId = sections[0]?.id || "";

    sections.forEach((section) => {
      if (scrollPoint >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isActive);
    });
  }

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.classList.toggle("active");
      toggle.setAttribute("aria-expanded", String(isOpen));
      menu.classList.toggle("active", isOpen);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) {
      closeMenu();
    }
  });

  window.addEventListener("scroll", () => {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 12);
    }
    updateActiveLink();
  });

  if (reducedMotion) {
    revealItems.forEach((item) => item.classList.add("visible"));
    progressItems.forEach((item) => {
      const bar = item.querySelector(".progress-bar");
      const level = item.getAttribute("data-level");
      if (bar && level) {
        bar.style.width = `${level}%`;
      }
    });
    counters.forEach((counter) => {
      const target = counter.getAttribute("data-target");
      if (target) {
        counter.textContent = target;
      }
    });
    updateActiveLink();
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));

  const progressObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const level = entry.target.getAttribute("data-level");
        const bar = entry.target.querySelector(".progress-bar");

        if (bar && level) {
          bar.style.width = `${level}%`;
        }

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );

  progressItems.forEach((item) => progressObserver.observe(item));

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const target = Number(entry.target.getAttribute("data-target"));
        const duration = 900;
        const startTime = performance.now();

        function updateCounter(currentTime) {
          const progress = Math.min((currentTime - startTime) / duration, 1);
          const value = Math.floor(progress * target);
          entry.target.textContent = String(value);

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            entry.target.textContent = String(target);
          }
        }

        requestAnimationFrame(updateCounter);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.55 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));

  updateActiveLink();
});
