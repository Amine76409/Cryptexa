// Comprend une phrase comme "2 eth en eur" ou "bitcoin vers dollar".

function simplifier(texte) {
  return texte.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

// Trouve une monnaie avec son code ou son nom.
function trouverMonnaie(texte) {
  const t = simplifier(texte);
  const surnoms = { "€": "EUR", "euros": "EUR", "$": "USD", "dollars": "USD", "usdt": "USD" };
  if (surnoms[t]) {
    return surnoms[t];
  }
  const toutes = MONNAIES.concat(DEVISES);
  for (let i = 0; i < toutes.length; i++) {
    if (simplifier(toutes[i].code) === t || simplifier(toutes[i].nom) === t) {
      return toutes[i].code;
    }
  }
  return null;
}

// Donne { montant, depuis, vers }, ou null si on ne comprend pas.
function comprendrePhrase(phrase) {
  const morceaux = simplifier(phrase).match(/^([\d\s.,]*)(.+?)\s+(?:en|vers|to)\s+(.+)$/);
  if (!morceaux) {
    return null;
  }
  const nombre = morceaux[1].replace(/\s/g, "").replace(",", ".");
  const montant = nombre === "" ? 1 : Number(nombre);
  const depuis = trouverMonnaie(morceaux[2]);
  const vers = trouverMonnaie(morceaux[3]);
  if (!(montant >= 0) || !depuis || !vers) {
    return null;
  }
  return { montant: montant, depuis: depuis, vers: vers };
}
