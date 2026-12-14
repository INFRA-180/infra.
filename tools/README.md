# tools/ — contrôles, construction et version

`npm test` lance `release-audit.js`, qui exécute tous les contrôles ci-dessous (sauf mention).

## Version et publication

| Fichier | Rôle |
|---|---|
| `bump-version.js` | `npm run bump` : monte ensemble les trois versions (site, service worker, bibliothèque) |
| `release-audit.js` | chef des contrôles avant mise en ligne (`npm test`, et GitHub Actions) |
| `verify-public-boundary.js` | rien de privé dans `public/` (secrets, chemins, bases) |
| `check-live-site.js` | après publication : le site en ligne répond et porte la bonne version (GitHub Actions) |
| `check-data-schemas.js` | forme de chaque fichier de `public/data/` |
| `verify-audio-stability.js` | invariants audio et PWA (un seul `<audio>`, cache, mise à jour iPhone) |
| `generate-bibliotheque-thumbnails.js` | à la main : vignettes de la Bibliothèque |

## Tests

| Fichier | Ce qu'il vérifie |
|---|---|
| `test-audio-runtime.js` | moteur de lecture en bac à sable (horloge contrôlée) : enchaînement, reprise, radio |
| `test-spa-renderer.js` | navigation entre pages sans rechargement |
| `test-fluidity.js` | fluidité au changement de morceau (pas de « Chargement… ») |
| `test-audio-prefetch-cache.js`, `test-audio-prefetch-sw.js` | préchargement du morceau suivant et cache du service worker |
| `test-audio-telemetry-privacy.js` | télémétrie sans donnée privée |
| `test-audio-visualizer.js` | visualiseur du grand lecteur |
| `test-service-worker-update-lifecycle.js` | la nouvelle version arrive sur l'iPhone |
| `test-spa-page-cache.js`, `test-catalog-loader-startup.js` | cache des pages, démarrage du catalogue |
| `test-cover-square-contract.js` | pochettes carrées, une par album |
| `test-bibliotheque.js`, `test-bibliotheque-thumbnails.js`, `test-music-playlists.js`, `test-home-clips.js`, `test-home-album-swipe.js`, `test-favorites-page-ui.js`, `test-queue-reorder-input.js` | Bibliothèque, accueil, favoris, file d'attente |
| `test-samples.js` (+ `test-samples-auto.js`) | section Samples et moteur du Mix |
| `test-share-qr-ui.js`, `test-transport-pip.js`, `test-script-errors.js` | partage QR, image dans l'image, remontée des erreurs |
| `test-bump-version.js`, `test-code-text.js` | l'outil de version, la recherche dans le code |

## Dossiers

- `build/` : configuration Vite, ESLint, Prettier ; `app-entry.js` liste les modules de `src/js`.
- `lib/` : aides communes aux tests (chargement de scripts, recherche de texte dans le code).
- `visual/` : `npm run visual`, captures au pixel (Playwright) comparées à `visual/references/`.
- `fixtures/` : données d'exemple pour les tests.
