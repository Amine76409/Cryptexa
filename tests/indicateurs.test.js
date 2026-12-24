const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const site = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "indicateurs.js"), "utf8"), site);

function lancer(code) {
  return JSON.parse(vm.runInContext("JSON.stringify(" + code + ")", site));
}

test("moyenne mobile", function () {
  assert.deepStrictEqual(lancer("moyenneMobile([1, 2, 3, 4], 2)"), [null, 1.5, 2.5, 3.5]);
});

test("le RSI vaut 100 si ça monte toujours, 0 si ça baisse toujours", function () {
  assert.deepStrictEqual(lancer("calculerRSI([1, 2, 3, 4], 2)"), [null, null, 100, 100]);
  assert.deepStrictEqual(lancer("calculerRSI([4, 3, 2, 1], 2)"), [null, null, 0, 0]);
});

test("le RSI vaut 50 si le prix ne bouge pas", function () {
  assert.strictEqual(lancer("calculerRSI([5, 5, 5, 5], 2)")[3], 50);
});
