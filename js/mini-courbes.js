// Une petite courbe des dernières 24 heures sur chaque ligne du marché.
const LARGEUR_MINI = 110;
const HAUTEUR_MINI = 32;

function creerMiniCourbe(points) {
  const valeurs = points.map(function (p) { return p.prix; });
  const mini = Math.min(...valeurs);
  const ecart = Math.max(...valeurs) - mini || 1;
  const texte = valeurs.map(function (v, i) {
    const x = i / (valeurs.length - 1) * LARGEUR_MINI;
    const y = HAUTEUR_MINI - 3 - (v - mini) / ecart * (HAUTEUR_MINI - 6);
    return x.toFixed(1) + "," + y.toFixed(1);
  }).join(" ");

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 " + LARGEUR_MINI + " " + HAUTEUR_MINI);
  svg.setAttribute("class", valeurs[valeurs.length - 1] >= valeurs[0] ? "mini monte-24h" : "mini baisse-24h");
  svg.setAttribute("aria-hidden", "true");
  const ligne = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  ligne.setAttribute("points", texte);
  svg.appendChild(ligne);
  return svg;
}

// Une demande à la fois, pour ne pas surcharger Binance.
async function chargerMiniCourbes() {
  for (let i = 0; i < MONNAIES.length; i++) {
    const code = MONNAIES[i].code;
    try {
      const points = await chargerHistorique(code + "USDT", "1h", 24);
      if (points.length > 1) {
        lignesMarche[code].tendance.replaceChildren(creerMiniCourbe(points));
      }
    } catch (erreur) {
      // Pas de courbe pour cette monnaie : le reste du tableau marche.
    }
  }
}

ajouterModule({
  demarrer: function () {
    for (let i = 0; i < MONNAIES.length; i++) {
      const cases = lignesMarche[MONNAIES[i].code];
      cases.tendance = document.createElement("td");
      cases.ligne.insertBefore(cases.tendance, cases.ligne.lastElementChild);
    }
    chargerMiniCourbes();
    setInterval(chargerMiniCourbes, 10 * 60 * 1000);
  }
});
