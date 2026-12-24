let devise = lireDevise();

let monnaieGraphique = "BTC";
let periodeGraphique = "1J";
let demandeGraphique = 0;

// Ce qui est allumé sur le graphique, par exemple { bougies: true }
const optionsGraphique = lireReglage("options-graphique", {}) || {};
let pointsGraphique = [];
let deviseGraphique = "EUR";
let sourceGraphique = "En attente d'un premier prix";

let suivies = lireSuivies();

// Les cases du tableau, rangées par code de monnaie.
const lignesMarche = {};

// Le tri du marché : "" = ordre de départ
let tri = "";
let triCroissant = true;

function $(id) {
  return document.getElementById(id);
}

function remplirListes() {
  const toutes = DEVISES.concat(MONNAIES);
  for (let i = 0; i < toutes.length; i++) {
    const m = toutes[i];
    $("depuis").add(new Option(m.nom + " (" + m.code + ")", m.code));
    $("vers").add(new Option(m.nom + " (" + m.code + ")", m.code));
  }
  $("depuis").value = "BTC";
  $("vers").value = devise;
}

function monnaieConnue(code) {
  return MONNAIES.concat(DEVISES).some(function (m) { return m.code === code; });
}

// Remplit le convertisseur si les valeurs sont correctes.
function reprendreConversion(c) {
  if (!c) {
    return;
  }
  if (parseFloat(c.montant) >= 0) {
    $("montant").value = parseFloat(c.montant);
  }
  if (monnaieConnue(c.depuis)) {
    $("depuis").value = c.depuis;
  }
  if (monnaieConnue(c.vers)) {
    $("vers").value = c.vers;
  }
}

// Lit une conversion dans l'adresse : ?montant=2&depuis=ETH&vers=EUR
function conversionDuLien() {
  const params = new URLSearchParams(location.search);
  return {
    montant: params.get("montant"), depuis: params.get("depuis"), vers: params.get("vers")
  };
}

function lienDeConversion() {
  const params = new URLSearchParams({
    montant: $("montant").value || "0", depuis: $("depuis").value, vers: $("vers").value
  });
  return location.origin.replace("null", "file://") + location.pathname + "?" + params + "#convertir";
}

// Quand le visiteur change quelque chose : on calcule et on garde.
function conversionChangee() {
  convertir();
  garderReglage("conversion", {
    montant: $("montant").value, depuis: $("depuis").value, vers: $("vers").value
  });
}

function convertir() {
  const montant = Math.max(0, parseFloat($("montant").value) || 0);
  const depuis = $("depuis").value;
  const vers = $("vers").value;

  const resultat = trouverTaux(depuis, vers);
  if (!resultat) {
    $("resultat").textContent = "Taux indisponible";
    $("taux-unite").textContent = "";
    $("chemin").textContent = "-";
    return;
  }

  const total = montant * resultat.taux;
  $("resultat").textContent = montant + " " + depuis + " = " + formaterNombre(total) + " " + vers;
  // Le taux pour 1 unité, dans les deux sens
  $("taux-unite").textContent = "1 " + depuis + " = " + formaterNombre(resultat.taux) + " " + vers +
    "  ·  1 " + vers + " = " + formaterNombre(1 / resultat.taux) + " " + depuis;
  $("chemin").textContent = "Chemin : " + resultat.chemin;

  if (fluxOuvert) {
    $("heure-taux").textContent = "Taux en direct (" + formaterHeure(resultat.heure) + ")";
  } else {
    $("heure-taux").textContent = "Flux coupé : taux de " + formaterHeure(resultat.heure);
  }
}

// Crée les lignes du tableau une seule fois.
function construireMarche() {
  const tbody = $("tableau-marche");

  for (let i = 0; i < MONNAIES.length; i++) {
    const m = MONNAIES[i];
    const ligne = document.createElement("tr");

    const celluleNom = document.createElement("td");
    const boutonNom = document.createElement("button");
    boutonNom.className = "nom";
    boutonNom.textContent = m.nom + " (" + m.code + ")";
    boutonNom.title = "Voir le graphique";
    boutonNom.onclick = function () {
      changerGraphique(m.code);
    };
    celluleNom.appendChild(boutonNom);
    ligne.appendChild(celluleNom);

    const cellulePrix = document.createElement("td");
    ligne.appendChild(cellulePrix);

    const celluleVar = document.createElement("td");
    ligne.appendChild(celluleVar);

    const celluleSuivre = document.createElement("td");
    const bouton = document.createElement("button");
    bouton.onclick = function () {
      basculerSuivi(m.code);
    };
    celluleSuivre.appendChild(bouton);
    ligne.appendChild(celluleSuivre);

    tbody.appendChild(ligne);
    lignesMarche[m.code] = {
      ligne: ligne, prix: cellulePrix, variation: celluleVar, bouton: bouton
    };
  }
}

