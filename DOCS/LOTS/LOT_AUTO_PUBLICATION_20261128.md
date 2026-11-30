---
date: 2026-11-28
type: LOT
état: installé et actif (prépare seul, publie après le oui) — reste : points 1 à 5
agent: Claude (session « Mise à jour automatique »)
---

# Lot Mise à jour automatique (samples, extraits, crédits, pochettes)

Vision (à valider) : **Mac seulement** (tout tourne sur le Mac ; le site change pour Mac et iPhone). Quand INFRA
publie un morceau ou un album, le Mac prépare seul samples, extraits, minute du morceau, grille, volume, crédits et
pochettes ; INFRA reçoit **une page à valider en un clic** ; après son oui, tout part en ligne et le Mac vérifie.

## Registre
| # | Demande d'INFRA (28/11, dictée) | État |
|---|---|---|
| A1 | « Mise à jour automatique par rapport à mes tracks » | codé (détection par le catalogue Ableton) |
| A2 | « … avec les samples et les crédits déjà tout faits » | samples, minute, grille : oui ; crédits d'un morceau neuf, extraits 30 s, pochettes : en attente des autres sessions |
| A3 | « Une forme d'algorithme ; à chaque fois tu dois venir ; automatise tout ça » | cadrage |

## Réponses d'INFRA (QCM 28/11)
- Déclencheur : **dès qu'un morceau arrive** (gardien Music) et quand un projet Ableton change.
- Validation : **page locale + notification sans son** (Oui / Non / Plus tard, puis « Tout publier »).
- Après « Tout publier » : **tout, jusqu'au contrôle en ligne**, puis notification « en ligne ».
- Original absent du projet : **le demander** sur la page (« Télécharger depuis YouTube ? »).

## Ce qui existe (prouvé en lecture)
- **Le gardien Music** (`_private/tools/watch-itunes-r2-catalog.js`, LaunchAgent `com.infra.audio-auto-sync`) tourne
  en permanence : nouveau son dans Music → R2 → catalogue → pages → `npm test` → commit `public/ src/js` → push
  `codex/beta-site` → vérifie Pages. Verrou `auto-sync.lock`. Il **reporte** (ne pousse rien) si `public/` est modifié
  à la main ou si d'autres commits attendent (le défaut du 19/11 est corrigé). Dernière vraie publication : 18/11.
  Il **ne fait rien** pour samples, crédits, pochettes.
- **La chaîne Samples** (`INVENTAIRE_SAMPLES/_outils/`) : 15 étapes lancées à la main, ordre réel
  inventaire → temps → liens → recherche YouTube → choix → calage → extraits samples → R2 → publie → corrige → fort →
  minute du morceau → R2 → publie → corrige → grille/volume. Morceau ↔ projet relié **par le nom** sous
  `Music/Project`. La moitié recalcule tout ; `choix.py` relancé **écraserait** les liens validés le 21/11.
  `audio_index.txt` figé au 18/11. `samples-mix.json` pas encore copié dans le site.
- **Crédits** (`_private/tools/credits/`) : 5 scripts, tables de projets « supposés » écrites à la main
  (`sessions-audit.py`). Pochettes et années : agents ponctuels, aucun script relancable.
- **Catalogue Ableton** : la session « Catalogue auto des projets Ableton » fabrique un `catalogue.json` incrémental
  (ne relit que les `.als` changés). Champs demandés le 28/11 : génération, empreintes, rapprochement, samples.

## L'algorithme proposé (un seul chef d'orchestre)
Point d'entrée : `_private/tools/auto/orchestre.js` (commande `npm run auto` en privé ; lancé aussi par le gardien).
1. **Détecter** : morceaux nouveaux (`tracks.json`), projets modifiés (empreintes du catalogue Ableton), originaux
   nouveaux. Rien de neuf → s'arrête.
2. **Calculer seulement ce qui a changé**, par morceau, dans un dossier d'essai privé (jamais dans `public/`) :
   samples et entrées (catalogue) → liens YouTube proposés (seulement pour l'affichage) → extraits 30 s depuis
   `Samples/Imported` → calage par le son → moment fort → minute du morceau → grille et volume → crédits →
   pochette et année du disque samplé. Chaque étape garde une empreinte de ses entrées : relancée, elle ne refait rien.
3. **Ne jamais écraser une décision d'INFRA** : un fichier `decisions.json` (liens validés, calages à l'oreille,
   corrections, retraits) gagne toujours sur le calcul.
4. **Page de validation** locale (localhost) : seulement les points douteux — lien YouTube incertain, sample
   introuvable, projet rapproché « par nom proche », crédit supposé, pochette incertaine. Un bouton par point
   (Oui / Non / Plus tard) + « Tout publier ». Notification Mac **sans son** quand elle est prête.
