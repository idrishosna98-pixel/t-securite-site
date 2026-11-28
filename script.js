/* ====================================================================
   T-Sécurité — Script principal
   - Menu mobile
   - Header qui change d'apparence au scroll
   - Animations d'apparition au scroll (Intersection Observer)
   - Validation du formulaire de contact + envoi via mailto
   ==================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initMobileMenu();
  initScrollReveal();
  initContactForm();
  initFooterYear();
  initFormTimer();
});

/* ---------- Header : fond opaque après un léger scroll ---------- */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const toggleHeader = () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  };

  toggleHeader();
  window.addEventListener("scroll", toggleHeader, { passive: true });
}

/* ---------- Menu mobile ---------- */
function initMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Ferme le menu quand on clique sur un lien (navigation vers une section)
  nav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

/* ---------- Animations d'apparition au scroll ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  // Si le navigateur ne supporte pas IntersectionObserver, on affiche tout directement
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------- Formulaire de contact : validation + envoi via mailto ---------- */
function initContactForm() {
  const form = document.getElementById("quote-form");
  if (!form) return;

  const note = document.getElementById("form-note");
  const destinationEmail = "idrishosna98@gmail.com";

  const fields = {
    name: form.querySelector("#name"),
    phone: form.querySelector("#phone"),
    email: form.querySelector("#email"),
    projectType: form.querySelector("#project-type"),
    message: form.querySelector("#message"),
  };

  const showError = (input, message) => {
    const row = input.closest(".form-row");
    const errorEl = form.querySelector(`[data-error-for="${input.name}"]`);
    if (row) row.classList.toggle("has-error", Boolean(message));
    if (errorEl) errorEl.textContent = message || "";
  };

  const validate = () => {
    let isValid = true;

    if (!fields.name.value.trim()) {
      showError(fields.name, "Merci d'indiquer votre nom.");
      isValid = false;
    } else {
      showError(fields.name, "");
    }

    const phoneDigits = fields.phone.value.replace(/[^0-9+]/g, "");
    if (phoneDigits.length < 8) {
      showError(fields.phone, "Numéro de téléphone incomplet.");
      isValid = false;
    } else {
      showError(fields.phone, "");
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(fields.email.value.trim())) {
      showError(fields.email, "Adresse email invalide.");
      isValid = false;
    } else {
      showError(fields.email, "");
    }

    if (!fields.projectType.value) {
      showError(fields.projectType, "Merci de choisir un type de projet.");
      isValid = false;
    } else {
      showError(fields.projectType, "");
    }

    if (!fields.message.value.trim()) {
      showError(fields.message, "Merci de décrire votre projet.");
      isValid = false;
    } else {
      showError(fields.message, "");
    }

    return isValid;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validate()) {
      note.textContent = "Merci de corriger les champs indiqués en rouge.";
      note.classList.add("is-error");
      return;
    }

    note.classList.remove("is-error");
    note.textContent = "Envoi en cours…";

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    // Envoi au script serveur contact.php, qui m'écrit un email
    fetch("contact.php", { method: "POST", body: new FormData(form) })
      .then((response) =>
        response.json().catch(() => ({ ok: false, message: "" }))
      )
      .then((result) => {
        if (result.ok) {
          note.textContent = result.message;
          form.reset();
          stampFormTimer(form);
        } else {
          showSendError(result.message);
        }
      })
      .catch(() => showSendError(""))
      .finally(() => {
        submitBtn.disabled = false;
      });
  });

  // Message d'erreur d'envoi, avec les moyens de contact directs en secours
  function showSendError(serverMessage) {
    note.classList.add("is-error");
    note.textContent =
      (serverMessage || "L'envoi a échoué.") +
      " Vous pouvez aussi m'appeler au 06 41 89 29 62 ou écrire à " +
      destinationEmail + ".";
  }
}

/* ---------- Année courante dans le footer ---------- */
function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- Horodatage anti-spam : durée minimale de remplissage ---------- */
function stampFormTimer(form) {
  const input = (form || document).querySelector("#form_started");
  if (input) input.value = String(Math.floor(Date.now() / 1000));
}

function initFormTimer() {
  stampFormTimer(document.getElementById("quote-form") || document);
}
