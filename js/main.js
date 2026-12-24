const APPS_SCRIPT_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxIaWuWSVAdFynozwRWtRkCHFoJqJgJiH3g83KpQr0hqdugAh5c_jIyjnJc9vt3ktiK/exec";

const modal = document.getElementById("diagnostic-modal");
const openButtons = document.querySelectorAll("[data-open-diagnostic]");
const closeButton = document.getElementById("close-modal");
const form = document.getElementById("diagnostic-form");
const statusEl = document.getElementById("form-status");

function openModal() {
  modal.classList.add("open");
  document.getElementById("nombre").focus();
}

function closeModal() {
  modal.classList.remove("open");
  statusEl.textContent = "";
}

openButtons.forEach((btn) => btn.addEventListener("click", openModal));
closeButton.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const honeyPot = form.elements.website_url.value.trim();
  if (honeyPot) return;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  statusEl.textContent = "Enviando solicitud...";

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  payload.fecha_iso = new Date().toISOString();

  try {
    if (!APPS_SCRIPT_WEB_APP_URL || APPS_SCRIPT_WEB_APP_URL.startsWith("PEGA_AQUI")) {
      throw new Error("URL de Apps Script no configurada");
    }

    await fetch(APPS_SCRIPT_WEB_APP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    statusEl.textContent = "¡Listo! Tu solicitud fue registrada y enviada a konnectavzla@gmail.com.";
    form.reset();
  } catch (error) {
    statusEl.textContent =
      "No se pudo conectar con el servidor de formulario todavía. Puedes escribirnos a konnectavzla@gmail.com.";
  } finally {
    submitBtn.disabled = false;
  }
});
