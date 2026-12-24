// Lit un réglage gardé dans le navigateur.
// S'il est absent ou abîmé, on donne la valeur par défaut.
function lireReglage(nom, parDefaut) {
  try {
    const texte = localStorage.getItem(nom);
    if (texte === null) {
      return parDefaut;
    }
    return JSON.parse(texte);
  } catch (erreur) {
    return parDefaut;
  }
}

function garderReglage(nom, valeur) {
  try {
    localStorage.setItem(nom, JSON.stringify(valeur));
  } catch (erreur) {
    // Stockage bloqué (navigation privée) : le site marche quand même.
  }
}

// Avant, la devise était gardée sans JSON : EUR au lieu de "EUR".
function lireDevise() {
  let texte = null;
  try {
    texte = localStorage.getItem("devise");
  } catch (erreur) {
    return "EUR";
  }
  return texte && texte.includes("USD") ? "USD" : "EUR";
}

// Garde seulement les codes que le site connaît.
function lireSuivies() {
  const liste = lireReglage("suivies", []);
  if (!Array.isArray(liste)) {
    return [];
  }
  return liste.filter(function (code) {
    return MONNAIES.some(function (m) { return m.code === code; });
  });
}
