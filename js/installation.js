// Le site peut s'installer comme une application quand il est en ligne (https).
// Pas sur localhost : ça pourrait gêner tes autres projets.
if (location.protocol === "https:" && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(function () {
    // Le site marche quand même sans.
  });
}
