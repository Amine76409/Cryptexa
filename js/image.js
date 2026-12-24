// Enregistre le graphique dans une image PNG, avec un titre.
function creerImage() {
  const source = $("canvas-graphique");
  const densite = window.devicePixelRatio || 1;
  const haut = 50 * densite;
  const image = document.createElement("canvas");
  image.width = source.width;
  image.height = source.height + haut;

  const ctx = image.getContext("2d");
  ctx.fillStyle = couleurCSS(source, "--fond");
  ctx.fillRect(0, 0, image.width, image.height);
  ctx.fillStyle = couleurCSS(source, "--texte");
  ctx.font = "bold " + 16 * densite + "px sans-serif";
  ctx.fillText($("titre-graphique").textContent + "  ·  " + periodeGraphique + "  ·  Cryptexa", 12 * densite, 30 * densite);
  ctx.drawImage(source, 0, haut);
  return image;
}

ajouterModule({
  demarrer: function () {
    $("image-graphique").onclick = function () {
      creerImage().toBlob(function (blob) {
        telecharger("cryptexa-" + monnaieGraphique + "-" + periodeGraphique + ".png", blob);
      });
    };
  }
});
