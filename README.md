# Cryptexa

Convertisseur de cryptomonnaies en temps réel.

- 25 cryptos + EUR et USD
- Cours en direct avec le flux public **Binance** (WebSocket)
- Paire directe quand elle existe, sinon taux croisé par l'USDT : le chemin est toujours affiché
- Graphiques dessinés à la main dans un `<canvas>` (1J, 1S, 1M, 3M, 1A, TOUT)
- Si le flux se coupe, le taux garde son heure et le site le dit
- Prix et date au survol du graphique, variation sur la période
- Marché avec recherche, tri et résumé des hausses et des baisses
- Liste de suivi (favoris) et dernière conversion gardées dans le navigateur
- Montants rapides, copie du résultat et lien à partager
- Thème sombre ou clair, utilisable au clavier (`/` pour chercher, `i` pour inverser)

JavaScript **sans aucun framework**, HTML et CSS.

## Lancer le projet

Ouvrir `index.html` dans un navigateur, ou lancer un petit serveur :

```bash
python -m http.server 8000
```

puis aller sur http://localhost:8000

## Lancer les tests

Il faut Node.js 18 ou plus :

```bash
node --test
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page |
| `js/monnaies.js` | La liste des 25 monnaies |
| `js/stockage.js` | Les réglages gardés dans le navigateur |
| `js/binance.js` | Les appels à Binance (prix, flux en direct, historique) |
| `js/conversion.js` | Le calcul du taux (direct, inverse ou croisé) |
| `js/graphique.js` | Le dessin du graphique |
| `js/app.js` | Relie tout ensemble |
| `css/style.css` | Le style, avec les deux thèmes |
| `tests/` | Les tests du calcul des taux |

## À savoir

- Les prix viennent de Binance et sont donnés à titre d'information.
- Le dollar (USD) utilise le prix de l'USDT, qui vaut presque 1 dollar.

Exercice du cours d'IA à Ynov.
