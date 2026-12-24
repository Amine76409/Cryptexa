// Chaque fonctionnalité est un module. Il peut avoir 3 fonctions :
//   demarrer()  : une fois, quand les premiers prix sont là
//   afficher()  : à chaque fois que les prix changent
//   graphique() : quand on change de monnaie dans le graphique
const modules = [];
let modulesPrets = false;

function ajouterModule(module) {
  modules.push(module);
}

// Lance une fonction de tous les modules. Si un module a un problème,
// les autres continuent.
function lancerModules(nom) {
  if (!modulesPrets) {
    return;
  }
  for (let i = 0; i < modules.length; i++) {
    if (modules[i][nom]) {
      try {
        modules[i][nom]();
      } catch (erreur) {
        console.error("Problème dans un module :", erreur);
      }
    }
  }
}