5. **Publier après le oui** : envoi des extraits sur R2, copie des données dans `public/`, `npm run bump`, `npm test`,
   commit d'un seul sujet, push, lecture du déploiement et contrôle en ligne. En cas d'échec : rien n'est effacé,
   l'état reste « à reprendre ».
6. **Sûreté** : même verrou que le gardien (jamais deux exécutions, jamais en même temps qu'une publication Music) ;
   n'efface que ce qu'il a créé ; ne touche ni Music ni les projets Ableton (lecture seule) ; pas d'analyse audio
   pendant qu'INFRA écoute (Music ouverte → attend) ; aucun son.

## Ce qui reste humain (minimum)
Lien YouTube douteux · sample introuvable · projet « nom proche » · crédit supposé · téléchargement d'un original
absent du projet · le oui final de mise en ligne.

## Essai prévu
Sur un morceau déjà publié (ex. Shajar al-Durr, ASASE YAA), mode essai : tout calculé, page de validation
montrée, **aucun envoi R2, aucun commit, aucun push**. Comparer le résultat avec `samples.json` en ligne.

## Points à régler avec les autres sessions
- « Mix du futur » possède `INVENTAIRE_SAMPLES/_outils/` et refait les extraits 30 s : l'orchestre **appelle** ses
  scripts, il ne les modifie pas ; les adaptations (mode incrémental, sortie dans un dossier d'essai) se demandent.
- `credits-complets` : `build-credits.py` appelé tel quel ; tables « supposées » à remplacer par le catalogue.
- `pochettes-samples` : un script relançable pour une pochette et une année.
- Aujourd'hui `public/` est modifié (crédits non commités) : le gardien Music reporte toute publication.

## Fait (28/11, local, `_private/` non suivi par Git)
- `_private/tools/auto/orchestre.py` : `prepare` (détection ou `--morceau`), `serve` (page), `publish [--essai]`, `status`.
  Clone APFS des outils dans `_private/runtime/auto/essais/<date>/`, chemins réécrits **dans la copie seulement**
  (refus si un chemin réel reste), chaîne complète dans l'ordre réel, fusion par morceau, page localhost:8781.
- `page.py` : un bouton par point, « Tout publier » ; refuse tout autre hôte et toute requête sans en-tête maison.
- `test_orchestre.py` : 16 tests verts (verrou, détection, fusions, liens validés jamais écrasés, ménage, blocage).
- `launchd/` : 2 tâches prêtes, **non installées** (préparation à chaque changement de `tracks.json` ou du catalogue
  + toutes les 6 h ; page permanente). Détection branchée sur `CATALOGUE_MUSIQUE/catalogue.json` (264 projets reliés).

## Essai réel (28/11, SHAJAR AL-DURR, ASASE YAA 9)
- Prouvé : 27 étapes enchaînées seules en ≈ 2 min ; `samples.json` recalculé **identique octet pour octet** au site.
- Prouvé : publication à blanc = 0 son à envoyer, 1 fichier, puis bump, tests, commit, push, contrôle ; rien envoyé.
- Prouvé : page (captures dans le navigateur intégré), clic Oui enregistré, requêtes d'un autre site refusées (403).
- Crédits non repris : « ballades 9 » diffère entre le site et le recalcul → travail en cours de la session crédits.

## Reste (non fait)
1. Après une vraie publication, reporter le morceau dans les fichiers réels de `_outils/` (sinon un passage manuel de
   `publie.py` l'oublierait) : **accord de « Mix du futur » nécessaire** (ses fichiers).
2. Extraits 30 s depuis `Samples/Imported` : outil en cours chez « Mix du futur » ; à brancher à la place de l'actuel.
3. « Télécharger l'original ? Oui » : décision notée, téléchargement pas encore codé.
4. Crédits d'un morceau neuf : `source-credits-20261118.json` est figé → à relier au catalogue (session crédits).
5. Pochette et année d'un sample neuf : pas d'outil relançable (session pochettes).
6. Tâches installées (oui d'INFRA, 28/11 19:04) : `com.infra.site-auto-page` (page http://localhost:8781, permanente) et `com.infra.site-auto-prepare` (à chaque changement de `tracks.json` + toutes les 6 h). 1er passage réel : catalogue relu, 303 morceaux notés comme point de départ. Retirer : `launchctl bootout gui/$(id -u)/<nom>` puis effacer le plist de `~/Library/LaunchAgents`.
7. Catalogue Ableton : INFRA a arrêté son passage auto et choisi (28/11) de le **relire seulement au début d'une préparation** → fait (≈ 2 s, catalogue d'avant gardé en cas d'échec ; la tâche ne surveille plus `catalogue.json`, seulement `tracks.json` + toutes les 6 h).
