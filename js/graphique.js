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

function couleurCSS(canvas, nom) {
  return getComputedStyle(canvas).getPropertyValue(nom).trim();
}

// Calcule où placer chaque point : e.xs[i] et e.y(prix)
function preparerEchelle(points, largeur, hauteur, bougies) {
  let mini = Infinity;
  let maxi = -Infinity;
  for (let i = 0; i < points.length; i++) {
    mini = Math.min(mini, bougies ? points[i].bas : points[i].prix);
    maxi = Math.max(maxi, bougies ? points[i].haut : points[i].prix);
  }
  if (maxi === mini) {
    maxi = mini + 1;
  }
  const xs = points.map(function (p, i) {
    return MARGE + (i / (points.length - 1)) * (largeur - 2 * MARGE);
  });
  function y(prix) {
    return hauteur - MARGE_BAS - ((prix - mini) / (maxi - mini)) * (hauteur - MARGE - MARGE_BAS);
  }
  return { mini: mini, maxi: maxi, xs: xs, y: y, largeur: largeur, hauteur: hauteur };
}

// options.mode   : "ligne" ou "bougies"
// options.survol : le numéro du point à montrer (ou null)
function dessinerGraphique(canvas, points, options) {
  const taille = ajusterCanvas(canvas);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, taille.largeur, taille.hauteur);
  if (points.length < 2) {
    return;
  }

  const bougies = options.mode === "bougies";
  const e = preparerEchelle(points, taille.largeur, taille.hauteur, bougies);

  if (options.volumes) {
    dessinerVolumes(ctx, canvas, points, e);
  }
  if (bougies) {
    dessinerBougies(ctx, canvas, points, e);
  } else {
    dessinerLigne(ctx, canvas, points, e);
  }
  if (options.moyennes) {
    dessinerMoyenne(ctx, points, e, 7, "#f5a623");
    dessinerMoyenne(ctx, points, e, 25, "#ec4899");
  }
  if (options.survol !== null) {
    dessinerSurvol(ctx, canvas, points, e, options.survol);
  }
  dessinerTextes(ctx, canvas, points, e);
}

function tracer(ctx, xs, ys) {
  ctx.beginPath();
  for (let i = 0; i < xs.length; i++) {
    if (i === 0) {
      ctx.moveTo(xs[i], ys[i]);
    } else {
      ctx.lineTo(xs[i], ys[i]);
    }
  }
}

function dessinerLigne(ctx, canvas, points, e) {
  const monte = points[points.length - 1].prix >= points[0].prix;
  const couleurA = monte ? "#22d3ee" : "#ff4d6d";
  const couleurB = monte ? "#a855f7" : "#ff8a5c";
  const ys = points.map(function (p) { return e.y(p.prix); });
  const bas = e.hauteur - MARGE_BAS;

  // Le dégradé sous la courbe
  const remplissage = ctx.createLinearGradient(0, MARGE, 0, bas);
  remplissage.addColorStop(0, monte ? "rgba(61, 123, 255, 0.35)" : "rgba(255, 77, 109, 0.35)");
  remplissage.addColorStop(1, "rgba(61, 123, 255, 0)");
  tracer(ctx, e.xs, ys);
  ctx.lineTo(e.xs[e.xs.length - 1], bas);
  ctx.lineTo(e.xs[0], bas);
  ctx.closePath();
  ctx.fillStyle = remplissage;
  ctx.fill();

  const trait = ctx.createLinearGradient(0, 0, e.largeur, 0);
  trait.addColorStop(0, couleurA);
  trait.addColorStop(1, couleurB);
  tracer(ctx, e.xs, ys);
  ctx.strokeStyle = trait;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.shadowColor = couleurA;
  ctx.shadowBlur = 14;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(e.xs[e.xs.length - 1], ys[ys.length - 1], 4.5, 0, Math.PI * 2);
  ctx.fillStyle = couleurCSS(canvas, "--texte");
  ctx.fill();
  ctx.shadowBlur = 0;
}

// Une bougie : le trait va du plus bas au plus haut,
// le rectangle va de l'ouverture à la fermeture.
function dessinerBougies(ctx, canvas, points, e) {
  const vert = couleurCSS(canvas, "--vert");
  const rouge = couleurCSS(canvas, "--rouge");
  const largeur = Math.max(1, (e.largeur - 2 * MARGE) / points.length * 0.65);

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const couleur = p.prix >= p.ouverture ? vert : rouge;
    ctx.strokeStyle = couleur;
    ctx.fillStyle = couleur;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(e.xs[i], e.y(p.haut));
    ctx.lineTo(e.xs[i], e.y(p.bas));
    ctx.stroke();
    const y1 = e.y(Math.max(p.ouverture, p.prix));
    const y2 = e.y(Math.min(p.ouverture, p.prix));
    ctx.fillRect(e.xs[i] - largeur / 2, y1, largeur, Math.max(1, y2 - y1));
  }
}

function dessinerMoyenne(ctx, points, e, n, couleur) {
  const prix = points.map(function (p) { return p.prix; });
  const moyennes = moyenneMobile(prix, n);
  const xs = [];
  const ys = [];
  for (let i = 0; i < moyennes.length; i++) {
    if (moyennes[i] !== null) {
      xs.push(e.xs[i]);
      ys.push(e.y(moyennes[i]));
    }
  }
  tracer(ctx, xs, ys);
  ctx.strokeStyle = couleur;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Les volumes échangés : des barres en bas du graphique.
function dessinerVolumes(ctx, canvas, points, e) {
  let maxi = 0;
  for (let i = 0; i < points.length; i++) {
    maxi = Math.max(maxi, points[i].volume);
  }
  if (maxi === 0) {
    return;
  }
  const largeur = Math.max(1, (e.largeur - 2 * MARGE) / points.length * 0.65);
  const bas = e.hauteur - MARGE_BAS;
  const vert = couleurCSS(canvas, "--vert");
  const rouge = couleurCSS(canvas, "--rouge");
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const h = (p.volume / maxi) * (bas - MARGE) * 0.3;
    ctx.fillStyle = p.prix >= p.ouverture ? vert : rouge;
    ctx.fillRect(e.xs[i] - largeur / 2, bas - h, largeur, h);
  }
  ctx.globalAlpha = 1;
}