// La valeur qui sert à trier une monnaie.
function valeurDeTri(m) {
  if (tri === "nom") {
    return m.nom.toLowerCase();
  }
  if (tri === "prix") {
    const taux = trouverTaux(m.code, devise);
    return taux ? taux.taux : 0;
  }
  const info = prix[symbolePour(m.code, devise)];
  return info ? info.variation : 0;
}

function trierMarche() {
  if (tri === "") {
    return;
  }
  const triees = MONNAIES.slice().sort(function (a, b) {
    const va = valeurDeTri(a);
    const vb = valeurDeTri(b);
    if (va === vb) return 0;
    const ordre = va < vb ? -1 : 1;
    return triCroissant ? ordre : -ordre;
  });
  for (let i = 0; i < triees.length; i++) {
    $("tableau-marche").appendChild(lignesMarche[triees[i].code].ligne);
  }
}

// Un deuxième clic sur la même colonne inverse le sens.
function changerTri(colonne) {
  if (tri === colonne) {
    triCroissant = !triCroissant;
  } else {
    tri = colonne;
    triCroissant = colonne === "nom";
  }
  document.querySelectorAll("thead th").forEach(function (th) {
    const bouton = th.querySelector("button");
    if (bouton && bouton.dataset.tri === tri) {
      th.setAttribute("aria-sort", triCroissant ? "ascending" : "descending");
    } else {
      th.removeAttribute("aria-sort");
    }
  });
  trierMarche();
}

// Change un texte seulement s'il est différent.
function ecrire(element, texte) {
  if (element.textContent !== texte) {
    element.textContent = texte;
  }
}

// Colore le prix un court instant quand il monte ou descend.
function clignoter(cases, nouveau) {
  const ancien = cases.dernier;
  cases.dernier = nouveau;
  if (ancien === undefined || ancien === nouveau || cases.devise !== devise) {
    cases.devise = devise;
    return;
  }
  cases.prix.className = "";
  void cases.prix.offsetWidth; // relance l'animation
  cases.prix.className = nouveau > ancien ? "monte" : "descend";
}

function afficherMarche() {
  const recherche = $("recherche").value.trim().toLowerCase();
  let nombre = 0;

  for (let i = 0; i < MONNAIES.length; i++) {
    const m = MONNAIES[i];
    const cases = lignesMarche[m.code];
    const trouvee = m.nom.toLowerCase().includes(recherche) || m.code.toLowerCase().includes(recherche);
    cases.ligne.hidden = !trouvee;
    if (trouvee) {
      nombre++;
    }

    const taux = trouverTaux(m.code, devise);
    const info = prix[symbolePour(m.code, devise)];

    ecrire(cases.prix, taux ? formaterNombre(taux.taux) + " " + devise : "-");
    if (taux) {
      clignoter(cases, taux.taux);
    }
    ecrire(cases.variation, info ? formaterVariation(info.variation) : "-");
    if (info) {
      cases.variation.className = info.variation >= 0 ? "hausse" : "baisse";
    }

    const suivie = suivies.includes(m.code);
    ecrire(cases.bouton, suivie ? "★" : "☆");
    cases.bouton.className = suivie ? "suivie" : "";
    cases.bouton.setAttribute("aria-label", (suivie ? "Ne plus suivre " : "Suivre ") + m.nom);
  }
  $("marche-vide").hidden = nombre > 0;
}

