# SITE INFRA.

Site public et application web (PWA) de musique d'INFRA : https://infra-180.github.io/infra./

Seul le dossier `public/` est publié. La musique n'est pas dans ce dépôt : elle est servie par Cloudflare
(R2 + Worker `infra180-api`), à partir de la bibliothèque Musique d'INFRA.

## Démarrer

Prérequis : Node.js 20+, Python 3.

```bash
git clone https://github.com/INFRA-180/infra..git
cd infra.
npm ci          # outils de construction et de test (Vite, ESLint, Playwright…)
npm test        # lint, construction, puis tous les contrôles
npm run dev     # site sur http://localhost:8080
```

## Où sont les choses

| Quoi | Où |
|---|---|
| Pages publiées | `public/` (accueil `public/index.html`) |
| Code assemblé | `src/js/` → construit par Vite (`npm run build`, `npm run watch`) dans `public/assets/js/app.js`. Ce fichier construit est **suivi par Git** : le reconstruire avant chaque commit |
| Scripts servis tels quels | `public/assets/js/` : `bibliotheque.js`, `samples.js`, `samples-mix-*.js`, `credits.js`, `accueil.js`, `applications.js`, `sphragis.js`, `scripts.admin.js` (chargés à la demande par `app.js`) |
| Style | `public/assets/css/styles.css` (principal), `samples-mix.css`, `applications.css`, `sphragis.css` |
| Données | `public/data/` (`tracks.json`, `playlists.json`, `samples.json`, `credits.json`…) |
| Service Worker | `public/sw.js` |
| Moteur audio | `src/js/audio-core.js`, `src/js/audio-radio/` (préchargement), `src/js/runtime/` |
| Lecteur | `src/js/transport-ui/`, `src/js/now-playing.js` |
| Contrôles, construction, version | `tools/` (détail : `tools/README.md`) |
| Notes de travail | `DOCS/IMPLEMENTATION_NOTES.md` (dernières décisions en haut), `DOCS/LOTS/` |

### Qui fabrique quoi

Ces fichiers de `public/` sont **générés** par des outils privés (`_private/tools/`, hors dépôt, jamais publiés) :

| Fichiers | Généré par |
|---|---|
| `public/music/*-infra.html` (pages album), `public/playlists/*.html`, `public/data/tracks.json` | `_private/tools/sync-itunes-r2-catalog.js` (synchro Musique → Cloudflare → pages) |
| `public/llms.txt`, `public/llm/` | `_private/tools/build-llm.py` |
| `public/data/credits.json` | `_private/tools/credits/build-credits.py` |
| `public/data/samples.json` | `INVENTAIRE_SAMPLES/_outils/publie.py` (hors dépôt) |

La mise à jour automatique (Musique surveillée en lecture seule, préparation, page de validation sur
`http://localhost:8781`, publication après le oui d'INFRA) est pilotée par `_private/tools/auto/orchestre.py`.

## Publier une version

```bash
npm run bump    # monte la version partout (pages, service worker, cache)
npm test
git commit …    # un sujet par commit
git push        # GitHub Actions : contrôles, mise en ligne, puis vérification du site en ligne
```

Après le push, vérifier le déploiement (`gh run list --workflow deploy-pages.yml`) : « poussé » n'est pas
« en ligne ». La validation finale se fait sur l'iPhone d'INFRA.

Les secrets, bases SQLite, outils privés, sauvegardes et sources Musique restent hors du dépôt.
Règles détaillées : `DOCS/GIT_WORKFLOW.md`.