function dessinerSurvol(ctx, canvas, points, e, i) {
  ctx.beginPath();
  ctx.moveTo(e.xs[i], 0);
  ctx.lineTo(e.xs[i], e.hauteur - MARGE_BAS);
  ctx.strokeStyle = "rgba(140, 155, 200, 0.6)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(e.xs[i], e.y(points[i].prix), 5, 0, Math.PI * 2);
  ctx.fillStyle = couleurCSS(canvas, "--or");
  ctx.fill();
}

function dessinerTextes(ctx, canvas, points, e) {
  ctx.fillStyle = couleurCSS(canvas, "--texte-faible");
  ctx.font = "11px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText(formaterNombre(e.maxi), 4, 14);
  ctx.fillText(formaterNombre(e.mini), 4, e.hauteur - MARGE_BAS + 14);

  // Le début, le milieu et la fin de la période
  const milieu = Math.floor(points.length / 2);
  const fin = points.length - 1;
  ctx.fillText(dateCourte(points, 0), e.xs[0], e.hauteur - 4);
  ctx.textAlign = "center";
  ctx.fillText(dateCourte(points, milieu), e.xs[milieu], e.hauteur - 4);
  ctx.textAlign = "right";
  ctx.fillText(dateCourte(points, fin), e.xs[fin], e.hauteur - 4);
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

// Le RSI dans son propre canvas, avec les limites 30 et 70.
function dessinerRSI(canvas, points) {
  const taille = ajusterCanvas(canvas);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, taille.largeur, taille.hauteur);
  const rsi = calculerRSI(points.map(function (p) { return p.prix; }), 14);
  function y(v) {
    return taille.hauteur - (v / 100) * taille.hauteur;
  }

  ctx.fillStyle = "rgba(168, 85, 247, 0.12)";
  ctx.fillRect(MARGE, y(70), taille.largeur - 2 * MARGE, y(30) - y(70));

  const xs = [];
  const ys = [];
  for (let i = 0; i < rsi.length; i++) {
    if (rsi[i] !== null) {
      xs.push(MARGE + (i / (rsi.length - 1)) * (taille.largeur - 2 * MARGE));
      ys.push(y(rsi[i]));
    }
  }
  tracer(ctx, xs, ys);
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 2;
  ctx.stroke();

  const dernier = rsi[rsi.length - 1];
  ctx.fillStyle = couleurCSS(canvas, "--texte-faible");
  ctx.font = "11px 'JetBrains Mono', monospace";
  ctx.fillText("70", 2, y(70) + 4);
  ctx.fillText("30", 2, y(30) + 4);
  if (dernier !== null && dernier !== undefined) {
    ctx.textAlign = "right";
    ctx.fillText("RSI " + Math.round(dernier), taille.largeur - 4, 12);
  }
}

// Dessine plusieurs courbes sur la même échelle.
// series : [{ nom, couleur, points: [{ heure, valeur }] }]
function dessinerCourbes(canvas, series, formater) {
  const taille = ajusterCanvas(canvas);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, taille.largeur, taille.hauteur);

  let mini = Infinity, maxi = -Infinity, debut = Infinity, fin = -Infinity;
  series.forEach(function (s) {
    s.points.forEach(function (p) {
      mini = Math.min(mini, p.valeur);
      maxi = Math.max(maxi, p.valeur);
      debut = Math.min(debut, p.heure);
      fin = Math.max(fin, p.heure);
    });
  });
  if (fin <= debut) {
    return;
  }
  if (maxi === mini) {
    maxi = mini + 1;
  }
  function x(heure) {
    return MARGE + (heure - debut) / (fin - debut) * (taille.largeur - 2 * MARGE);
  }
  function y(v) {
    return taille.hauteur - MARGE_BAS - (v - mini) / (maxi - mini) * (taille.hauteur - 2 * MARGE - MARGE_BAS);
  }

  ctx.font = "11px 'JetBrains Mono', monospace";
  let decalage = 4;
  series.forEach(function (s) {
    tracer(ctx, s.points.map(function (p) { return x(p.heure); }), s.points.map(function (p) { return y(p.valeur); }));
    ctx.strokeStyle = s.couleur;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.stroke();
    // La légende en haut
    ctx.fillStyle = s.couleur;
    ctx.fillRect(decalage, 5, 10, 10);
    ctx.fillText(s.nom, decalage + 15, 14);
    decalage += ctx.measureText(s.nom).width + 32;
  });

  const bornes = [{ heure: debut }, { heure: fin }];
  ctx.fillStyle = couleurCSS(canvas, "--texte-faible");
  ctx.fillText(formater(maxi), 4, 30);
  ctx.fillText(formater(mini), 4, taille.hauteur - MARGE_BAS + 14);
  ctx.fillText(dateCourte(bornes, 0), MARGE, taille.hauteur - 4);
  ctx.textAlign = "right";
  ctx.fillText(dateCourte(bornes, 1), taille.largeur - MARGE, taille.hauteur - 4);
}
