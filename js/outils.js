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
