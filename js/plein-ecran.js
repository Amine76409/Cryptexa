// Le graphique en plein écran.
ajouterModule({
  demarrer: function () {
    if (!document.fullscreenEnabled) {
      $("plein-ecran").hidden = true;
      return;
    }
    $("plein-ecran").onclick = function () {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        $("graphique").requestFullscreen();
      }
    };
    document.addEventListener("fullscreenchange", function () {
      $("plein-ecran").textContent = document.fullscreenElement ? "Quitter" : "Plein écran";
      redessiner();
    });
  }
});
