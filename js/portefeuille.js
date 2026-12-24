// Le portefeuille virtuel. Un achat : { code, quantite, prix, devise }
let achats = achatsCorrects(lireReglage("achats", []));

// Garde seulement les achats bien remplis.
function achatsCorrects(liste) {
  if (!Array.isArray(liste)) {
    return [];
  }
  return liste.filter(function (a) {
    return a && monnaieConnue(a.code) && a.quantite > 0 && a.prix > 0 && ["EUR", "USD"].includes(a.devise);
  });
}

// La valeur actuelle d'un achat, dans la devise choisie.
function valeurAchat(a) {
  const taux = trouverTaux(a.code, devise);
  return taux ? a.quantite * taux.taux : 0;
}

// Ce que l'achat a coûté, dans la devise choisie.
function coutAchat(a) {
  const change = trouverTaux(a.devise, devise);
  return change ? a.quantite * a.prix * change.taux : 0;
}

// Écrit un gain ou une perte : +120,00 EUR (+12,00 %)
function ecrireGain(element, valeur, cout) {
  const gain = valeur - cout;
  const pourcent = cout > 0 ? gain / cout * 100 : 0;
  ecrire(element, (gain >= 0 ? "+" : "-") + formaterNombre(Math.abs(gain)) + " " + devise +
    " (" + formaterVariation(pourcent) + ")");
  element.className = gain >= 0 ? "hausse" : "baisse";
}

function texteAchat(a) {
  return a.quantite.toLocaleString("fr-FR", { maximumFractionDigits: 8 }) + " " + a.code +
    " acheté à " + formaterNombre(a.prix) + " " + a.devise;
}

function garderAchats() {
  garderReglage("achats", achats);
  $("liste-achats").replaceChildren(...achats.map(function (a) {
    const li = creerLigne(texteAchat(a), "Supprimer " + texteAchat(a), function () {
      achats = achats.filter(function (b) { return b !== a; });
      garderAchats();
    });
    const valeur = document.createElement("strong");
    const gain = document.createElement("em");
    li.insertBefore(valeur, li.lastElementChild);
    li.insertBefore(gain, li.lastElementChild);
    return li;
  }));
  afficherPortefeuille();
  afficherRepartition();
}

function afficherPortefeuille() {
  ecrire($("achat-nom-prix"), "Prix d'achat en " + devise);
  if (achats.length === 0) {
    ecrire($("total-portefeuille"), "Ton portefeuille est vide.");
    ecrire($("gain-portefeuille"), "");
    return;
  }
  let total = 0;
  let cout = 0;
  for (let i = 0; i < achats.length; i++) {
    const valeur = valeurAchat(achats[i]);
    total += valeur;
    cout += coutAchat(achats[i]);
    ecrireGain($("liste-achats").children[i].querySelector("em"), valeur, coutAchat(achats[i]));
    ecrire($("liste-achats").children[i].querySelector("strong"), formaterNombre(valeur) + " " + devise);
  }
  ecrire($("total-portefeuille"), "Valeur totale : " + formaterNombre(total) + " " + devise);
  ecrireGain($("gain-portefeuille"), total, cout);
}

ajouterModule({
  demarrer: function () {
    remplirMonnaies("achat-code");
    garderAchats();
    $("form-achat").onsubmit = function (evenement) {
      evenement.preventDefault();
      const code = $("achat-code").value;
      const quantite = parseFloat($("achat-quantite").value);
      const taux = trouverTaux(code, devise);
      const prixAchat = parseFloat($("achat-prix").value) || (taux ? taux.taux : 0);
      if (!(quantite > 0) || !(prixAchat > 0)) {
        afficherMessage("Vérifie la quantité et le prix.", "attention");
        return;
      }
      achats.push({ code: code, quantite: quantite, prix: prixAchat, devise: devise });
      $("achat-quantite").value = "";
      $("achat-prix").value = "";
      garderAchats();
    };
  },
  afficher: afficherPortefeuille
});
