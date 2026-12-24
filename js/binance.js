const API_BINANCE = "https://api.binance.com/api/v3";
const FLUX_BINANCE = "wss://stream.binance.com:9443/stream?streams=";

const prix = {};

let symbolesExistants = [];

let flux = null;
let fluxOuvert = false;
let attenteFlux = 1000;

let quandPrixChange = function () {};
let quandEtatChange = function () {};

// Appelle l'API et vérifie que la réponse est bonne.
async function lireAPI(chemin) {
  const reponse = await fetch(API_BINANCE + chemin);
  if (!reponse.ok) {
    throw new Error("Binance a répondu " + reponse.status);
  }
  return reponse.json();
}

async function chargerPrix() {
  const donnees = await lireAPI("/ticker/24hr?type=MINI");

  symbolesExistants = [];
  for (let i = 0; i < donnees.length; i++) {
    const t = donnees[i];
    // Une paire arrêtée par Binance a un prix à 0 : on ne la garde pas.
    if (parseFloat(t.lastPrice) <= 0) {
      continue;
    }
    symbolesExistants.push(t.symbol);
    enregistrerPrix(t.symbol, t.lastPrice, t.openPrice, Date.now(), t.quoteVolume);
  }
}

function enregistrerPrix(symbole, dernier, ouverture, heure, volume) {
  const p = parseFloat(dernier);
  const o = parseFloat(ouverture);
  let variation = 0;
  if (o > 0) {
    variation = ((p - o) / o) * 100;
  }
  prix[symbole] = { prix: p, variation: variation, heure: new Date(heure), volume: parseFloat(volume) || 0 };
}

function paireExiste(symbole) {
  return symbolesExistants.includes(symbole);
}

function ouvrirFlux(symboles) {
  const morceaux = symboles.map(function (s) {
    return s.toLowerCase() + "@miniTicker";
  });

  flux = new WebSocket(FLUX_BINANCE + morceaux.join("/"));

  flux.onopen = function () {
    fluxOuvert = true;
    attenteFlux = 1000;
    quandEtatChange(true);
  };

  flux.onmessage = function (evenement) {
    const message = JSON.parse(evenement.data);
    const t = message.data;
    enregistrerPrix(t.s, t.c, t.o, t.E, t.q);
    quandPrixChange(t.s);
  };

  flux.onclose = function () {
    fluxOuvert = false;
    quandEtatChange(false);
    // On attend 1 s, puis 2, 4, 8... et 30 s au maximum.
    setTimeout(function () {
      ouvrirFlux(symboles);
    }, attenteFlux);
    attenteFlux = Math.min(attenteFlux * 2, 30000);
  };

  flux.onerror = function () {
    flux.close();
  };
}

// Les historiques déjà demandés, gardés une minute.
const historiques = {};
const DUREE_HISTORIQUE = 60 * 1000;

async function chargerHistorique(symbole, intervalle, limite) {
  const cle = symbole + intervalle;
  const garde = historiques[cle];
  if (garde && Date.now() - garde.heure < DUREE_HISTORIQUE) {
    return garde.points;
  }

  const donnees = await lireAPI("/klines?symbol=" + symbole +
    "&interval=" + intervalle + "&limit=" + limite);

  const points = donnees.map(function (b) {
    return {
      heure: b[0],
      ouverture: parseFloat(b[1]),
      haut: parseFloat(b[2]),
      bas: parseFloat(b[3]),
      prix: parseFloat(b[4]),
      volume: parseFloat(b[7])
    };
  });
  historiques[cle] = { heure: Date.now(), points: points };
  return points;
}

// L'historique à partir d'une date (Binance donne 1000 points au maximum).
async function chargerDepuis(symbole, intervalle, date, limite) {
  const donnees = await lireAPI("/klines?symbol=" + symbole + "&interval=" + intervalle +
    "&startTime=" + date + "&limit=" + limite);
  return donnees.map(function (b) {
    return { heure: b[0], ouverture: parseFloat(b[1]), prix: parseFloat(b[4]) };
  });
}
