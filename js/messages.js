// Affiche un petit message en bas de l'écran pendant 5 secondes.
function afficherMessage(texte, genre) {
  const message = document.createElement("p");
  message.textContent = texte;
  message.className = genre || "";
  $("messages").appendChild(message);
  setTimeout(function () { message.remove(); }, 5000);
}
