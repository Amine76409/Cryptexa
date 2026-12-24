// La recherche rapide : Ctrl + K, on écrit, Entrée.
let choixPalette = [];
let positionPalette = 0;

function allerA(id) {
  $(id).scrollIntoView({ block: "center" });
}

// Toutes les actions possibles pour ce qui est écrit.
function chercherActions(texte) {
  const actions = [];
  const c = comprendrePhrase(texte);
  if (c) {
    const taux = trouverTaux(c.depuis, c.vers);
    actions.push({
      nom: c.montant + " " + c.depuis + " = " + (taux ? formaterNombre(c.montant * taux.taux) : "?") + " " + c.vers,
      faire: function () {
        reprendreConversion(c);
        conversionChangee();
        allerA("convertir");
      }
    });
  }

  const pages = [
    ["Convertisseur", "convertir"], ["Marché", "marche"], ["Carte de chaleur", "carte"],
    ["Portefeuille virtuel", "portefeuille"], ["Alertes de prix", "alertes"], ["Carnet d'ordres", "carnet"],
    ["Transactions en direct", "transactions"], ["Machine à remonter le temps", "machine"], ["Jeu des 10 secondes", "jeu"]
  ];
  const toutes = pages.map(function (p) {
    return { nom: "Aller à : " + p[0], faire: function () { allerA(p[1]); } };
  });
  toutes.push({ nom: "Changer le thème", faire: changerTheme });
  toutes.push({ nom: "Prix en euros (EUR)", faire: function () { changerDevise("EUR"); } });
  toutes.push({ nom: "Prix en dollars (USD)", faire: function () { changerDevise("USD"); } });
  MONNAIES.forEach(function (m) {
    toutes.push({
      nom: "Graphique : " + m.nom + " (" + m.code + ")",
      faire: function () {
        changerGraphique(m.code);
        allerA("graphique");
      }
    });
  });

  const t = simplifier(texte);
  toutes.forEach(function (a) {
    if (actions.length < 8 && simplifier(a.nom).includes(t)) {
      actions.push(a);
    }
  });
  return actions;
}

function afficherPalette() {
  $("choix-palette").replaceChildren(...choixPalette.map(function (a, i) {
    const li = document.createElement("li");
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = a.nom;
    bouton.className = i === positionPalette ? "choisi" : "";
    bouton.onclick = function () { validerPalette(a); };
    li.appendChild(bouton);
    return li;
  }));
}

function validerPalette(action) {
  $("palette").close();
  if (action) {
    action.faire();
  }
}

function ouvrirPalette() {
  $("saisie-palette").value = "";
  choixPalette = chercherActions("");
  positionPalette = 0;
  afficherPalette();
  if (!$("palette").open) {
    $("palette").showModal();
  }
}

ajouterModule({
  demarrer: function () {
    $("ouvrir-palette").onclick = ouvrirPalette;
    document.addEventListener("keydown", function (evenement) {
      if ((evenement.ctrlKey || evenement.metaKey) && evenement.key.toLowerCase() === "k") {
        evenement.preventDefault();
        ouvrirPalette();
      }
    });
    $("saisie-palette").oninput = function () {
      choixPalette = chercherActions($("saisie-palette").value);
      positionPalette = 0;
      afficherPalette();
    };
    $("saisie-palette").onkeydown = function (evenement) {
      const sens = { ArrowDown: 1, ArrowUp: -1 }[evenement.key];
      if (sens && choixPalette.length > 0) {
        evenement.preventDefault();
        positionPalette = (positionPalette + sens + choixPalette.length) % choixPalette.length;
        afficherPalette();
      }
      if (evenement.key === "Enter") {
        evenement.preventDefault();
        validerPalette(choixPalette[positionPalette]);
      }
    };
    // Un clic à côté ferme la fenêtre.
    $("palette").onclick = function (evenement) {
      if (evenement.target === $("palette")) {
        $("palette").close();
      }
    };
  }
});
