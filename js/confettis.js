// Une pluie de confettis, faite seulement avec du CSS.
function lancerConfettis() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const zone = document.createElement("div");
  zone.className = "confettis";
  zone.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 70; i++) {
    const c = document.createElement("i");
    c.style.left = Math.random() * 100 + "%";
    c.style.background = COULEURS[i % COULEURS.length];
    c.style.animationDelay = Math.random() * 0.8 + "s";
    c.style.animationDuration = 2 + Math.random() * 1.5 + "s";
    zone.appendChild(c);
  }
  document.body.appendChild(zone);
  setTimeout(function () { zone.remove(); }, 4500);
}
