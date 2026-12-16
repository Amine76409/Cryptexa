const PERIODES = {
  "1J": { intervalle: "15m", limite: 96 },
  "1S": { intervalle: "2h", limite: 84 },
  "1M": { intervalle: "8h", limite: 90 },
  "3M": { intervalle: "1d", limite: 90 },
  "1A": { intervalle: "3d", limite: 122 },
  "TOUT": { intervalle: "1w", limite: 1000 }
};

function dessinerGraphique(canvas, points) {
  const ctx = canvas.getContext("2d");
  const largeur = canvas.width;
  const hauteur = canvas.height;
  const marge = 20;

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
  ctx.strokeStyle = monte ? "green" : "red";
  ctx.lineWidth = 2;

  ctx.beginPath();
  for (let i = 0; i < points.length; i++) {
    const x = marge + (i / (points.length - 1)) * (largeur - 2 * marge);
    const y = hauteur - marge - ((points[i].prix - mini) / (maxi - mini)) * (hauteur - 2 * marge);
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  ctx.fillStyle = "gray";
  ctx.font = "12px sans-serif";
  ctx.fillText(formaterNombre(maxi), 2, 12);
  ctx.fillText(formaterNombre(mini), 2, hauteur - 4);
}
