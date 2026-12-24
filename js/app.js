let devise = lireDevise();

let monnaieGraphique = "BTC";
let periodeGraphique = "1J";
let demandeGraphique = 0;

let suivies = lireSuivies();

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

function convertir() {
  const montant = parseFloat($("montant").value) || 0;
  const depuis = $("depuis").value;
  const vers = $("vers").value;

  const resultat = trouverTaux(depuis, vers);
  if (!resultat) {
    $("resultat").textContent = "Taux indisponible";
    $("chemin").textContent = "-";
    return;
  }

  const total = montant * resultat.taux;
  $("resultat").textContent = montant + " " + depuis + " = " + formaterNombre(total) + " " + vers;
  $("chemin").textContent = "Chemin : " + resultat.chemin;

  if (fluxOuvert) {
    $("heure-taux").textContent = "Taux en direct (" + formaterHeure(resultat.heure) + ")";
  } else {
    $("heure-taux").textContent = "Flux coupé : taux de " + formaterHeure(resultat.heure);
  }
}

function afficherMarche() {
  const recherche = $("recherche").value.toLowerCase();
  const tbody = $("tableau-marche");
  tbody.innerHTML = "";

  for (let i = 0; i < MONNAIES.length; i++) {
    const m = MONNAIES[i];

    if (!m.nom.toLowerCase().includes(recherche) && !m.code.toLowerCase().includes(recherche)) {
      continue;
    }

    const taux = trouverTaux(m.code, devise);
    const info = prix[symbolePour(m.code, devise)];

    const ligne = document.createElement("tr");

    const celluleNom = document.createElement("td");
    celluleNom.textContent = m.nom + " (" + m.code + ")";
    celluleNom.onclick = function () {
      changerGraphique(m.code);
    };
    ligne.appendChild(celluleNom);

    const cellulePrix = document.createElement("td");
    cellulePrix.textContent = taux ? formaterNombre(taux.taux) + " " + devise : "-";
    ligne.appendChild(cellulePrix);

    const celluleVar = document.createElement("td");
    celluleVar.textContent = info ? info.variation.toFixed(2) + " %" : "-";
    if (info) {
      celluleVar.className = info.variation >= 0 ? "hausse" : "baisse";
    }
    ligne.appendChild(celluleVar);

    const celluleSuivre = document.createElement("td");
    const bouton = document.createElement("button");
    bouton.textContent = suivies.includes(m.code) ? "★" : "☆";
    if (suivies.includes(m.code)) {
      bouton.className = "suivie";
    }
    bouton.onclick = function () {
      basculerSuivi(m.code);
    };
    celluleSuivre.appendChild(bouton);
    ligne.appendChild(celluleSuivre);

    tbody.appendChild(ligne);
  }
}

function basculerSuivi(code) {
  if (suivies.includes(code)) {
    suivies = suivies.filter(function (c) { return c !== code; });
  } else {
    suivies.push(code);
  }
  garderReglage("suivies", suivies);
  afficherMarche();
  afficherSuivi();
}

function afficherSuivi() {
  const liste = $("liste-suivi");
  liste.innerHTML = "";
  $("suivi-vide").hidden = suivies.length > 0;

  for (let i = 0; i < suivies.length; i++) {
    const code = suivies[i];
    const taux = trouverTaux(code, devise);
    const li = document.createElement("li");
    li.textContent = nomMonnaie(code) + " : " + (taux ? formaterNombre(taux.taux) + " " + devise : "-");
    liste.appendChild(li);
  }
}

async function changerGraphique(code) {
  monnaieGraphique = code;
  // Chaque demande a un numéro : si on clique vite, seule la dernière compte.
  demandeGraphique++;
  const maDemande = demandeGraphique;
  $("titre-graphique").textContent = nomMonnaie(code) + " " + code + " / " + devise;
  $("info-graphique").textContent = "Chargement...";

  const symbole = symbolePour(code, devise);
  const periode = PERIODES[periodeGraphique];

  try {
    const points = await chargerHistorique(symbole, periode.intervalle, periode.limite);
    if (maDemande !== demandeGraphique) {
      return;
    }
    dessinerGraphique($("canvas-graphique"), points);
    $("info-graphique").textContent = "Source : " + symbole;
  } catch (erreur) {
    if (maDemande !== demandeGraphique) {
      return;
    }
    $("info-graphique").textContent = "Historique indisponible pour l'instant. Il sera rechargé au retour du réseau.";
  }
  afficherPrixGraphique();
}

function afficherPrixGraphique() {
  const taux = trouverTaux(monnaieGraphique, devise);
  $("prix-graphique").textContent = taux ? formaterNombre(taux.taux) + " " + devise : "-";
}

function changerDevise(nouvelle) {
  devise = nouvelle;
  garderReglage("devise", devise);
  $("vers").value = devise;
  marquerActifs();
  toutAfficher();
  changerGraphique(monnaieGraphique);
}

function marquerActifs() {
  document.querySelectorAll("#choix-devise button").forEach(function (b) {
    b.classList.toggle("actif", b.dataset.devise === devise);
  });
  document.querySelectorAll("#periodes button").forEach(function (b) {
    b.classList.toggle("actif", b.dataset.periode === periodeGraphique);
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

function toutAfficher() {
  convertir();
  afficherMarche();
  afficherSuivi();
  afficherPrixGraphique();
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

async function demarrer() {
  remplirListes();
  marquerActifs();

  $("montant").oninput = convertir;
  $("depuis").onchange = convertir;
  $("vers").onchange = convertir;
  $("recherche").oninput = afficherMarche;
  $("inverser").onclick = function () {
    const temp = $("depuis").value;
    $("depuis").value = $("vers").value;
    $("vers").value = temp;
    convertir();
  };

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

  await attendreLesPrix();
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
