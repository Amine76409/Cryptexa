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

// Le RSI, entre 0 et 100. Il compare la force des hausses et des baisses.
// Au-dessus de 70, le prix a beaucoup monté. En dessous de 30, beaucoup baissé.
function calculerRSI(valeurs, n) {
  const resultat = [];
  let hausse = 0;
  let baisse = 0;
  for (let i = 0; i < valeurs.length; i++) {
    if (i === 0) {
      resultat.push(null);
      continue;
    }
    const ecart = valeurs[i] - valeurs[i - 1];
    const gain = Math.max(ecart, 0);
    const perte = Math.max(-ecart, 0);
    if (i <= n) {
      hausse += gain / n;
      baisse += perte / n;
    } else {
      hausse = (hausse * (n - 1) + gain) / n;
      baisse = (baisse * (n - 1) + perte) / n;
    }
    if (i < n) {
      resultat.push(null);
    } else if (hausse + baisse === 0) {
      resultat.push(50); // le prix n'a pas bougé
    } else {
      resultat.push(100 * hausse / (hausse + baisse));
    }
  }
  return resultat;
}

// Les chiffres importants d'une période.
function chiffresPeriode(points) {
  let haut = -Infinity;
  let bas = Infinity;
  let somme = 0;
  for (let i = 0; i < points.length; i++) {
    haut = Math.max(haut, points[i].haut);
    bas = Math.min(bas, points[i].bas);
    somme += points[i].prix;
  }
  return {
    haut: haut,
    bas: bas,
    moyenne: somme / points.length,
    amplitude: (haut - bas) / bas * 100
  };
}