// Le résumé au-dessus du tableau.
function afficherResume() {
  let hausses = 0;
  let total = 0;
  let meilleure = null;
  let pire = null;

  for (let i = 0; i < MONNAIES.length; i++) {
    const code = MONNAIES[i].code;
    const info = prix[symbolePour(code, devise)];
    if (!info) {
      continue;
    }
    total++;
    if (info.variation > 0) hausses++;
    if (!meilleure || info.variation > meilleure.v) meilleure = { code: code, v: info.variation };
    if (!pire || info.variation < pire.v) pire = { code: code, v: info.variation };
  }

  if (total === 0) {
    return;
  }
  ecrire($("nombre-hausses"), hausses + " sur " + total);
  ecrire($("meilleure"), meilleure.code + " " + formaterVariation(meilleure.v));
  ecrire($("pire"), pire.code + " " + formaterVariation(pire.v));
}

function basculerSuivi(code) {
  if (suivies.includes(code)) {
    afficherMessage(nomMonnaie(code) + " n'est plus suivi.");
    suivies = suivies.filter(function (c) { return c !== code; });
  } else {
    suivies.push(code);
    afficherMessage(nomMonnaie(code) + " est maintenant suivi.", "bien");
  }
  garderReglage("suivies", suivies);
  afficherMarche();
  afficherSuivi();
}

// Crée une carte de suivi : un bouton pour le graphique, un pour retirer.
function creerCarteSuivi(code) {
  const li = document.createElement("li");

  const ouvrir = document.createElement("button");
  ouvrir.className = "ouvrir";
  ouvrir.innerHTML = "<strong></strong><span></span><em></em>";
  ouvrir.querySelector("strong").textContent = nomMonnaie(code);
  ouvrir.onclick = function () {
    changerGraphique(code);
    $("graphique").scrollIntoView({ block: "center" });
  };
  li.appendChild(ouvrir);

  const retirer = document.createElement("button");
  retirer.className = "retirer";
  retirer.textContent = "×";
  retirer.setAttribute("aria-label", "Ne plus suivre " + nomMonnaie(code));
  retirer.onclick = function () {
    basculerSuivi(code);
  };
  li.appendChild(retirer);
  return li;
}

function afficherSuivi() {
  const liste = $("liste-suivi");
  $("suivi-vide").hidden = suivies.length > 0;

  // On refait les cartes seulement si la liste a changé.
  if (liste.dataset.codes !== suivies.join()) {
    liste.dataset.codes = suivies.join();
    liste.replaceChildren(...suivies.map(creerCarteSuivi));
  }

  for (let i = 0; i < suivies.length; i++) {
    const carte = liste.children[i];
    const taux = trouverTaux(suivies[i], devise);
    const info = prix[symbolePour(suivies[i], devise)];
    ecrire(carte.querySelector("span"), taux ? formaterNombre(taux.taux) + " " + devise : "-");
    if (info) {
      ecrire(carte.querySelector("em"), formaterVariation(info.variation));
      carte.querySelector("em").className = info.variation >= 0 ? "hausse" : "baisse";
    }
  }
}

async function changerGraphique(code) {
  monnaieGraphique = code;
  // Chaque demande a un numéro : si on clique vite, seule la dernière compte.
  demandeGraphique++;
  const maDemande = demandeGraphique;
  $("titre-graphique").textContent = nomMonnaie(code) + " " + code + " / " + devise;
  $("info-graphique").textContent = "Chargement...";
  lancerModules("graphique");

  const symbole = symbolePour(code, devise);
  const periode = PERIODES[periodeGraphique];

  try {
    const points = await chargerHistorique(symbole, periode.intervalle, periode.limite);
    if (maDemande !== demandeGraphique) {
      return;
    }
    pointsGraphique = points;
    redessiner();
    afficherVariationGraphique();
    afficherChiffres();
    // Sans paire en euros, l'historique est en USDT : on le dit.
    deviseGraphique = symbole.endsWith("USDT") ? "USDT" : devise;
    sourceGraphique = "Source : " + symbole + " (prix en " + deviseGraphique + ")";
    $("info-graphique").textContent = sourceGraphique;
  } catch (erreur) {
    if (maDemande !== demandeGraphique) {
      return;
    }
    $("info-graphique").textContent = "Historique indisponible pour l'instant. Il sera rechargé au retour du réseau.";
  }
  afficherPrixGraphique();
}

