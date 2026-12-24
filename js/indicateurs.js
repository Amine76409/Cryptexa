// Les calculs utilisés pour analyser un prix.

// La moyenne des n derniers prix, pour chaque point.
// Au début, il n'y a pas assez de prix : on met null.
function moyenneMobile(valeurs, n) {
  const resultat = [];
  let somme = 0;
  for (let i = 0; i < valeurs.length; i++) {
    somme += valeurs[i];
    if (i >= n) {
      somme -= valeurs[i - n];
    }
    resultat.push(i >= n - 1 ? somme / n : null);
  }
  return resultat;
}
