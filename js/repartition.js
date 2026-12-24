// L'anneau qui montre la part de chaque monnaie dans le portefeuille.
const COULEURS = ["#3d7bff", "#f5a623", "#22c58b", "#ec4899", "#a855f7", "#22d3ee", "#ff6b4a", "#8590b3"];
const TOUR = 2 * Math.PI * 40; // la longueur d'un cercle de rayon 40

// Additionne les achats d'une même monnaie. Après 7 monnaies : "Autres".
function calculerParts() {
  const totaux = {};
  let total = 0;
  achats.forEach(function (a) {
    const valeur = valeurAchat(a);
    totaux[a.code] = (totaux[a.code] || 0) + valeur;
    total += valeur;
  });
  const parts = Object.keys(totaux).map(function (code) {
    return { nom: code, part: total > 0 ? totaux[code] / total : 0 };
  }).sort(function (a, b) { return b.part - a.part; });

  if (parts.length > 8) {
    const reste = parts.splice(7).reduce(function (s, p) { return s + p.part; }, 0);
    parts.push({ nom: "Autres", part: reste });
  }
  return parts;
}

function afficherRepartition() {
  const zone = $("repartition");
  zone.hidden = achats.length === 0;
  const parts = calculerParts();
  let debut = 0;
  let cercles = "";
  let legende = "";
  parts.forEach(function (p, i) {
    const couleur = COULEURS[i];
    cercles += '<circle r="40" cx="60" cy="60" fill="none" stroke-width="18" stroke="' + couleur +
      '" stroke-dasharray="' + p.part * TOUR + " " + TOUR + '" stroke-dashoffset="' + -debut * TOUR + '"/>';
    legende += '<li><i style="background:' + couleur + '"></i>' + p.nom + " " + (p.part * 100).toFixed(1).replace(".", ",") + " %</li>";
    debut += p.part;
  });
  const html = '<svg viewBox="0 0 120 120" role="img" aria-label="Répartition du portefeuille"><g transform="rotate(-90 60 60)">' +
    cercles + "</g></svg><ul>" + legende + "</ul>";
  if (zone.dataset.html !== html) {
    zone.dataset.html = html;
    zone.innerHTML = html;
  }
}

ajouterModule({ afficher: afficherRepartition });
