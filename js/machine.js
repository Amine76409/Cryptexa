// "Si j'avais acheté pour 100 € de Bitcoin en 2020..."
let demandeMachine = 0;
let etapesMachine = [];

// La courbe : l'argent investi et sa valeur, mois par mois.
function dessinerMachine() {
  const canvas = $("canvas-machine");
  canvas.hidden = etapesMachine.length < 2;
  if (canvas.hidden) {
    return;
  }
  dessinerCourbes(canvas, [
    { nom: "Investi", couleur: "#8590b3", points: etapesMachine.map(function (e) { return { heure: e.heure, valeur: e.investi }; }) },
    { nom: "Valeur", couleur: "#22c58b", points: etapesMachine.map(function (e) { return { heure: e.heure, valeur: e.valeur }; }) }
  ], formaterNombre);
}

async function lancerMachine(evenement) {
  evenement.preventDefault();
  demandeMachine++;
  const maDemande = demandeMachine;
  const montant = parseFloat($("machine-montant").value);
  const code = $("machine-code").value;
  const date = new Date($("machine-date").value).getTime();
  const symbole = symbolePour(code, devise);
  const resultat = $("resultat-machine");

  if (!(montant > 0) || !(date < Date.now())) {
    resultat.textContent = "Choisis un montant et une date passée.";
    return;
  }
  resultat.className = "";
  etapesMachine = [];
  dessinerMachine();
  resultat.textContent = "Voyage dans le temps...";

  try {
    const mensuel = $("machine-mode").value === "mensuel";
    const points = await chargerDepuis(symbole, mensuel ? "1M" : "1d", date, mensuel ? 1000 : 1);
    if (maDemande !== demandeMachine) {
      return;
    }
    if (points.length === 0) {
      resultat.textContent = "Pas de prix à cette date.";
      return;
    }
    const prixActuel = prix[symbole].prix;
    const s = mensuel
      ? simulerMensuel(montant, points, prixActuel)
      : simulerAchat(montant, points[0].ouverture, prixActuel);
    etapesMachine = s.etapes || [];
    dessinerMachine();
    const jour = new Date(points[0].heure).toLocaleDateString("fr-FR", { dateStyle: "long" });
    resultat.className = s.gain >= 0 ? "hausse" : "baisse";
    const depart = mensuel
      ? formaterNombre(montant) + " " + devise + " de " + nomMonnaie(code) + " par mois depuis le " + jour +
        " (" + formaterNombre(s.investi) + " " + devise + " en tout)"
      : formaterNombre(montant) + " " + devise + " de " + nomMonnaie(code) + " le " + jour;
    resultat.textContent = depart +
      " vaudraient " + formaterNombre(s.valeur) + " " + devise + " aujourd'hui (" + formaterVariation(s.pourcent) + ").";
    // La monnaie n'existait pas encore sur Binance à la date demandée.
    if (points[0].heure - date > (mensuel ? 32 : 2) * 24 * 3600 * 1000) {
      resultat.textContent += " C'est la première date connue pour cette monnaie.";
    }
    if (devise === "EUR" && !symbole.endsWith("EUR")) {
      resultat.textContent += " Calcul fait avec le prix en dollars.";
    }
  } catch (erreur) {
    resultat.textContent = "Binance ne répond pas. Réessaie dans un instant.";
  }
}

ajouterModule({
  demarrer: function () {
    remplirMonnaies("machine-code");
    const hier = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);
    $("machine-date").max = hier;
    $("machine-date").value = "2021-01-01";
    $("form-machine").onsubmit = lancerMachine;
    window.addEventListener("resize", dessinerMachine);
  }
});
