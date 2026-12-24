// Sauvegarde le portefeuille dans un fichier, et le restaure.
async function restaurerAchats(fichier) {
  try {
    const liste = achatsCorrects(JSON.parse(await fichier.text()));
    if (liste.length === 0) {
      afficherMessage("Ce fichier ne contient aucun achat.", "attention");
      return;
    }
    if (achats.length > 0 && !confirm("Remplacer ton portefeuille actuel ?")) {
      return;
    }
    achats = liste;
    garderAchats();
    afficherMessage(liste.length + " achat(s) restauré(s).", "bien");
  } catch (erreur) {
    afficherMessage("Ce fichier n'est pas une sauvegarde de Cryptexa.", "attention");
  }
}

ajouterModule({
  demarrer: function () {
    $("sauver-achats").onclick = function () {
      const texte = JSON.stringify(achats, null, 2);
      telecharger("cryptexa-portefeuille.json", new Blob([texte], { type: "application/json" }));
    };
    $("ouvrir-achats").onclick = function () {
      $("fichier-achats").click();
    };
    $("fichier-achats").onchange = function () {
      const fichier = $("fichier-achats").files[0];
      $("fichier-achats").value = "";
      if (fichier) {
        restaurerAchats(fichier);
      }
    };
  }
});
