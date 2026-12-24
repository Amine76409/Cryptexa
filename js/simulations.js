// Les calculs des simulations (sans toucher à la page).

// Un seul achat : on compare le prix du début et le prix actuel.
function simulerAchat(montant, prixDebut, prixFin) {
  const valeur = montant / prixDebut * prixFin;
  return { investi: montant, valeur: valeur, gain: valeur - montant, pourcent: (prixFin / prixDebut - 1) * 100 };
}

// Le même montant tous les mois. points = un point par mois.
function simulerMensuel(montant, points, prixFin) {
  let quantite = 0;
  let investi = 0;
  const etapes = [];
  for (let i = 0; i < points.length; i++) {
    quantite += montant / points[i].ouverture;
    investi += montant;
    // La valeur à la fin du mois (ou maintenant pour le dernier)
    const prixDuMois = i === points.length - 1 ? prixFin : points[i].prix;
    etapes.push({ heure: points[i].heure, investi: investi, valeur: quantite * prixDuMois });
  }
  const valeur = quantite * prixFin;
  return {
    investi: investi, valeur: valeur, gain: valeur - investi,
    pourcent: investi > 0 ? (valeur / investi - 1) * 100 : 0, etapes: etapes
  };
}
