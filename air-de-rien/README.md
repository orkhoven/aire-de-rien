# L’Air de rien
Site statique en français, conçu pour les 70 ans de Bruno. Deux thèmes, radio permanente, cartes IGN, données Banque mondiale, observations GBIF, podcasts, métronome, jeux et chronologie.

## Publication sur GitHub Pages (dépôt existant)
Le site publié se trouve dans le sous-dossier `air-de-rien/` du dépôt `orkhoven/aire-de-rien`. Conserver cette structure pour ne pas modifier l'adresse actuelle : https://orkhoven.github.io/aire-de-rien/air-de-rien/.

La page active est `index.html`, qui contient les styles et le JavaScript des rubriques. Les fichiers historiques `app.js` et `style.css` sont conservés, mais ne sont pas chargés par cette page.

## Essai local
Depuis la racine du dépôt, lancer `python3 -m http.server 8000` et ouvrir `http://localhost:8000/air-de-rien/`. La rubrique Culture utilise les lecteurs Apple Podcasts intégrés. L'ancien script `scripts/refresh.py` reste dans le dépôt mais n'est pas utilisé par cette page.

## Sources et limites
- IGN Géoplateforme WMTS : plan, orthophotos récentes et historiques 1950–1965, forêts publiques et inventaire forestier. Couverture et échelles variables. Leaflet 1.9.4 via unpkg.
- Banque mondiale WDI : données réelles chargées à la demande ; aucune interpolation. Les séries et pays disponibles varient. Les noms hors sélection initiale peuvent être en anglais (source API).
- GBIF : observations géolocalisées publiques, non exhaustives, pas nécessairement récentes. La sélection du jour tourne parmi les résultats reçus.
- Radio France : flux audio directs, lecteurs Apple Podcasts intégrés ; lecture et CORS dépendent des fournisseurs. Pas de garantie de disponibilité.
- Les jeux tournent parmi 30 mots et cinq devinettes ; pas de service de mots croisés. Les repères historiques sont une sélection éditoriale, pas des archives exhaustives. La carte ne fournit pas de couche spécifique de santé forestière. Le pupitre contient un exercice original et un lecteur PDF local, sans catalogue commercial. Les fichiers PDF personnels ne sont pas envoyés au serveur.
- Les données externes nécessitent Internet. Les préférences de couleurs sont enregistrées localement. Pas de collecte d’informations par le site ; les fournisseurs externes reçoivent les requêtes habituelles du navigateur.
- Ne pas publier de photos de famille ou d’informations confidentielles dans le dépôt public.

## Vérification
Le code JavaScript est vérifié avec `node --check` et Python avec `py_compile`. Les services distants et la lecture audio doivent être testés sur le site publié ; un contrôle syntaxique ne garantit pas leur disponibilité. Les tests de la PWA se lancent avec `node --test air-de-rien/tests/pwa.test.js` depuis la racine du dépôt.

## Application Android (PWA)
Le site est installable sur Android, sans passer par le Play Store. Ouvrir l’adresse publiée dans Chrome, puis « Installer l’application » dans l’en-tête (ou dans le menu ⋮ de Chrome). Confirmer l’installation. Le même site reste accessible dans les autres navigateurs.

Le manifeste et le service worker utilisent des chemins relatifs pour fonctionner dans le sous-dossier GitHub Pages `/air-de-rien/air-de-rien/`. Après une première visite en ligne et la mise en cache du site, les jeux, la chronologie et le contenu statique sont disponibles hors connexion. Radio, podcasts, cartes et observations/indicateurs en direct nécessitent Internet. Les services externes ne sont pas mis en cache. Le réseau est prioritaire pour les fichiers de l'application ; incrémenter la version de cache dans `sw.js` lors d'une modification de la liste des ressources.

Pour tester localement : depuis la racine du dépôt, lancer `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000/air-de-rien/` dans Chrome. Vérifier le manifeste et le service worker dans les outils de développement, activer le mode hors connexion après le premier chargement, recharger, puis vérifier les jeux et la chronologie. Après publication, confirmer l'installation et le son sur le téléphone Android réel.
