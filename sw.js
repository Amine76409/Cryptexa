// Garde une copie des pages du site, pour l'ouvrir même sans internet.
// On demande toujours la version en ligne d'abord : pas de vieille version bloquée.
// Les prix de Binance ne sont jamais gardés.
const CACHE = "cryptexa-1";

self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.map(function (nom) {
      if (nom.startsWith("cryptexa-") && nom !== CACHE) {
        return caches.delete(nom);
      }
    }));
  }));
});

self.addEventListener("fetch", function (evenement) {
  const demande = evenement.request;
  if (demande.method !== "GET" || new URL(demande.url).origin !== location.origin) {
    return;
  }
  evenement.respondWith(
    fetch(demande).then(function (reponse) {
      if (reponse.ok) {
        const copie = reponse.clone();
        evenement.waitUntil(caches.open(CACHE).then(function (c) { return c.put(demande, copie); }));
      }
      return reponse;
    }).catch(async function () {
      const copie = await caches.match(demande, { ignoreSearch: true });
      return copie || Response.error();
    })
  );
});
