// La carte de chaleur : vert = ça monte, rouge = ça baisse.
const casesCarte = {};

function couleurChaleur(variation) {
  // On mélange un gris-bleu avec du vert ou du rouge.
  // 6 % ou plus = couleur la plus forte
  const force = 0.25 + Math.min(Math.abs(variation) / 6, 1) * 0.75;
  const gris = [44, 54, 84];
  const vive = variation >= 0 ? [12, 122, 80] : [184, 32, 62];
  const melange = gris.map(function (g, i) {
    return Math.round(g + (vive[i] - g) * force);
  });
  return "rgb(" + melange.join(", ") + ")";
}

ajouterModule({
  demarrer: function () {
    for (let i = 0; i < MONNAIES.length; i++) {
      const code = MONNAIES[i].code;
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.title = MONNAIES[i].nom;
      bouton.innerHTML = "<b></b><span></span>";
      bouton.querySelector("b").textContent = code;
      bouton.onclick = function () {
        changerGraphique(code);
        $("graphique").scrollIntoView({ block: "center" });
      };
      $("cases-carte").appendChild(bouton);
      casesCarte[code] = bouton;
    }
  },

  afficher: function () {
    for (const code in casesCarte) {
      const info = prix[code + "USDT"];
      if (!info) {
        continue;
      }
      const bouton = casesCarte[code];
      ecrire(bouton.querySelector("span"), formaterVariation(info.variation));
      bouton.style.backgroundColor = couleurChaleur(info.variation);
      // La racine cubique évite que Bitcoin prenne toute la place.
      bouton.style.flexGrow = Math.max(1, Math.round(Math.cbrt(info.volume / 1e6)));
    }
  }
});
