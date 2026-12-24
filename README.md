# Cryptexa

Convertisseur de cryptomonnaies en temps réel.

## Fonctionnalités

**Convertir**
- 25 cryptos + EUR et USD, cours en direct avec le flux public **Binance** (WebSocket)
- Paire directe quand elle existe, sinon taux croisé par l'USDT : le chemin est toujours affiché
- Montants rapides, copie du résultat, lien à partager
- Recherche rapide avec **Ctrl + K** : on peut écrire « 2 eth en eur »

**Analyser**
- Graphique en ligne ou en **bougies**, volumes, moyennes 7 / 25 et **RSI**
- Comparaison de deux monnaies, plein écran, image à télécharger
- Marché avec tri, mini-courbes, météo, export Excel et **carte de chaleur**
- **Carnet d'ordres** et **transactions en direct**, avec les baleines 🐋

**Simuler (sans argent réel)**
- **Portefeuille virtuel** : gains, pertes, répartition, sauvegarde
- **Machine à remonter le temps** : un achat unique ou tous les mois
- **Alertes de prix** avec son et notification
- **Jeu des 10 secondes**

**Confort**
- Thème sombre ou clair, utilisable au clavier (`/` pour chercher, `i` pour inverser)
- Si le flux se coupe, le taux garde son heure et le site le dit
- Installable comme une application quand il est en ligne en https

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
| `js/modules.js` | Lance toutes les fonctionnalités |
| `js/binance.js` | Les appels à Binance (prix, flux en direct, historique) |
| `js/conversion.js` | Le calcul du taux (direct, inverse ou croisé) |
| `js/indicateurs.js` | Moyennes mobiles, RSI, chiffres de la période |
| `js/simulations.js` | Le calcul des simulations |
| `js/phrases.js` | Comprend « 2 eth en eur » |
| `js/graphique.js` | Le dessin des graphiques |
| `js/app.js` | Le convertisseur, le marché, le suivi, et le démarrage |
| Les autres fichiers de `js/` | Une fonctionnalité par fichier (`portefeuille.js`, `alertes.js`, `jeu.js`...) |
| `css/style.css` | Le style, avec les deux thèmes |
| `tests/` | Les tests des calculs |

## À savoir

- Les prix viennent de Binance et sont donnés à titre d'information.
- Le site sert à apprendre : ce n'est pas un conseil d'investissement.
- Le dollar (USD) utilise le prix de l'USDT, qui vaut presque 1 dollar.

Exercice du cours d'IA à Ynov.
