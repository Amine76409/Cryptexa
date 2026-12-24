// Le carnet d'ordres en direct, pour la monnaie du graphique.
let fluxCarnet = null;
let monnaieCarnet = "";
let dernierCarnet = null;

function ouvrirCarnet() {
  if (monnaieCarnet === monnaieGraphique) {
    return;
  }
  monnaieCarnet = monnaieGraphique;
  dernierCarnet = null;
  viderTransactions();
  $("carnet-monnaie").textContent = nomMonnaie(monnaieCarnet);
  if (fluxCarnet) {
    fluxCarnet.onclose = null; // on change exprès : pas de reconnexion
    fluxCarnet.close();
  }
  connecterCarnet();
}

function connecterCarnet() {
  const symbole = monnaieCarnet.toLowerCase() + "usdt";
  const flux = new WebSocket(FLUX_BINANCE + symbole + "@depth10@1000ms/" + symbole + "@aggTrade");
  fluxCarnet = flux;
  flux.onmessage = function (evenement) {
    const message = JSON.parse(evenement.data);
    if (message.stream.includes("@depth")) {
      dernierCarnet = message.data;
      afficherCarnet();
    } else {
      recevoirTransaction(message.data);
    }
  };
  flux.onclose = function () {
    setTimeout(function () {
      if (fluxCarnet === flux) {
        connecterCarnet();
      }
    }, 5000);
  };
}

// Une ligne : le prix, la quantité et une barre plus ou moins longue.
function remplirCote(id, ordres, maxi) {
  $(id).replaceChildren(...ordres.map(function (o) {
    const li = document.createElement("li");
    const p = document.createElement("span");
    const q = document.createElement("span");
    p.textContent = formaterNombre(parseFloat(o[0]));
    q.textContent = formaterGrand(parseFloat(o[1]));
    li.append(p, q);
    li.style.setProperty("--taille", parseFloat(o[1]) / maxi * 100 + "%");
    return li;
  }));
}

function afficherCarnet() {
  const achats = dernierCarnet.bids;
  const ventes = dernierCarnet.asks;
  if (achats.length === 0 || ventes.length === 0) {
    return;
  }
  const maxi = Math.max(...achats.concat(ventes).map(function (o) { return parseFloat(o[1]); }));
  remplirCote("acheteurs", achats, maxi);
  remplirCote("vendeurs", ventes, maxi);
  const ecart = parseFloat(ventes[0][0]) - parseFloat(achats[0][0]);
  $("ecart-carnet").textContent = "Écart entre acheteur et vendeur : " + formaterNombre(ecart) + " USDT";
}

ajouterModule({ demarrer: ouvrirCarnet, graphique: ouvrirCarnet });
