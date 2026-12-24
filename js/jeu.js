// Le jeu : deviner si le Bitcoin monte ou descend en 10 secondes.
const DUREE_JEU = 10;
let serieJeu = 0;
let recordJeu = Number(lireReglage("record-jeu", 0)) || 0;
let partieEnCours = false;

// Donne "gagne", "perdu" ou "egalite".
function resultatJeu(choix, debut, fin) {
  if (debut === fin) return "egalite";
  const monte = fin > debut;
  return (choix === "monte") === monte ? "gagne" : "perdu";
}

function activerJeu(actif) {
  $("jeu-monte").disabled = !actif;
  $("jeu-descend").disabled = !actif;
}

function jouer(choix) {
  if (partieEnCours) {
    return;
  }
  if (!fluxOuvert) {
    $("message-jeu").textContent = "Il faut les prix en direct pour jouer.";
    return;
  }
  partieEnCours = true;
  activerJeu(false);
  const debut = prix.BTCUSDT.prix;
  let reste = DUREE_JEU;
  $("message-jeu").className = "";
  $("message-jeu").textContent = "Départ à " + formaterNombre(debut) + " $. Encore " + reste + " s...";

  const minuteur = setInterval(function () {
    reste--;
    if (reste > 0) {
      $("message-jeu").textContent = "Départ à " + formaterNombre(debut) + " $. Encore " + reste + " s...";
      return;
    }
    clearInterval(minuteur);
    finirPartie(choix, debut);
  }, 1000);
}

function finirPartie(choix, debut) {
  const fin = prix.BTCUSDT.prix;
  const resultat = resultatJeu(choix, debut, fin);
  const message = $("message-jeu");
  if (resultat === "gagne") {
    serieJeu++;
    message.className = "hausse";
    message.textContent = "Gagné ! Le prix est à " + formaterNombre(fin) + " $.";
  } else if (resultat === "perdu") {
    serieJeu = 0;
    message.className = "baisse";
    message.textContent = "Perdu ! Le prix est à " + formaterNombre(fin) + " $.";
  } else {
    message.textContent = "Égalité, le prix n'a pas bougé.";
  }
  if (serieJeu > recordJeu) {
    recordJeu = serieJeu;
    garderReglage("record-jeu", recordJeu);
    message.textContent += " Nouveau record !";
    lancerConfettis();
  }
  partieEnCours = false;
  activerJeu(true);
  afficherScore();
}

function afficherScore() {
  $("serie-jeu").textContent = serieJeu;
  $("record-jeu").textContent = recordJeu;
}

ajouterModule({
  demarrer: function () {
    afficherScore();
    $("jeu-monte").onclick = function () { jouer("monte"); };
    $("jeu-descend").onclick = function () { jouer("descend"); };
  },
  afficher: function () {
    if (prix.BTCUSDT) {
      ecrire($("prix-jeu"), formaterNombre(prix.BTCUSDT.prix) + " $");
    }
  }
});
