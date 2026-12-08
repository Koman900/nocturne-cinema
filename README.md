# NOCTURNE — Application de découverte de films

Application web responsive de consultation et de recherche de films, réalisée avec HTML, CSS, JavaScript ES modules, Vite et l'API OMDb.
## Dépôt GitHub

Retrouvez le code source du projet Nocturne sur GitHub :

https://github.com/Koman900/nocturne-cinema
## Fonctionnalités

- Accueil avec une sélection éditoriale de films et un chargement progressif.
- Recherche dynamique avec temporisation (debounce), sans rechargement de page.
- Pagination OMDb avec bouton « Charger plus ».
- Fiche détaillée par identifiant IMDb : synopsis complet, genre, acteurs, réalisateur, notes et date de sortie DVD formatée en français.
- Gestion des erreurs réseau/API, des posters absents et des paramètres manquants.
- Interface responsive mobile-first, navigation clavier et préférences de réduction des animations.

> **Précision sur les tendances :** OMDb ne propose pas de classement officiel « tendances ». La page d'accueil utilise donc une sélection éditoriale de titres connus récupérés en direct par identifiant IMDb. Elle ne prétend pas représenter un classement de popularité.

## Prérequis

- Node.js (version 20 ou supérieure recommandée)
- npm
- Une clé API OMDb

## Installation

1. Décompresser le projet.
2. Ouvrir le dossier `cinema-project` dans VS Code.
3. Dans un terminal à la racine du projet, exécuter :

```bash
npm install
```

4. Copier `.env.example` et renommer la copie en `.env`.
5. Ouvrir `.env` et remplacer la valeur par votre clé personnelle :

```env
VITE_OMDB_API_KEY=votre_cle_personnelle
```

6. Démarrer le serveur :

```bash
npm start
```

7. Ouvrir l'adresse locale indiquée par Vite (généralement `http://localhost:5173`).

Ne pas ouvrir les fichiers HTML directement avec `file://` : le projet doit être servi par un serveur HTTP.

## Production

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient la version compilée.

## Organisation

```text
cinema-project/
├── index.html
├── search.html
├── movie.html
├── src/
│   ├── css/style.css
│   └── js/
│       ├── api.js
│       ├── ui.js
│       ├── home.js
│       ├── search.js
│       └── movie.js
├── public/images/
├── .env.example
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

## API OMDb utilisée

- Recherche : `?s=nom&type=movie&page=1`
- Détails : `?i=tt...&plot=full`
- Paramètre de pagination : `page` (10 résultats par page dans la réponse de recherche).

Documentation officielle : https://www.omdbapi.com/

Demande de clé : https://www.omdbapi.com/apikey.aspx

La clé est injectée par Vite dans le code client : elle ne doit pas être considérée comme un secret dans une application front-end. Pour un déploiement public, prévoir un backend/proxy si la protection de la clé est nécessaire.

## Git : proposition d'organisation

Le dépôt doit rester **privé jusqu'à la date d'échéance Moodle**, conformément à la consigne.

Branches conseillées :
- `main` : version stable et livrable.
- `develop` : intégration des fonctionnalités.
- `feature/home` : page d'accueil.
- `feature/search` : recherche et pagination.
- `feature/movie-details` : fiche détaillée.
- `feature/responsive` : adaptation et accessibilité.

Exemples de messages de commit :
- `chore: initialise le projet Vite`
- `feat: crée la structure des trois pages`
- `feat: affiche la sélection de films sur l'accueil`
- `feat: ajoute la recherche dynamique OMDb`
- `feat: affiche les détails complets d'un film`
- `style: améliore le responsive mobile`
- `fix: gère les erreurs et les affiches manquantes`
- `docs: complète le guide d'installation`

Exemple de démarrage Git :

```bash
git init
git add .
git commit -m "chore: initialise le projet Nocturne"
git branch -M main
git checkout -b develop
```

Créer ensuite le dépôt GitHub en **privé**, ajouter le remote communiqué par GitHub, puis pousser les branches. Ne jamais ajouter `.env` au dépôt.

## Contrôle avant rendu

- [ ] La clé API est valide et placée dans `.env`.
- [ ] Les trois pages sont accessibles via le serveur HTTP.
- [ ] L'accueil affiche au moins trois films réels.
- [ ] Le bouton d'accueil charge une nouvelle sélection.
- [ ] La recherche se met à jour sans rechargement.
- [ ] Le bouton de recherche charge la page suivante.
- [ ] Chaque carte mène à `movie.html?id=...`.
- [ ] La fiche affiche le synopsis complet, genre et acteurs.
- [ ] Les notes et la date DVD sont affichées si l'API les fournit.
- [ ] Test mobile, tablette et desktop effectué.
- [ ] `npm run build` se termine sans erreur.
- [ ] Le dépôt GitHub est privé avant l'échéance.
- [ ] Le lien GitHub figure dans ce README.
- [ ] L'archive ZIP finale est déposée sur Moodle.

## Crédits

Les informations de films sont récupérées depuis The Open Movie Database (OMDb). Les affiches et données restent soumises aux conditions d'utilisation de leur source.
