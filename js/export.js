// Le marché dans un fichier pour Excel.
ajouterModule({
  demarrer: function () {
    $("export-marche").onclick = function () {
      const lignes = [["Monnaie", "Code", "Prix " + devise, "Variation 24 h (%)"]];
      for (let i = 0; i < MONNAIES.length; i++) {
        const m = MONNAIES[i];
        const taux = trouverTaux(m.code, devise);
        const info = prix[symbolePour(m.code, devise)];
        lignes.push([m.nom, m.code, taux ? taux.taux : "", info ? Number(info.variation.toFixed(2)) : ""]);
      }
      telecharger("cryptexa-marche.csv", creerCSV(lignes));
    };
  }
});
