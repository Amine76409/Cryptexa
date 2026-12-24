// Petites fonctions utiles à plusieurs modules.

// Fait télécharger un fichier créé par le site.
function telecharger(nom, blob) {
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = nom;
  lien.click();
  setTimeout(function () { URL.revokeObjectURL(lien.href); }, 1000);
}

// Transforme un tableau en texte CSV qui s'ouvre bien dans Excel français.
function creerCSV(lignes) {
  const texte = lignes.map(function (ligne) {
    return ligne.map(function (v) {
      const t = typeof v === "number" ? String(v).replace(".", ",") : String(v);
      return '"' + t.replaceAll('"', '""') + '"';
    }).join(";");
  }).join("\r\n");
  return new Blob(["\ufeff" + texte], { type: "text/csv;charset=utf-8" });
}

// Remplit une liste déroulante avec les 25 monnaies.
function remplirMonnaies(id) {
  for (let i = 0; i < MONNAIES.length; i++) {
    $(id).add(new Option(MONNAIES[i].nom + " (" + MONNAIES[i].code + ")", MONNAIES[i].code));
  }
}

// Crée une ligne de liste : un texte et une croix pour l'enlever.
function creerLigne(texte, nomSuppression, supprimer) {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = texte;
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "retirer";
  bouton.textContent = "×";
  bouton.setAttribute("aria-label", nomSuppression);
  bouton.onclick = supprimer;
  li.append(span, bouton);
  return li;
}
