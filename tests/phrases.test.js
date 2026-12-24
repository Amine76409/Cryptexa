const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const site = vm.createContext({});
["monnaies.js", "phrases.js"].forEach(function (nom) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", nom), "utf8"), site);
});

function comprendre(phrase) {
  return JSON.parse(vm.runInContext("JSON.stringify(comprendrePhrase(" + JSON.stringify(phrase) + "))", site));
}

test("comprend les phrases simples", function () {
  assert.deepStrictEqual(comprendre("2 eth en eur"), { montant: 2, depuis: "ETH", vers: "EUR" });
  assert.deepStrictEqual(comprendre("1 000,5 Bitcoin Cash vers dollars"), { montant: 1000.5, depuis: "BCH", vers: "USD" });
  assert.deepStrictEqual(comprendre("bitcoin en €"), { montant: 1, depuis: "BTC", vers: "EUR" });
});

test("refuse ce qu'elle ne comprend pas", function () {
  assert.strictEqual(comprendre("bonjour"), null);
  assert.strictEqual(comprendre("2 patates en eur"), null);
  assert.strictEqual(comprendre("1.2.3 btc en eur"), null);
});
