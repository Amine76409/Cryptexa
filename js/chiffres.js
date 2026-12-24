// Le plus haut, le plus bas, la moyenne et l'amplitude de la période.
function afficherChiffres() {
  const liste = $("chiffres-graphique");
  if (pointsGraphique.length < 2) {
    liste.replaceChildren();
    return;
  }
  const c = chiffresPeriode(pointsGraphique);
  const lignes = [
    ["Plus haut", formaterNombre(c.haut)],
    ["Plus bas", formaterNombre(c.bas)],
    ["Moyenne", formaterNombre(c.moyenne)],
    ["Amplitude", formaterVariation(c.amplitude)]
  ];
  liste.replaceChildren(...lignes.map(function (ligne) {
    const bloc = document.createElement("div");
    const nom = document.createElement("dt");
    const valeur = document.createElement("dd");
    nom.textContent = ligne[0];
    valeur.textContent = ligne[1];
    bloc.append(nom, valeur);
    return bloc;
  }));
}
