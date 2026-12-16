# Cryptexa

Convertisseur de cryptomonnaies en temps réel.

- 25 cryptos + EUR et USD
- Cours en direct avec le flux public **Binance** (WebSocket)
- Paire directe quand elle existe, sinon taux croisé par l'USDT : le chemin est toujours affiché
- Graphiques dessinés à la main dans un `<canvas>` (1J, 1S, 1M, 3M, 1A, TOUT)
- Si le flux se coupe, le taux garde son heure et le site le dit
- Liste de suivi (favoris) gardée dans le navigateur

JavaScript **sans aucun framework**, HTML et CSS.

## Lancer le projet

Ouvrir `index.html` dans un navigateur, ou lancer un petit serveur :

```bash
python -m http.server 8000
```

puis aller sur http://localhost:8000

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page |
| `js/monnaies.js` | La liste des 25 monnaies |
| `js/binance.js` | Les appels à Binance (prix, flux en direct, historique) |
| `js/conversion.js` | Le calcul du taux (direct, inverse ou croisé) |
| `js/graphique.js` | Le dessin du graphique |
| `js/app.js` | Relie tout ensemble |

## À faire

- [ ] Le CSS

Exercice du cours d'IA à Ynov.
