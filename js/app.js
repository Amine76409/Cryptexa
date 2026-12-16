let devise = localStorage.getItem("devise") || "EUR";

let monnaieGraphique = "BTC";
let periodeGraphique = "1J";

let suivies = JSON.parse(localStorage.getItem("suivies") || "[]");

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
    ligne.appendChild(celluleVar);

    const celluleSuivre = document.createElement("td");
    const bouton = document.createElement("button");
    bouton.textContent = suivies.includes(m.code) ? "★" : "☆";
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
  localStorage.setItem("suivies", JSON.stringify(suivies));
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

