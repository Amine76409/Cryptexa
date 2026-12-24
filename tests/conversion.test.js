// Lancer les tests :  node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Charge les fichiers du site comme le fait le navigateur.
const site = vm.createContext({ console: console });
["monnaies.js", "binance.js", "conversion.js"].forEach(function (nom) {
  const code = fs.readFileSync(path.join(__dirname, "..", "js", nom), "utf8");
  vm.runInContext(code, site);
});

function lancer(code) {
  return vm.runInContext(code, site);
}

lancer(`
  enregistrerPrix("BTCEUR", "50000", "40000", 1000);
  enregistrerPrix("BTCUSDT", "60000", "60000", 1000);
  enregistrerPrix("ETHUSDT", "3000", "2000", 2000);
  enregistrerPrix("EURUSDT", "1.2", "1.2", 3000);
`);

test("paire directe", function () {
  assert.strictEqual(lancer(`trouverTaux("BTC", "EUR").taux`), 50000);
});

test("paire inverse", function () {
  assert.strictEqual(lancer(`trouverTaux("EUR", "BTC").taux`), 1 / 50000);
});

test("taux croisé par l'USDT", function () {
  assert.strictEqual(lancer(`trouverTaux("ETH", "EUR").taux`), 2500);
  assert.strictEqual(lancer(`trouverTaux("BTC", "ETH").taux`), 20);
});

test("le taux croisé garde l'heure la plus ancienne", function () {
  assert.strictEqual(lancer(`trouverTaux("ETH", "EUR").heure.getTime()`), 2000);
});

test("même monnaie des deux côtés", function () {
  assert.strictEqual(lancer(`trouverTaux("BTC", "BTC").taux`), 1);
});

test("monnaie sans prix", function () {
  assert.strictEqual(lancer(`trouverTaux("SHIB", "EUR")`), null);
});

test("variation sur 24 h", function () {
  assert.strictEqual(lancer(`prix.BTCEUR.variation`), 25);
  assert.strictEqual(lancer(`formaterVariation(1.5)`), "+1,50 %");
  assert.strictEqual(lancer(`formaterVariation(-1.5)`), "-1,50 %");
});
