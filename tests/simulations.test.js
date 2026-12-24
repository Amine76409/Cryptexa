const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const site = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "simulations.js"), "utf8"), site);

function lancer(code) {
  return JSON.parse(vm.runInContext("JSON.stringify(" + code + ")", site));
}

test("un achat dont le prix double", function () {
  assert.deepStrictEqual(lancer("simulerAchat(100, 10, 20)"), { investi: 100, valeur: 200, gain: 100, pourcent: 100 });
});

test("des achats tous les mois", function () {
  const s = lancer("simulerMensuel(100, [{ heure: 1, ouverture: 10, prix: 20 }, { heure: 2, ouverture: 20, prix: 25 }], 40)");
  assert.strictEqual(s.investi, 200);
  assert.strictEqual(s.valeur, 600); // 10 + 5 pièces à 40
  assert.strictEqual(s.pourcent, 200);
  assert.deepStrictEqual(s.etapes[0], { heure: 1, investi: 100, valeur: 200 });
});
