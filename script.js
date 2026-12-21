const $ = (s, r = document) => r.querySelector(s);

const menu = $(".menu");
const nav = $(".nav");

if (menu && nav) {
  const closeMenu = () => {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
  };

  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });

  // Close after selecting a navigation link.
  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  // Close when Escape is pressed.
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  // Close when clicking outside the navigation.
  document.addEventListener("click", event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) {
      closeMenu();
    }
  });
}

const year = $("#year");
if (year) year.textContent = new Date().getFullYear();

const form = $("#projectForm");

if (form) {
  const msg = $(".msg");
  const wanted = new URLSearchParams(location.search).get("service");
  const sel = form.elements.service;

  if (sel && wanted && [...sel.options].some(o => o.text === wanted)) {
    sel.value = wanted;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const bad = [...form.querySelectorAll("[required]")].find(field =>
      !field.value.trim() ||
      (field.type === "email" && !field.checkValidity())
    );

    form.querySelectorAll("[aria-invalid]").forEach(field => {
      field.removeAttribute("aria-invalid");
    });

    if (bad) {
      bad.setAttribute("aria-invalid", "true");

      if (msg) {
        const label = bad.closest("label");
        msg.textContent = "Please complete: " +
          (label ? label.firstChild.textContent.trim() : bad.name) + ".";
      }

      bad.focus();
      return;
    }

    const data = new FormData(form);

    const body =
      `Name: ${data.get("name")}\n` +
      `Email: ${data.get("email")}\n` +
      `Service: ${data.get("service")}\n\n` +
      `Project details:\n${data.get("message")}`;

    if (msg) {
      msg.textContent =
        "Opening your email app. If nothing opens, email manyegaassignments@gmail.com directly.";
    }

    location.href =
      `mailto:manyegaassignments@gmail.com?subject=${encodeURIComponent("Project enquiry: " + data.get("service"))}&body=${encodeURIComponent(body)}`;
  });
}
