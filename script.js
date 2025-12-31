const year = document.getElementById("year");
year.textContent = new Date().getFullYear();

const burger = document.getElementById("burger");
const nav = document.querySelector(".nav");

burger.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(isOpen));
});

// WhatsApp (format international sans +)
const WHATSAPP_NUMBER = "33782048308";
const defaultMsg =
  "Salut Etienne ! J’ai besoin d’un site (vitrine / e-commerce). On peut en parler ?";

const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(defaultMsg)}`;

const whatsappBtn = document.getElementById("whatsappBtn");
const whatsappLink = document.getElementById("whatsappLink");
if (whatsappBtn) whatsappBtn.href = waUrl;
if (whatsappLink) whatsappLink.href = waUrl;

// Formulaire: ouverture mailto (simple, sans backend pour l’instant)
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "Envoi en cours…";

  const data = new FormData(form);

  const payload = {
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim(),
    message: String(data.get("message") || "").trim(),
    turnstileToken: String(data.get("cf-turnstile-response") || "").trim(),
  };

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const out = await res.json().catch(() => ({}));

    if (!res.ok) {
      statusEl.textContent = out?.error || "Erreur lors de l’envoi. Réessaie ou contacte-moi via WhatsApp.";
      return;
    }

    statusEl.textContent = "Message envoyé ✅ Je te réponds rapidement.";
    form.reset();
  } catch {
    statusEl.textContent = "Impossible de joindre le serveur. Réessaie dans 1 minute.";
  }
});

