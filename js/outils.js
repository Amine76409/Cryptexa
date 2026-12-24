// Petites fonctions utiles à plusieurs modules.

// Fait télécharger un fichier créé par le site.
function telecharger(nom, blob) {
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = nom;
  lien.click();
  setTimeout(function () { URL.revokeObjectURL(lien.href); }, 1000);
}
