function codeBinance(code) {
  if (code === "USD") {
    return "USDT";
  }
  return code;
}

function lirePrix(symbole) {
  if (prix[symbole]) {
    return prix[symbole];
  }
  return null;
}

function trouverTaux(depuis, vers) {
  const a = codeBinance(depuis);
  const b = codeBinance(vers);

  if (a === b) {
    return { taux: 1, chemin: depuis + " = " + vers, heure: new Date() };
  }

  const direct = lirePrix(a + b);
  if (direct) {
    return {
      taux: direct.prix,
      chemin: "Paire directe " + a + "/" + b,
      heure: direct.heure
    };
  }

  const inverse = lirePrix(b + a);
  if (inverse) {
    return {
      taux: 1 / inverse.prix,
      chemin: "Paire inverse " + b + "/" + a,
      heure: inverse.heure
    };
  }

  return null;
}
