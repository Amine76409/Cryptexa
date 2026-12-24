// Le prix de la monnaie du graphique dans le titre de l'onglet.
const TITRE_DU_SITE = document.title;

ajouterModule({
  afficher: function () {
    const taux = trouverTaux(monnaieGraphique, devise);
    document.title = taux
      ? formaterNombre(taux.taux) + " " + devise + " · " + monnaieGraphique + " | Cryptexa"
      : TITRE_DU_SITE;
  }
});
