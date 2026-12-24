const PERIODES = {
  "1J": { intervalle: "15m", limite: 96 },
  "1S": { intervalle: "2h", limite: 84 },
  "1M": { intervalle: "8h", limite: 90 },
  "3M": { intervalle: "1d", limite: 90 },
  "1A": { intervalle: "3d", limite: 122 },
  "TOUT": { intervalle: "1w", limite: 1000 }
};

// Donne au canvas la vraie taille de l'écran, sinon le dessin est flou.
function ajusterCanvas(canvas) {
  const style = getComputedStyle(canvas);
  const largeur = canvas.clientWidth - parseFloat(style.paddingLeft) * 2;
  const hauteur = canvas.clientHeight - parseFloat(style.paddingTop) * 2;
  const densite = window.devicePixelRatio || 1;

  canvas.width = Math.round(largeur * densite);
  canvas.height = Math.round(hauteur * densite);
  canvas.getContext("2d").setTransform(densite, 0, 0, densite, 0, 0);
  return { largeur: largeur, hauteur: hauteur };
}

const MARGE = 20;
const MARGE_BAS = 34; // place pour les dates

// Trouve le point le plus proche de la souris.
function pointSousSouris(canvas, points, x) {
  const style = getComputedStyle(canvas);
  const bord = parseFloat(style.paddingLeft);
  const largeur = canvas.clientWidth - bord * 2;
  const part = (x - bord - MARGE) / (largeur - 2 * MARGE);
  const i = Math.round(part * (points.length - 1));
  return Math.max(0, Math.min(points.length - 1, i));
}

// "survol" est le numéro du point à montrer (ou null).
function dessinerGraphique(canvas, points, survol) {
  const taille = ajusterCanvas(canvas);
  const ctx = canvas.getContext("2d");
  const largeur = taille.largeur;
  const hauteur = taille.hauteur;
  const marge = MARGE;

  ctx.clearRect(0, 0, largeur, hauteur);

  if (points.length < 2) {
    return;
  }

  let mini = points[0].prix;
  let maxi = points[0].prix;
  for (let i = 1; i < points.length; i++) {
    if (points[i].prix < mini) mini = points[i].prix;
    if (points[i].prix > maxi) maxi = points[i].prix;
  }
  if (maxi === mini) {
    maxi = mini + 1;
  }

  const monte = points[points.length - 1].prix >= points[0].prix;
  const couleurA = monte ? "#22d3ee" : "#ff4d6d";
  const couleurB = monte ? "#a855f7" : "#ff8a5c";

  const xs = [];
  const ys = [];
  for (let i = 0; i < points.length; i++) {
    xs.push(marge + (i / (points.length - 1)) * (largeur - 2 * marge));
    ys.push(hauteur - MARGE_BAS - ((points[i].prix - mini) / (maxi - mini)) * (hauteur - marge - MARGE_BAS));
  }

  const remplissage = ctx.createLinearGradient(0, marge, 0, hauteur);
  remplissage.addColorStop(0, monte ? "rgba(61, 123, 255, 0.35)" : "rgba(255, 77, 109, 0.35)");
  remplissage.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.beginPath();
  ctx.moveTo(xs[0], hauteur);
  for (let i = 0; i < xs.length; i++) {
    ctx.lineTo(xs[i], ys[i]);
  }
  ctx.lineTo(xs[xs.length - 1], hauteur);
  ctx.closePath();
  ctx.fillStyle = remplissage;
  ctx.fill();

  const trait = ctx.createLinearGradient(0, 0, largeur, 0);
  trait.addColorStop(0, couleurA);
  trait.addColorStop(1, couleurB);

  ctx.beginPath();
  for (let i = 0; i < xs.length; i++) {
    if (i === 0) {
      ctx.moveTo(xs[i], ys[i]);
    } else {
      ctx.lineTo(xs[i], ys[i]);
    }
  }
  ctx.strokeStyle = trait;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.shadowColor = couleurA;
  ctx.shadowBlur = 14;
  ctx.stroke();

  const dernierX = xs[xs.length - 1];
  const dernierY = ys[ys.length - 1];
  ctx.beginPath();
  ctx.arc(dernierX, dernierY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--texte");
  ctx.shadowColor = couleurB;
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.shadowBlur = 0;

  if (survol !== null && survol !== undefined) {
    ctx.beginPath();
    ctx.moveTo(xs[survol], 0);
    ctx.lineTo(xs[survol], hauteur);
    ctx.strokeStyle = "rgba(140, 155, 200, 0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(xs[survol], ys[survol], 5, 0, Math.PI * 2);
    ctx.fillStyle = couleurB;
    ctx.fill();
  }

  ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--texte-faible");
  ctx.font = "11px 'JetBrains Mono', monospace";
  ctx.fillText(formaterNombre(maxi), 4, 14);
  ctx.fillText(formaterNombre(mini), 4, hauteur - MARGE_BAS + 14);

  // Le début, le milieu et la fin de la période
  const milieu = Math.floor(points.length / 2);
  ctx.textAlign = "left";
  ctx.fillText(dateCourte(points, 0), xs[0], hauteur - 4);
  ctx.textAlign = "center";
  ctx.fillText(dateCourte(points, milieu), xs[milieu], hauteur - 4);
  ctx.textAlign = "right";
  ctx.fillText(dateCourte(points, points.length - 1), dernierX, hauteur - 4);
}

// L'heure pour une journée, le jour pour quelques mois, l'année au-delà.
function dateCourte(points, i) {
  const UN_JOUR = 24 * 3600 * 1000;
  const duree = points[points.length - 1].heure - points[0].heure;
  const date = new Date(points[i].heure);
  if (duree <= 2 * UN_JOUR) {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  if (duree <= 200 * UN_JOUR) {
    return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }
  return date.toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
}
