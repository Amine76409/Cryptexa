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

  const versUsdt = prixEnUsdt(a);
  const depuisUsdt = prixEnUsdt(b);
  if (versUsdt && depuisUsdt) {
    let heure = versUsdt.heure;
    if (depuisUsdt.heure < heure) {
      heure = depuisUsdt.heure;
    }
    return {
      taux: versUsdt.prix / depuisUsdt.prix,
      chemin: "Taux croisé " + a + " → USDT → " + b,
      heure: heure
    };
  }

  return null;
}

function prixEnUsdt(code) {
  if (code === "USDT") {
    return { prix: 1, heure: new Date() };
  }
  const direct = lirePrix(code + "USDT");
  if (direct) {
    return direct;
  }
  const inverse = lirePrix("USDT" + code);
  if (inverse) {
    return { prix: 1 / inverse.prix, heure: inverse.heure };
  }
  return null;
}

function symbolePour(code, devise) {
  const direct = code + codeBinance(devise);
  if (paireExiste(direct)) {
    return direct;
  }
  return code + "USDT";
}

function formaterNombre(n) {
  let decimales = 2;
  if (n < 1) {
    decimales = 6;
  }
  if (n < 0.001) {
    decimales = 10;
  }
  return n.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimales
  });
}

// Écrit une variation : +1,25 % ou -0,40 %
function formaterVariation(v) {
  const signe = v > 0 ? "+" : "";
  return signe + v.toLocaleString("fr-FR", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }) + " %";
}

function formaterHeure(date) {
  return date.toLocaleTimeString("fr-FR");
}

function formaterDate(heure) {
  return new Date(heure).toLocaleString("fr-FR", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

// Écrit un grand nombre en court : 1 250 000 -> 1,3 M
function formaterGrand(n) {
  return n.toLocaleString("fr-FR", { notation: "compact", maximumFractionDigits: 1 });
}
