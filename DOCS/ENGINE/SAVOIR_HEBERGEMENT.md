# Savoir — hébergement, secours et app locale (16/12/2026)

Niveaux : **mémoire · résumé · lu · essayé**.

## Ce qui tourne aujourd'hui (lu, code local)
- Pages : GitHub Pages seul (`.github/workflows/deploy-pages.yml` : audit, envoi de `public/`, attente de l'archive, publication, `tools/check-live-site.js`).
- Musique : R2 `infra-audio` derrière `infra180-api.pages.dev` (Worker `infra180-audio`, `_private/`). La source est la bibliothèque Musique du Mac, envoyée par `_private/tools/sync-itunes-r2-catalog.js` (lancé tout seul par `com.infra.audio-auto-sync.plist`), qui régénère aussi les pages album, playlists et `tracks.json`.
- Donc : GitHub tombe → plus de pages, la musique reste ; Cloudflare tombe → pages en ligne mais muettes.
- Adresses en dur : balises de partage (canonical, og) vers github.io ; `TELEMETRY_ALLOWED_ORIGINS` du Worker ; `infra180-api.pages.dev` dans `src/js/track-actions.js`. Manifeste et service worker relatifs (`./`).
- Sauvegardes : zips manuels `SITE_INFRA./BACKUPS/`, miroir git local `APP_NETWORK/GIT/remotes/SITE.git`.
- Aucune app Swift ne reprend le site. La plus proche : INFRA_MUSIQUE (Mac, maquette, discographie depuis les disques SAVE) — lot d'une autre session, ne pas y toucher sans accord.

## Pannes connues (résumé)
- GitHub 2025-2026 : plusieurs incidents de quelques heures (le pire environ 9 h, octobre 2025) ; surtout la publication (Actions) qui s'arrête, le site déjà en ligne reste en général.
- Cloudflare : 18/11/2025 (environ 2 à 6 h selon les sources), 5/12/2025 (25 min).

## Comment font les gens (résumé, sauf mention)
- Deux hébergeurs nourris par la même construction, bascule à la main par le nom de domaine. Bascule automatique : Cloudflare Load Balancing, environ 5 $/mois.
- Cloudflare Pages gratuit : 20 000 fichiers, 25 Mio par fichier, 500 constructions/mois (**lu**, limits, 28/11/2026). Le site : 745 fichiers, 31 Mo.
- Envoi direct depuis le Mac (`wrangler pages deploy`) : un projet en envoi direct ne peut jamais passer en lien Git ; Cloudflare conseille désormais Workers Static Assets pour un nouveau site statique (**lu**, direct-upload, 30/11/2026).
- Changer d'adresse = nouvelle mémoire (favoris, réglages, app installée sur l'iPhone). Un nom de domaine à soi évite ça : on change l'hébergeur derrière, pas l'adresse.
- App Swift qui affiche le site dans un WKWebView : pas de service worker avec un schéma maison ou `file://` (bogue WebKit 206741 ouvert depuis 2020, toujours « NEW » en août 2026, **lu**). L'app doit gérer elle-même le hors-ligne et la lecture (AVFoundation), avec prise en charge des requêtes de plage pour l'avance rapide.
- Aucun outil existant ne fait tout (lecteur local + maître + publication GitHub et Cloudflare) ; Publii (sites) et Navidrome (serveur musical) en font chacun une part.

## Mise à jour 20/12/2026 (Claude, lot `LOT_RESILIENCE_20261220.md`)
- Les fichiers d'écoute ne restent pas en local : `sync-itunes-r2-catalog.js` les efface après envoi (`cleanupStageAudio`) (**lu**). Extraits samples : tous en local (**lu**).
- Miroirs audio gratuits : Internet Archive renvoie 206 + CORS ouvert + type audio (**essayé**, curl) ; GitHub Releases : 206 mais pas de CORS (**essayé**) → inutilisable pour `fetch`/service worker. Backblaze B2 : 10 Go gratuits, sortie gratuite jusqu'à 3× le stockage (**résumé**).
- Worker de secours : Deno Deploy (**résumé**). À éviter : Vercel Hobby (non commercial), Netlify (site mis en pause au-delà des crédits), Oracle (comptes coupés) (**résumé**).
- R2 : audio et vidéo autorisés s'ils sont hébergés sur R2 (blog Cloudflare 2023, **résumé**) ; nouvelles conditions au 15/01/2027, non lues.
- Domaine : un domaine enregistré chez Cloudflare Registrar ne peut pas changer de DNS sans transfert → registrar séparé (**résumé**). Le site n'a pas de domaine aujourd'hui.

## Ce qu'on ne sait pas
- Le poids d'embarquer Node et wrangler dans une app, comparé à un envoi R2 écrit en Swift (API S3).
- Le comportement de l'app installée sur iPhone en cas de redirection vers une nouvelle adresse.

## Sources
- https://developers.cloudflare.com/pages/platform/limits/ (lu)
- https://developers.cloudflare.com/pages/get-started/direct-upload/ (lu)
- https://bugs.webkit.org/show_bug.cgi?id=206741 (lu)
- https://blog.cloudflare.com/18-november-2025-outage/ (résumé)
- https://developer.chrome.com/blog/seamless-pwa-origin-migration (résumé par le sous-agent)
- https://developers.cloudflare.com/load-balancing/pools/cloudflare-pages-origin/ (résumé)
