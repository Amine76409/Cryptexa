// Le bandeau de prix qui défile sous le menu.
const casesBandeau = [];

ajouterModule({
  demarrer: function () {
    // Deux fois la liste, pour que le défilement ne s'arrête jamais.
    for (let tour = 0; tour < 2; tour++) {
      for (let i = 0; i < MONNAIES.length; i++) {
        const bloc = document.createElement("span");
        bloc.innerHTML = "<b></b> <i></i> <em></em>";
        bloc.querySelector("b").textContent = MONNAIES[i].code;
        $("bandeau-piste").appendChild(bloc);
        casesBandeau.push({ code: MONNAIES[i].code, bloc: bloc });
      }
    }
  },

  afficher: function () {
    for (let i = 0; i < casesBandeau.length; i++) {
      const c = casesBandeau[i];
      const taux = trouverTaux(c.code, devise);
      const info = prix[symbolePour(c.code, devise)];
      if (taux && info) {
        ecrire(c.bloc.querySelector("i"), formaterNombre(taux.taux) + " " + devise);
        ecrire(c.bloc.querySelector("em"), formaterVariation(info.variation));
        c.bloc.querySelector("em").className = info.variation >= 0 ? "hausse" : "baisse";
      }
    }
  }
});
