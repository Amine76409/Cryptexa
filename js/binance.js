const API_BINANCE = "https://api.binance.com/api/v3";
const FLUX_BINANCE = "wss://stream.binance.com:9443/stream?streams=";

const prix = {};

let symbolesExistants = [];

let flux = null;
let fluxOuvert = false;

let quandPrixChange = function () {};
let quandEtatChange = function () {};

async function chargerPrix() {
  const reponse = await fetch(API_BINANCE + "/ticker/24hr?type=MINI");
  const donnees = await reponse.json();

  symbolesExistants = [];
  for (let i = 0; i < donnees.length; i++) {
    const t = donnees[i];
    symbolesExistants.push(t.symbol);
    enregistrerPrix(t.symbol, t.lastPrice, t.openPrice, Date.now());
  }
}

function enregistrerPrix(symbole, dernier, ouverture, heure) {
  const p = parseFloat(dernier);
  const o = parseFloat(ouverture);
  let variation = 0;
  if (o > 0) {
    variation = ((p - o) / o) * 100;
  }
  prix[symbole] = { prix: p, variation: variation, heure: new Date(heure) };
}

function paireExiste(symbole) {
  return symbolesExistants.includes(symbole);
}