// La hausse ou la baisse entre le début et la fin de la période.
function afficherVariationGraphique() {
  const element = $("variation-graphique");
  if (pointsGraphique.length < 2) {
    element.textContent = "";
    return;
  }
  const debut = pointsGraphique[0].prix;
  const fin = pointsGraphique[pointsGraphique.length - 1].prix;
  const variation = ((fin - debut) / debut) * 100;
  element.textContent = formaterVariation(variation) + " sur la période " + periodeGraphique;
  element.className = variation >= 0 ? "hausse" : "baisse";
}

function redessinerAvec(survol) {
  if (pointsCompares.length > 1 && pointsGraphique.length > 1) {
    dessinerComparaison();
    return;
  }
  dessinerGraphique($("canvas-graphique"), pointsGraphique, {
    mode: optionsGraphique.bougies ? "bougies" : "ligne",
    volumes: optionsGraphique.volumes,
    moyennes: optionsGraphique.moyennes,
    survol: survol
  });
  $("canvas-rsi").hidden = !optionsGraphique.rsi;
  if (optionsGraphique.rsi && pointsGraphique.length > 1) {
    dessinerRSI($("canvas-rsi"), pointsGraphique);
  }
}

function redessiner() {
  redessinerAvec(null);
}

// Allume ou éteint une option du graphique.
function basculerOption(nom) {
  optionsGraphique[nom] = !optionsGraphique[nom];
  garderReglage("options-graphique", optionsGraphique);
  marquerOptions();
  redessiner();
}

function marquerOptions() {
  document.querySelectorAll("[data-option]").forEach(function (b) {
    const allume = Boolean(optionsGraphique[b.dataset.option]);
    b.classList.toggle("actif", allume);
    b.setAttribute("aria-pressed", allume);
  });
}

// Montre le prix et la date du point sous la souris.
function survolerGraphique(evenement) {
  if (pointsGraphique.length < 2) {
    return;
  }
  const canvas = $("canvas-graphique");
  const i = pointSousSouris(canvas, pointsGraphique, evenement.offsetX);
  const point = pointsGraphique[i];
  redessinerAvec(i);
  let texte = formaterDate(point.heure) + " : " + formaterNombre(point.prix) + " " + deviseGraphique;
  if (optionsGraphique.bougies) {
    texte += " (ouverture " + formaterNombre(point.ouverture) +
      ", haut " + formaterNombre(point.haut) + ", bas " + formaterNombre(point.bas) + ")";
  }
  if (optionsGraphique.volumes) {
    texte += " · volume " + formaterGrand(point.volume);
  }
  $("info-graphique").textContent = texte;
}

function quitterGraphique() {
  redessiner();
  $("info-graphique").textContent = sourceGraphique;
}

function afficherPrixGraphique() {
  const taux = trouverTaux(monnaieGraphique, devise);
  $("prix-graphique").textContent = taux ? formaterNombre(taux.taux) + " " + devise : "-";
}

function changerDevise(nouvelle) {
  devise = nouvelle;
  garderReglage("devise", devise);
  // On ne change "Vers" que si c'est déjà EUR ou USD.
  if (["EUR", "USD"].includes($("vers").value)) {
    $("vers").value = devise;
  }
  conversionChangee();
  marquerActifs();
  toutAfficher();
  changerGraphique(monnaieGraphique);
}

// Passe du thème sombre au thème clair. Le bouton dit ce qu'on aura en cliquant.
function appliquerTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme").textContent = theme === "clair" ? "Sombre" : "Clair";
}

function changerTheme() {
  const nouveau = document.documentElement.dataset.theme === "clair" ? "sombre" : "clair";
  appliquerTheme(nouveau);
  garderReglage("theme", nouveau);
  redessiner();
}

function marquerActifs() {
  document.querySelectorAll("#choix-devise button").forEach(function (b) {
    b.classList.toggle("actif", b.dataset.devise === devise);
    b.setAttribute("aria-pressed", b.dataset.devise === devise);
  });
  document.querySelectorAll("#periodes button").forEach(function (b) {
    b.classList.toggle("actif", b.dataset.periode === periodeGraphique);
    b.setAttribute("aria-pressed", b.dataset.periode === periodeGraphique);
  });
}

function afficherEtat(ouvert) {
  if (ouvert) {
    $("etat-connexion").textContent = "En direct";
    $("etat-connexion").className = "en-direct";
  } else {
    $("etat-connexion").textContent = "Flux coupé, reconnexion...";
    $("etat-connexion").className = "coupe";
  }
  convertir();
}

