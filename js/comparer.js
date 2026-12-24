// Compare deux monnaies : on montre la variation en % depuis le début.
let monnaieComparee = "";
let pointsCompares = [];
let demandeComparaison = 0;

function enPourcents(points) {
  return points.map(function (p) {
    return { heure: p.heure, valeur: (p.prix / points[0].prix - 1) * 100 };
  });
}

async function chargerComparaison() {
  demandeComparaison++;
  const maDemande = demandeComparaison;
  pointsCompares = [];
  if (monnaieComparee === "") {
    redessiner();
    return;
  }
  const periode = PERIODES[periodeGraphique];
  try {
    const points = await chargerHistorique(symbolePour(monnaieComparee, devise), periode.intervalle, periode.limite);
    if (maDemande === demandeComparaison) {
      pointsCompares = points;
      redessiner();
    }
  } catch (erreur) {
    $("info-graphique").textContent = "Comparaison indisponible pour l'instant.";
  }
}

function dessinerComparaison() {
  dessinerCourbes($("canvas-graphique"), [
    { nom: monnaieGraphique, couleur: "#22d3ee", points: enPourcents(pointsGraphique) },
    { nom: monnaieComparee, couleur: "#f5a623", points: enPourcents(pointsCompares) }
  ], formaterVariation);
}

ajouterModule({
  demarrer: function () {
    for (let i = 0; i < MONNAIES.length; i++) {
      $("comparer").add(new Option(MONNAIES[i].nom, MONNAIES[i].code));
    }
    $("comparer").onchange = function () {
      monnaieComparee = $("comparer").value;
      chargerComparaison();
    };
  },
  graphique: function () {
    if (monnaieComparee !== "") {
      chargerComparaison();
    }
  }
});
