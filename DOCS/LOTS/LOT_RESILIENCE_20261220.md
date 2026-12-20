---
date: 2026-12-20
type: LOT
état: réflexion (rien codé, attend « go »)
auteur: Claude
---

# Lot « Résilience » — si Cloudflare ou GitHub tombe, maquette de référence

Brainstorming seulement : 3 sous-agents (web, dépendances, maquettes), points clés revérifiés par Claude. Savoir durable : `DOCS/ENGINE/SAVOIR_HEBERGEMENT.md` § 20/12.

## Registre (demandes d'INFRA, 20/12)
1. Dépendance à Cloudflare : que faire si ça saute — **étudié**, propositions A1-A5.
2. Ne pas perdre les 35 Mo du site (GitHub) — **étudié**, propositions B1-B4.
3. Site sous forme d'application, lourd à cause de la musique — **étudié**, proposition C.
4. Organisation, arborescence, Git, code mort — **étudié**, propositions D1-D5.
5. Maquette résiliente unique, que les agents reprennent — **étudié**, propositions E1-E4.
6. « La maquette = une copie du site » (INFRA, 20/12 : « on part là-dessus ») — **fait** : `tools/maquette.sh` (nouvelle, lancer, liste, jeter) + règle dans `SITE/AGENTS.md`. Essai : copie `essai` servie sur `127.0.0.1:8859`, site complet affiché, aucune erreur, pas de service worker, aucun envoi vers Cloudflare au chargement. Aucun changement du site nécessaire.

## Constats (prouvés en lecture)
- Pages (35 Mo) : GitHub Pages seul, adresse `infra-180.github.io`, **pas de nom de domaine à soi**.
- Cloudflare = tout le lourd : écoute, extraits samples, zip des albums, .dmg, Sphragis, télémétrie, contrôle de publication. Une seule adresse : `infra180-api.pages.dev`, écrite en dur ~150 fois.
- Cloudflare tombe → site visible mais **muet**, téléchargements cassés, publication bloquée. Seul le catalogue a un repli (copie GitHub).
- **Les fichiers d'écoute ne sont pas gardés en local** : `sync-itunes-r2-catalog.js` encode, envoie sur R2 puis efface (`cleanupStageAudio`, l. 259). Refaisable depuis Musique, mais il faut tout réencoder.
- Extraits samples : 731/731 présents en local (`INVENTAIRE_SAMPLES/_outils/`, `_private/samples-extraits/`).
- Miroir Git local `APP_NETWORK/GIT/remotes/SITE.git` : en retard d'un mois (dernière branche à jour : 04/12).
- `.git` = 1 Go dont ~800 Mo de vieux `.m4a` gardés seulement par le journal (reflog) de l'ancien miroir.
- `DOCS/maquettes/` (177 Mo, maquettes validées comprises) **ignoré par Git** (`.gitignore` l. 80) : aucune copie ailleurs que ce disque.
- Maquettes recopiées à la main : déjà fausses (police système au lieu de Bricolage Grotesque, rouge `#e52c31` au lieu de `#e0353b`).

## Propositions (ordre conseillé)
**A. Cloudflare**
- A1. Garder Cloudflare (meilleur gratuit). Au-delà de 10 Go sur R2 : quelques centimes par mois.
- A2. Garder en local une copie exacte de ce qui est sur R2 (ne plus effacer après envoi, ~5 Go) : c'est la base de tout secours.
- A3. Miroir de la musique ailleurs, mêmes chemins : Internet Archive (gratuit, lecture par morceaux + CORS testés, mais public pour toujours) ou Backblaze B2 (10 Go gratuits, privé). Zip déjà fabriqués sur le miroir.
- A4. Lecteur avec liste d'adresses : Cloudflare d'abord, miroir ensuite, bascule toute seule. Une seule adresse dans le code au lieu de ~150.
- A5. Worker de secours possible sur Deno Deploy (zip, télémétrie). Plus tard.
- À éviter : GitHub Releases (pas de CORS), Vercel (non commercial), Netlify (site mis en pause), Oracle (comptes coupés).

**B. Les 35 Mo**
- B1. Remettre à jour le miroir Git local à chaque publication.
- B2. Un fichier Git complet (bundle) chaque semaine sur un disque externe.
- B3. Miroir sur Codeberg ou GitLab (envoi vers un nouvel hébergeur → oui d'INFRA).
- B4. Pages aussi sur Cloudflare Pages : deux hébergeurs indépendants. Avec un nom de domaine à soi (registrar hors Cloudflare), on bascule sans changer d'adresse.

**C. Le site en application**
- Pas d'app de plusieurs Go : app légère (PWA installée ou app Mac `INFRA_SITE`, aujourd'hui maquette) qui télécharge la musique à part, depuis Cloudflare ou le miroir. Torrent / Internet Archive pour l'archive complète. Les « adresses vers une app » (Pear, IPFS) existent mais restent confidentielles.

**D. Git et rangement** (rien sans plan source → destination et « go »)
- D1. Suivre les maquettes validées dans Git (non publiées : seul `public/` part en ligne).
- D2. Vider le reflog de l'ancien miroir → `.git` d'environ 1 Go à environ 200 Mo.
- D3. Supprimer les copies `*.avant-*` de `_private/tools/` (Git suffit).
- D4. Peser `_private/runtime/auto/essais` (3,9 Go) et les recouvrements de `INVENTAIRE_SAMPLES/_outils` (~3 Go).
- D5. Ranger DOCS datés (SOURCES_, PLAN_, AUDIT_) ; `SITE_INFRA./DOCS/` vide ; doublon `.als` dans `PROJETS_RELIES/`.

**E. Maquette de référence**
- E1. La maquette = le vrai site en local (`.claude/launch.json` « site-publie », port 8791) avec un mode maquette : muet, sans télémétrie ni service worker, servi en `127.0.0.1`.
- E2. Une page « bac à sable » (non publiée) qui charge les vraies CSS, l'en-tête, les onglets et le lecteur ; l'agent ne dessine que sa zone. Modèle déjà là en petit : `DOCS/maquettes/reglages/integration_test.html`.
- E3. Test qui compare socle et site (captures `tools/visual/`) + interdit une police ou une couleur absente de `styles.css`.
- E4. Règle dans `SITE/AGENTS.md` et le skill `interface` : toute maquette du site part du socle ; exception écrite « site = blanc » à la règle du noir uni.

## Ouvert
- Nouvelles conditions Cloudflare du 15/01/2027 : à relire.
- Ce que fait la télémétrie quand le site tourne en local : non vérifié.
