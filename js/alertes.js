// Les alertes de prix, gardées dans le navigateur.
// Une alerte : { code, sens: "dessus" ou "dessous", prix, devise }
let alertes = lireReglage("alertes", []);
if (!Array.isArray(alertes)) {
  alertes = [];
}

function alerteAtteinte(alerte, prixActuel) {
  return alerte.sens === "dessus" ? prixActuel >= alerte.prix : prixActuel <= alerte.prix;
}

function texteAlerte(a) {
  return nomMonnaie(a.code) + (a.sens === "dessus" ? " au-dessus de " : " en dessous de ") +
    formaterNombre(a.prix) + " " + a.devise;
}

function garderAlertes() {
  garderReglage("alertes", alertes);
  $("liste-alertes").replaceChildren(...alertes.map(function (a) {
    return creerLigne("🔔 " + texteAlerte(a), "Supprimer l'alerte " + texteAlerte(a), function () {
      alertes = alertes.filter(function (b) { return b !== a; });
      garderAlertes();
    });
  }));
}

function prevenir(texte) {
  afficherMessage("🔔 " + texte, "attention");
  jouerSon();
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Cryptexa", { body: texte, icon: "icone.svg" });
  }
}

// Deux petites notes, sans fichier audio.
function jouerSon() {
  try {
    const audio = new AudioContext();
    [660, 880].forEach(function (frequence, i) {
      const note = audio.createOscillator();
      const volume = audio.createGain();
      note.frequency.value = frequence;
      volume.gain.value = 0.08;
      note.connect(volume).connect(audio.destination);
      note.start(audio.currentTime + i * 0.18);
      note.stop(audio.currentTime + i * 0.18 + 0.15);
    });
    setTimeout(function () { audio.close(); }, 1000);
  } catch (erreur) {
    // Pas de son sur ce navigateur : le message suffit.
  }
}

// Montre le bouton seulement si on n'a pas encore choisi.
function preparerNotifications() {
  const bouton = $("activer-notifications");
  bouton.hidden = !("Notification" in window) || Notification.permission !== "default";
  bouton.onclick = async function () {
    await Notification.requestPermission();
    preparerNotifications();
  };
}

ajouterModule({
  demarrer: function () {
    remplirMonnaies("alerte-code");
    garderAlertes();
    preparerNotifications();
    $("form-alerte").onsubmit = function (evenement) {
      evenement.preventDefault();
      const valeur = parseFloat($("alerte-prix").value);
      if (!(valeur > 0)) {
        afficherMessage("Écris un prix plus grand que 0.", "attention");
        return;
      }
      alertes.push({ code: $("alerte-code").value, sens: $("alerte-sens").value, prix: valeur, devise: devise });
      $("alerte-prix").value = "";
      garderAlertes();
    };
  },

  afficher: function () {
    ecrire($("alertes").querySelector("label:nth-of-type(3)").firstChild, "Prix en " + devise + " ");
    const atteintes = alertes.filter(function (a) {
      const taux = trouverTaux(a.code, a.devise);
      return taux && alerteAtteinte(a, taux.taux);
    });
    if (atteintes.length === 0) {
      return;
    }
    // Une alerte ne sonne qu'une fois.
    alertes = alertes.filter(function (a) { return !atteintes.includes(a); });
    garderAlertes();
    atteintes.forEach(function (a) { prevenir(texteAlerte(a)); });
  }
});
