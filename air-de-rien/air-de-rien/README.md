# L’Air de rien
Site statique en français, conçu pour les 70 ans de Bruno. Deux thèmes, radio permanente, cartes IGN, données Banque mondiale, observations GBIF, podcasts, métronome, jeux et chronologie.

## Publication gratuite sur GitHub Pages
1. Décompresser l’archive. Créer un dépôt GitHub public nommé `air-de-rien` (branche `main`).
2. Copier **le contenu** du dossier dans la racine du dépôt, y compris `.github/workflows/pages.yml` et `.nojekyll`. Le plus simple sur Mac est d’utiliser GitHub Desktop ou git, car les fichiers cachés ne sont pas toujours visibles dans le Finder. `index.html` doit être à la racine.
3. Dans Settings → Pages → Build and deployment → Source, choisir **GitHub Actions**. Dans Actions, sélectionner « Publier L'Air de rien », puis Run workflow si nécessaire. L’adresse de publication est affichée par GitHub Pages.
4. Le workflow actualise le RSS de La Terre au carré avant publication et tous les jours à 06:45 UTC. Si le flux échoue, le reste du site est publié. Aucune clé API requise. Les horaires GitHub peuvent être retardés ; les tâches planifiées des dépôts inactifs peuvent être désactivées.

## Essai local
`python3 -m http.server 8000` dans le dossier, puis ouvrir `http://localhost:8000`. Pour alimenter les podcasts localement : `python3 scripts/refresh.py` (connexion Internet nécessaire).

## Sources et limites
- IGN Géoplateforme WMTS : plan, orthophotos récentes et historiques 1950–1965, forêts publiques et inventaire forestier. Couverture et échelles variables. Leaflet 1.9.4 via unpkg.
- Banque mondiale WDI : données réelles chargées à la demande ; aucune interpolation. Les séries et pays disponibles varient. Les noms hors sélection initiale peuvent être en anglais (source API).
- GBIF : observations géolocalisées publiques, non exhaustives, pas nécessairement récentes. La sélection du jour tourne parmi les résultats reçus.
- Radio France : flux audio directs, RSS La Terre au carré. Recherche d’épisodes via catalogue Apple ; lecture et CORS dépendent des fournisseurs. Pas de garantie de disponibilité.
- Les jeux tournent parmi 30 mots et cinq devinettes ; pas de service de mots croisés. Les repères historiques sont une sélection éditoriale, pas des archives exhaustives. La carte ne fournit pas de couche spécifique de santé forestière. Le pupitre contient un exercice original et un lecteur PDF local, sans catalogue commercial. Les fichiers PDF personnels ne sont pas envoyés au serveur.
- Les données externes nécessitent Internet. Les préférences de couleurs sont enregistrées localement. Pas de collecte d’informations par le site ; les fournisseurs externes reçoivent les requêtes habituelles du navigateur.
- Ne pas publier de photos de famille ou d’informations confidentielles dans le dépôt public.

## Vérification
Le code JavaScript est vérifié avec `node --check` et Python avec `py_compile`. Les services distants et la lecture audio doivent être testés sur le site publié ; un contrôle syntaxique ne garantit pas leur disponibilité. Aucun déploiement n’est effectué automatiquement depuis ChatGPT.
