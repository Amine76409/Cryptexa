// "Si j'avais acheté pour 100 € de Bitcoin en 2020..."
let demandeMachine = 0;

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
  resultat.textContent = "Voyage dans le temps...";

  try {
    const points = await chargerDepuis(symbole, "1d", date, 1);
    if (maDemande !== demandeMachine) {
      return;
    }
    if (points.length === 0) {
      resultat.textContent = "Pas de prix à cette date.";
      return;
    }
    const s = simulerAchat(montant, points[0].ouverture, prix[symbole].prix);
    const jour = new Date(points[0].heure).toLocaleDateString("fr-FR", { dateStyle: "long" });
    resultat.className = s.gain >= 0 ? "hausse" : "baisse";
    resultat.textContent = formaterNombre(montant) + " " + devise + " de " + nomMonnaie(code) + " le " + jour +
      " vaudraient " + formaterNombre(s.valeur) + " " + devise + " aujourd'hui (" + formaterVariation(s.pourcent) + ").";
    // La monnaie n'existait pas encore sur Binance à la date demandée.
    if (points[0].heure - date > 2 * 24 * 3600 * 1000) {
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
  }
});
