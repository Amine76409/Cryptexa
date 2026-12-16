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

