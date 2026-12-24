// Les dernières transactions. On les garde de côté et on
// met la liste à jour 2 fois par seconde, sinon ça va trop vite.
const MAX_TRANSACTIONS = 12;
let transactions = [];
let transactionsNouvelles = false;

// t vient de Binance : p = prix, q = quantité, T = heure,
// m = vrai si c'est une vente.
function recevoirTransaction(t) {
  transactions.unshift({
    heure: t.T, vente: t.m, prix: parseFloat(t.p), quantite: parseFloat(t.q),
    total: parseFloat(t.p) * parseFloat(t.q)
  });
  transactions = transactions.slice(0, MAX_TRANSACTIONS);
  transactionsNouvelles = true;
}

function afficherTransactions() {
  if (!transactionsNouvelles) {
    return;
  }
  transactionsNouvelles = false;
  $("liste-transactions").replaceChildren(...transactions.map(function (t) {
    const li = document.createElement("li");
    li.className = t.vente ? "vente" : "achat";
    [formaterHeure(new Date(t.heure)), t.vente ? "Vente" : "Achat", formaterNombre(t.prix), formaterGrand(t.total) + " $"]
      .forEach(function (texte) {
        const span = document.createElement("span");
        span.textContent = texte;
        li.appendChild(span);
      });
    return li;
  }));
}

function viderTransactions() {
  transactions = [];
  transactionsNouvelles = true;
}

ajouterModule({
  demarrer: function () {
    setInterval(afficherTransactions, 500);
  }
});
