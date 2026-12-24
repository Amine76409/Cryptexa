// La météo du marché : selon la part des monnaies qui montent.
function meteoDuMarche(hausses, total) {
  const part = hausses / total;
  if (part >= 0.8) return "☀️ Grand soleil";
  if (part >= 0.6) return "🌤️ Beau temps";
  if (part >= 0.4) return "⛅ Variable";
  if (part >= 0.2) return "🌧️ Pluie";
  return "⛈️ Orage";
}

ajouterModule({
  afficher: function () {
    let hausses = 0;
    let total = 0;
    for (let i = 0; i < MONNAIES.length; i++) {
      const info = prix[symbolePour(MONNAIES[i].code, devise)];
      if (info) {
        total++;
        if (info.variation > 0) hausses++;
      }
    }
    if (total > 0) {
      ecrire($("meteo-marche"), meteoDuMarche(hausses, total));
    }
  }
});
