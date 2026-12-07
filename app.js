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
    status.textContent = "Đã sao chép email.";
  } catch {
    status.textContent = "Bạn có thể sao chép địa chỉ ở dòng email phía trên.";
  }
});
