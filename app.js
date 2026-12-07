const scene = document.querySelector(".installation");
const stage = scene.querySelector(".stage");
const interactive = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

function resetPortrait() {
  stage.style.removeProperty("--rx");
  stage.style.removeProperty("--ry");
}

scene.addEventListener("pointermove", (event) => {
  if (!interactive.matches) return;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  stage.style.setProperty("--rx", (5 - y * 14) + "deg");
  stage.style.setProperty("--ry", (-13 + x * 22) + "deg");
});
scene.addEventListener("pointerleave", resetPortrait);
interactive.addEventListener("change", resetPortrait);

const slides = [...stage.querySelectorAll(".portrait")];
const controls = scene.querySelector(".photo-controls");
const count = controls.querySelector(".photo-count");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let selected = 0;
let gesture = null;
let language = "vi";
let emailFeedback = null;
const languageSwitch = document.querySelector(".language-switch");
const languageButtons = languageSwitch.querySelectorAll("[data-language]");
const languageKey = "portfolio-language";
const translatedAttributes = ["aria-label", "alt", "content"];

function translate(key) {
  return portfolioTranslations[key][language];
}

function updatePhotoCount() {
  count.textContent = translate("photoCount")
    .replace("{current}", selected + 1)
    .replace("{total}", slides.length);
}

function setLanguage(nextLanguage) {
  language = nextLanguage === "en" ? "en" : "vi";
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = translate(element.dataset.i18n);
  }
  for (const attribute of translatedAttributes) {
    const marker = "data-i18n-" + attribute;
    for (const element of document.querySelectorAll("[" + marker + "]")) {
      element.setAttribute(attribute, translate(element.getAttribute(marker)));
    }
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }
  updatePhotoCount();
  if (emailFeedback) document.querySelector("#status").textContent = translate(emailFeedback);
}

try {
  language = localStorage.getItem(languageKey);
} catch {
  // The switch still works when storage is unavailable.
}
setLanguage(language);
languageSwitch.hidden = false;
for (const button of languageButtons) {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.language);
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // The current page retains its language.
    }
  });
}

function changePhoto(step) {
  const previous = slides[selected];
  selected = (selected + step + slides.length) % slides.length;
  const current = slides[selected];
  // Rapid input starts a fresh transition from the last selected card.
  for (const card of slides) {
    for (const animation of card.getAnimations()) animation.cancel();
    card.hidden = card !== current;
    card.setAttribute("aria-hidden", String(card !== current));
  }
  updatePhotoCount();
  if (reducedMotion.matches) return;

  previous.hidden = false;
  const exit = previous.animate([
    { transform: "translateZ(22px)", opacity: 1 },
    { transform: `translateX(${-step * 13}%) translateZ(4px) rotateY(${-step * 85}deg)`, opacity: 0 }
  ], { duration: 240, easing: "ease-in", fill: "forwards" });
  exit.onfinish = () => {
    if (previous !== slides[selected]) previous.hidden = true;
    exit.cancel();
  };
  current.animate([
    { transform: `translateX(${step * 15}%) translateZ(5px) rotateY(${step * 82}deg)`, opacity: 0 },
    { transform: "translateZ(22px)", opacity: 1 }
  ], {duration: 440, easing: "cubic-bezier(.2,.7,.2,1)"});
}

controls.hidden = false;
for (const button of controls.querySelectorAll("button")) {
  button.addEventListener("click", () => changePhoto(Number(button.dataset.step)));
}
scene.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  changePhoto(event.key === "ArrowRight" ? 1 : -1);
});
stage.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener("pointerup", (event) => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = null;
  if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    changePhoto(dx < 0 ? 1 : -1);
  }
});
stage.addEventListener("lostpointercapture", () => { gesture = null; });

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrive");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll(".feature, .case, .profile").forEach(item => observer.observe(item));
}

document.querySelector("#copy-email").addEventListener("click", async () => {
  const address = "anhhnk8cpascal@gmail.com";
  const status = document.querySelector("#status");
  try {
    await navigator.clipboard.writeText(address);
    emailFeedback = "emailCopied";
  } catch {
    emailFeedback = "emailFallback";
  }
  status.textContent = translate(emailFeedback);
});
