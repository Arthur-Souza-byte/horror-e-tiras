/* =========================================================
   HORROR E TIRAS — interações
   ========================================================= */

(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- ano no rodapé ---------- */
  const yearEl = document.getElementById("ano");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- menu mobile ---------- */
  const nav = document.getElementById("nav");
  const navToggle = document.querySelector(".nav-toggle");

  const closeMenu = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("menu-open");
  };

  if (nav && navToggle) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeMenu();
      } else {
        nav.classList.add("is-open");
        navToggle.setAttribute("aria-expanded", "true");
        navToggle.setAttribute("aria-label", "Fechar menu");
        document.body.classList.add("menu-open");
      }
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* ---------- filtros do catálogo ---------- */
  const filters = Array.from(document.querySelectorAll(".filter"));
  const books = Array.from(document.querySelectorAll(".book"));

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filters.forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      books.forEach((book) => {
        const genres = (book.dataset.genre || "").split(/\s+/);
        const show = filter === "todos" || genres.includes(filter);
        book.classList.toggle("is-hidden", !show);
        if (show) book.classList.add("is-visible");
      });
    });
  });

  /* ---------- revelação ao rolar ---------- */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  /* ---------- modo noturno ---------- */
  const themeToggle = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    const night = theme === "night";

    if (night) {
      document.documentElement.setAttribute("data-theme", "night");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(night));
      themeToggle.setAttribute(
        "aria-label",
        night ? "Ativar modo diurno" : "Ativar modo noturno"
      );
      themeToggle.title = night ? "Ativar modo diurno" : "Ativar modo noturno";

      const label = themeToggle.querySelector(".theme-toggle__label");
      if (label) label.textContent = night ? "diurno" : "noturno";
    }

    if (themeMeta) themeMeta.content = night ? "#1b0b2e" : "#f7f1df";

    try {
      localStorage.setItem("horrorTirasTheme", theme);
    } catch (error) { /* localStorage indisponível */ }
  };

  if (themeToggle) {
    applyTheme(
      document.documentElement.getAttribute("data-theme") === "night" ? "night" : "light"
    );

    themeToggle.addEventListener("click", () => {
      const isNight = document.documentElement.getAttribute("data-theme") === "night";
      applyTheme(isNight ? "light" : "night");
    });
  }

  /* ---------- paralaxe do disco ---------- */
  const hero = document.querySelector(".hero");
  const parallaxEl = document.querySelector("[data-parallax]");

  if (hero && parallaxEl && finePointer && !prefersReduced) {
    const strength = Number(parallaxEl.dataset.parallax) || 16;

    hero.addEventListener("mousemove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      parallaxEl.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
    });

    hero.addEventListener("mouseleave", () => {
      parallaxEl.style.transform = "";
    });
  }

  /* ---------- navegação ativa conforme a seção ---------- */
  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle("is-current", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- validação e retorno dos formulários ---------- */
  const setInvalid = (field, invalid) => {
    if (!field) return;
    if (invalid) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  };

  const clearInvalidOnInput = (form) => {
    form.querySelectorAll("input, textarea, select").forEach((field) => {
      const eventName = field.tagName === "SELECT" ? "change" : "input";
      field.addEventListener(eventName, () => setInvalid(field, false));
    });
  };

  const validateEmail = (field) => {
    if (!field) return false;
    const value = field.value.trim();
    return value.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  };

  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("form-status");

  if (contactForm && contactStatus) {
    clearInvalidOnInput(contactForm);

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = contactForm.querySelector("#nome");
      const email = contactForm.querySelector("#email");
      const message = contactForm.querySelector("#mensagem");

      const nameOk = Boolean(name.value.trim());
      const emailOk = validateEmail(email);
      const messageOk = Boolean(message.value.trim());

      setInvalid(name, !nameOk);
      setInvalid(email, !emailOk);
      setInvalid(message, !messageOk);

      contactStatus.classList.remove("is-error");

      if (!nameOk || !emailOk || !messageOk) {
        contactStatus.textContent = "Faltou pouco: confira os campos destacados e tente de novo.";
        contactStatus.classList.add("is-error");
        (!nameOk ? name : !emailOk ? email : message).focus();
        return;
      }

      contactStatus.textContent = "Mensagem enviada! Obrigado por escrever — respondemos em breve. ✶";
      contactForm.reset();
    });
  }

  const clubForm = document.getElementById("club-form");
  const clubStatus = document.getElementById("club-status");

  if (clubForm && clubStatus) {
    const clubEmail = clubForm.querySelector("#clube-email");
    clearInvalidOnInput(clubForm);

    clubForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateEmail(clubEmail)) {
        setInvalid(clubEmail, true);
        clubStatus.textContent = "Digite um e-mail válido para entrar no clube.";
        clubStatus.classList.add("is-error");
        clubEmail.focus();
        return;
      }

      setInvalid(clubEmail, false);
      clubStatus.classList.remove("is-error");
      clubStatus.textContent = "Bem-vindo ao Clube dos Insones. Boa leitura — e bons pesadelos. ✶";
      clubForm.reset();
    });
  }
})();
