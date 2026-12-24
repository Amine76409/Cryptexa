// Les alertes de prix, gardées dans le navigateur.
// Une alerte : { code, sens: "dessus" ou "dessous", prix, devise }
let alertes = lireReglage("alertes", []);
if (!Array.isArray(alertes)) {
  alertes = [];
}

function alerteAtteinte(alerte, prixActuel) {
  return alerte.sens === "dessus" ? prixActuel >= alerte.prix : prixActuel <= alerte.prix;
}

function texteAlerte(a) {
  return nomMonnaie(a.code) + (a.sens === "dessus" ? " au-dessus de " : " en dessous de ") +
    formaterNombre(a.prix) + " " + a.devise;
}

function garderAlertes() {
  garderReglage("alertes", alertes);
  $("liste-alertes").replaceChildren(...alertes.map(function (a) {
    return creerLigne("🔔 " + texteAlerte(a), "Supprimer l'alerte " + texteAlerte(a), function () {
      alertes = alertes.filter(function (b) { return b !== a; });
      garderAlertes();
    });
  }));
}

function prevenir(texte) {
  afficherMessage("🔔 " + texte, "attention");
}

ajouterModule({
  demarrer: function () {
    remplirMonnaies("alerte-code");
    garderAlertes();
    $("form-alerte").onsubmit = function (evenement) {
      evenement.preventDefault();
      const valeur = parseFloat($("alerte-prix").value);
      if (!(valeur > 0)) {
        afficherMessage("Écris un prix plus grand que 0.", "attention");
        return;
      }
      alertes.push({ code: $("alerte-code").value, sens: $("alerte-sens").value, prix: valeur, devise: devise });
      $("alerte-prix").value = "";
      garderAlertes();
    };
  },

  afficher: function () {
    ecrire($("alertes").querySelector("label:nth-of-type(3)").firstChild, "Prix en " + devise + " ");
    const atteintes = alertes.filter(function (a) {
      const taux = trouverTaux(a.code, a.devise);
      return taux && alerteAtteinte(a, taux.taux);
    });
    if (atteintes.length === 0) {
      return;
    }
    // Une alerte ne sonne qu'une fois.
    alertes = alertes.filter(function (a) { return !atteintes.includes(a); });
    garderAlertes();
    atteintes.forEach(function (a) { prevenir(texteAlerte(a)); });
  }
});
