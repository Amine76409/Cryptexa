// Les calculs des simulations (sans toucher à la page).

// Un seul achat : on compare le prix du début et le prix actuel.
function simulerAchat(montant, prixDebut, prixFin) {
  const valeur = montant / prixDebut * prixFin;
  return { investi: montant, valeur: valeur, gain: valeur - montant, pourcent: (prixFin / prixDebut - 1) * 100 };
}