// Copie un texte et le dit sur le bouton pendant 2 secondes.
async function copier(bouton, texte) {
  const avant = bouton.dataset.texte || bouton.textContent;
  bouton.dataset.texte = avant;
  try {
    await navigator.clipboard.writeText(texte);
    bouton.textContent = "Copié !";
  } catch (erreur) {
    bouton.textContent = "Copie impossible";
  }
  setTimeout(function () {
    bouton.textContent = avant;
  }, 2000);
}

function toutAfficher() {
  convertir();
  afficherResume();
  afficherMarche();
  afficherSuivi();
  afficherPrixGraphique();
  lancerModules("afficher");
}

// Demande les prix, et recommence toutes les 5 secondes si ça ne marche pas.
async function attendreLesPrix() {
  while (true) {
    try {
      await chargerPrix();
      return;
    } catch (erreur) {
      $("etat-connexion").textContent = "Binance injoignable, nouvel essai...";
      $("etat-connexion").className = "coupe";
      await new Promise(function (suite) { setTimeout(suite, 5000); });
    }
  }
}

// Raccourcis : "/" pour chercher, "i" pour inverser.
function raccourcis(evenement) {
  const balise = evenement.target.tagName;
  if (balise === "INPUT" || balise === "SELECT" || evenement.ctrlKey || evenement.metaKey || evenement.altKey) {
    return;
  }
  if (evenement.key === "/") {
    evenement.preventDefault();
    $("recherche").focus();
  }
  if (evenement.key === "i") {
    $("inverser").click();
  }
}

async function demarrer() {
  appliquerTheme(lireReglage("theme", "sombre"));
  $("theme").onclick = changerTheme;
  remplirListes();
  construireMarche();
  marquerActifs();

  reprendreConversion(lireReglage("conversion", null));
  reprendreConversion(conversionDuLien());

  $("montant").oninput = conversionChangee;
  $("depuis").onchange = conversionChangee;
  $("vers").onchange = conversionChangee;
  $("recherche").oninput = afficherMarche;
  $("inverser").onclick = function () {
    const temp = $("depuis").value;
    $("depuis").value = $("vers").value;
    $("vers").value = temp;
    conversionChangee();
  };

  $("copier").onclick = function () {
    copier($("copier"), $("resultat").textContent);
  };
  $("partager").onclick = function () {
    copier($("partager"), lienDeConversion());
  };

  document.querySelectorAll("#montants-rapides button").forEach(function (b) {
    b.onclick = function () {
      $("montant").value = b.dataset.montant;
      conversionChangee();
    };
  });

  document.querySelectorAll("#choix-devise button").forEach(function (b) {
    b.onclick = function () {
      changerDevise(b.dataset.devise);
    };
  });

  document.querySelectorAll("#periodes button").forEach(function (b) {
    b.onclick = function () {
      periodeGraphique = b.dataset.periode;
      marquerActifs();
      changerGraphique(monnaieGraphique);
    };
  });

  document.querySelectorAll("thead button").forEach(function (b) {
    b.onclick = function () {
      changerTri(b.dataset.tri);
    };
  });

  document.querySelectorAll("[data-option]").forEach(function (b) {
    b.onclick = function () {
      basculerOption(b.dataset.option);
    };
  });
  marquerOptions();

  window.addEventListener("resize", redessiner);
  document.addEventListener("keydown", raccourcis);
  $("canvas-graphique").onpointermove = survolerGraphique;
  $("canvas-graphique").onpointerleave = quitterGraphique;

  await attendreLesPrix();
  modulesPrets = true;
  lancerModules("demarrer");
  toutAfficher();
  changerGraphique(monnaieGraphique);

  const aEcouter = ["EURUSDT"];
  for (let i = 0; i < MONNAIES.length; i++) {
    const code = MONNAIES[i].code;
    aEcouter.push(code + "USDT");
    if (paireExiste(code + "EUR")) {
      aEcouter.push(code + "EUR");
    }
  }

  let aRafraichir = false;
  quandPrixChange = function () {
    aRafraichir = true;
  };
  quandEtatChange = afficherEtat;
  setInterval(function () {
    if (aRafraichir) {
      aRafraichir = false;
      toutAfficher();
    }
  }, 1000);

  ouvrirFlux(aEcouter);
}

demarrer();
