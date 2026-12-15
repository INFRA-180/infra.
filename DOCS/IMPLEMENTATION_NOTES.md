# Implementation Notes

## 2026-12-15 — animations : voile et ouverture du grand lecteur (Claude, « fais au mieux » d'INFRA)

- Écran qui recule (fiche ouverte depuis une fiche, glisser du bord, changement d'onglet) : un voile noir `.spa-dim`
  (opacité 0,22) remplace `filter: brightness(0.78)`. Même couleur (WebKit : écart max 2/255 ; Chrome : quelques points
  d'images rééchantillonnés), mais l'opacité s'anime sans repeindre tout l'écran. `spa-renderer.js` (`spaDimVeil`),
  `bibliotheque.js` (`dimVeil`, glissé d'onglet), `styles.css`. Gain sur iPhone non mesuré (pas d'iPhone ici).
- Grand lecteur : l'ouverture part de la barre à échelle uniforme (même taille que la fermeture), plus d'écrasement.
- Barres de progression : gardées en largeur (gain minime ; une mise à l'échelle déformerait les bouts arrondis).
- Tests : `navigation.spec.js` (voile 0,22), `test-bibliotheque.js` ; navigation verte sur téléphone, moteur iPhone,
  ordinateur.

## 2026-12-15 — Samples sans YouTube, originaux en entier depuis les fichiers d'INFRA (Claude, « go » d'INFRA)

- Demande d'INFRA : plus rien de YouTube (pas de pub possible), les samples en entier depuis ses fichiers, lisibles en aléatoire comme sa musique. Fichiers de plus de 8 min : 3 min au plus autour du passage samplé.
- Données : `samples.json` gagne `e = [fichier, début, durée]` pour 250 sons sur 254 (fichiers `<y>_e<début>-<fin>.m4a` sur R2, même dossier que les extraits). Les 4 exclus par INFRA n'ont pas de fichier local et gardent leur extrait.
  - Fabriqués dans `INVENTAIRE_SAMPLES/_outils/entiers_20261215/` (`entiers.py`) : 235 fichiers (un par fichier source), AAC 256k, 1,74 Go, environ 15 h. 23 longs coupés à 3 min ; le passage vient du site et des clips des projets Ableton qui lisent ce fichier (531 projets lus), qui concordent.
  - Les 24 extraits refaits le 15/12 depuis les fichiers d'INFRA (`temoins_20261215`) sont appliqués (`applique_v3.py` les lit aussi) : 250 sur 254 viennent maintenant de ses fichiers.
- `samples.js` :
  - « Les originaux » (et `playOriginal` de l'onglet Playlists) joue le fichier `e` par le moteur audio (`segsOf` en mode `st.full`), plus la vidéo YouTube ;
  - plus de secours YouTube : un son sans fichier (ou en échec réseau) est sauté (`unplayable`) ; un original de playlist finit par `bgEnd` ;
  - plus d'iframe vidéo, de lien « Ouvrir dans YouTube » ni de vignette `i.ytimg.com`. Le code de messages YouTube reste mais ne sert plus (aucune iframe).
- `credits.js` : plus de lien « Écouter l'original » vers YouTube.
- Contrôles : `test-samples.js` et `check-data-schemas.js` vérifient `e` (nom, durée ≤ 8 min, couvre les passages).
- Reste YouTube ailleurs : les clips d'INFRA sur l'accueil (lecteur YouTube), hors de cette demande.
- **Garde-fou Cloudflare (règle d'INFRA)** : 10 Go gratuits, **jamais plus de 9 Go** sur `infra-audio`. Avant l'envoi : 6,63 Go ; après : environ 8,4 Go.
  - `_private/tools/garde-r2.sh <octets>` lit la taille (`wrangler r2 bucket info`) et refuse au-delà de 9 Go. Il est appelé par l'envoi des samples (`entiers_20261215/envoi_r2.sh`) et par la publication auto (`auto/orchestre.py`, `publier_vraiment`).
  - Les albums avaient déjà ce plafond (`sync-itunes-r2-catalog.js`, 9 Go). Les apps (`OUTILS_APPLICATIONS/publier.py`) passent de 8 à 9 Go.

## 2026-12-14 — accueil gardé sous un album, délais du lecteur nommés (Claude)

- **Accueil gardé sous un album** (défaut déjà là avant ce soir, vu par le banc) : les règles du nouvel accueil
  (13/12) lisent l'onglet et l'état sur `body` (`body.home-screen[data-bib-view=…]`, `bib-pl8`, `bib-searching`).
  À l'ouverture d'un album, `body` passe en `album-screen` : sous la fiche, l'accueil gardé perdait ses règles
  (playlists et apps réaffichés, ordre des sections perdu, hauteur 2271 → 7924 px). Visible pendant le glisser du bord.
  - `spa-renderer.js` (applySwap) : avant de changer `body`, l'écran gardé reçoit `data-retained-view` et
    `data-retained-body` (copie de l'onglet et des classes).
  - `styles.css` : chaque règle `body.home-screen…` / `body.bib-pl8…` reçoit une copie
    `.spa-route-layer[data-spa-route-state="retained"]…` (48 règles, 53 sélecteurs ajoutés, script, aucune retirée).
  - Preuves : l'accueil gardé est identique élément par élément à l'accueil affiché (Mac : 0 différence ;
    téléphone : 2, le cœur des lignes, réglé par l'état « lecture ») ; écrans normaux : style calculé identique ;
    navigation 37/37, banc complet vert (une capture iPhone instable une fois, verte 2 fois ensuite).
- **Délais du lecteur nommés** (`audio-core.js`) : 11 nombres en dur deviennent des constantes commentées en tête
  (`READY_WAIT_*`, `RECOVERY_*`, `AUTO_ADVANCE_DEBOUNCE_MS`…), mêmes valeurs, iPhone et autres.
- **Étape 7 reportée** (Samples, Crédits, Bibliothèque construits par Vite) : essai sur credits.js, 805 → 1063 lignes,
  commentaires perdus, et les tests exécutent ces fichiers tels quels. Gros chantier sur 9 000 lignes sans gain visible :
  à faire en lot à part, avec l'accord d'INFRA. Les petites fonctions recopiées attendent ce lot.

## 2026-12-14 — rangement du code, banc de captures et style sorti du code (Claude)

- Banc `npm run visual` remis en état : images de référence refaites sur la version en ligne (538, validée),
  mosaïques des playlists masquées (tirées au hasard à chaque visite), tests de navigation adaptés au nouvel accueil
  (défilement jusqu'aux albums, ordre des 8 onglets). Stable : 2 passages identiques.
  - Test « glisser sur une pochette → Albums » mis de côté : sur le nouvel accueil les pochettes sont dans une rangée
    qui défile de côté (règle V8).
  - « accueil peint sous l'album, à sa place » : **réparé** (voir l'entrée suivante).
- Style sorti du code, texte identique : `samples.js` et `credits.js` → fin de `styles.css` (sections « Samples » et
  « Crédits », même rang dans la cascade : après styles.css, avant samples-mix.css) ; `track-actions.js` →
  `src/css/track-actions.css`, importé tel quel (`?raw`) et toujours injecté au chargement. `src/css/` compte dans
  l'empreinte de app.js ; `track-actions.js` lu comme module par ESLint. Preuve : style calculé identique à
  l'original relevé au même moment (accueil, album, playlist, Samples, Crédits ; Mac et téléphone).
- Petites fonctions recopiées (`esc`, `mmss`, chargeurs de script…) : **pas réunies** exprès. Sans construction pour les
  scripts écrits à la main, il faudrait une globale de plus et une copie de secours par fichier. À faire avec l'étape 7
  (samples.js, bibliotheque.js, credits.js construits par Vite : un seul module importé).

## 2026-12-14 — rangement du code, étapes 1 à 3 (Claude, oui d'INFRA)

- Revue en lecture seule (4 agents) : rapport local `DOCS/AUDIT_CODE_20261214.md`, plan de rangement en 8 étapes.
- README réécrit (installer, tester, publier, qui génère quoi) ; `tools/README.md` (une ligne par outil).
- styles.css : 53 règles + 2 animations mortes retirées (26 classes fabriquées nulle part, grep et assemblages
  vérifiés). Preuve : style calculé de chaque élément (accueil, album, playlist, Samples ; 1280×800 et 375×812)
  identique à l'original relevé au même moment.
- Tests renommés : `test-audio-runtime.js`, `test-spa-renderer.js`, `test-fluidity.js`. Les marqueurs
  `audiofix212` (favoris) et `audiofix113` (télémétrie pochettes) sont des clés de données : NE PAS renommer.
- À savoir : `npm run visual` est périmé (46/78 en échec sans changement, références d'avant les nouveaux écrans).

## 2026-12-14 — grand lecteur « pochette en grand » (Claude, validé par INFRA)

- Maquette `DOCS/maquettes/MAQUETTE_POCHETTE_EN_GRAND_20261214.html`, validée sur le site local par INFRA.
- Ordinateur : pochette sur toute la hauteur à gauche (dessinée par `.now-playing-backdrop`, hors du panneau qui
  défile), fondu vers le noir ; titre, barre, commandes à droite, centrés ; s'atténue quand on descend à la file.
- Téléphone : pochette bord à bord dès le haut, fondue dans le fond flou ; même hauteur occupée qu'avant (le titre
  ne bouge pas), aucune hauteur ni ancrage du plein écran iOS changé.
- Mode en un mot (« Dans l'ordre ⌄ » / « Aléatoire » / « Radio ») : `setupModeWord` (transport-builder.js), qui
  passe par les boutons aléatoire et radio existants, cachés. Entre 641 et 980 px : inchangé.
- Cœur et « ⋯ » replacés aussi après l'ouverture animée (mesure faussée pendant le mouvement).
- Retour arrière : tag local `sauvegarde-avant-pochette-en-grand-20261214`.
- Samples (oui d'INFRA, même soir) : plein écran en pochette en grand (samples-mix.css, CSS seul). `.sx-art` montre
  toujours ce qu'on entend ; l'autre en petit près de sa légende ; « Comment c'est fait » replié sur ordinateur ;
  file dessous. Remplace la face à face du 29/11 (point rouge retiré). Téléphone : pochette plafonnée pour garder
  les commandes visibles (iPhone SE). Pas fait : le mot « Mix ⌄ » (BPM et aléatoire restent en boutons).

## 2026-12-14 — animations propres (Claude)

- Logo INFRA : au clic, le point rouge bat (membrane de haut-parleur) et lâche une onde ; les lettres
  s'enfoncent à peine. Point isolé par `.hero-title-link::before` (même PNG découpé), onde par `::after`,
  relance propre (`beatLogo`, bibliotheque.js). En haut de page l'en-tête passe au-dessus de la barre
  d'onglets le temps de l'onde. Rien sous « Réduire les animations ».
- CSS : keyframes `favorite-pulse` manquantes (le cœur des listes ne battait pas ; animé par `scale`) ;
  survols collants au doigt mis sous `(hover: hover)` ; égaliseur de la Bibliothèque en `scaleY` au lieu de
  `height` ; `background-image` retiré d'une transition ; bloc `.sphragis` mort retiré de styles.css (la page
  Sphragis ne charge que sphragis.css) ; « Réduire les animations » complété.
- JS : grand lecteur rouvert pendant sa fermeture qui se refermait (jeton `npAnimGen`) ; voile en fondu à
  l'ouverture ; feuilles « À suivre » (lecteur et playlist) avec sortie animée ; menus contextuels avec
  sortie ; glissés sans mesure forcée à chaque mouvement ; minuteries alignées sur leurs transitions ;
  réordonnancement des favoris en une lecture puis une écriture ; visualiseur à cadence régulière.
- Non fait, à décider par INFRA (changerait un ressenti validé) : remplacer `filter: brightness()` de l'écran
  qui recule par un voile en opacité (probable cause de saccade iPhone, non prouvée) ; ouverture du grand
  lecteur sans écrasement (échelle uniforme) ; barres de progression en `scaleX` (toucherait l'audio) ;
  fichiers Samples (autres sessions en cours) ; variables de mouvement communes.

## 2026-11-19 — téléchargements Cloudflare (lot 2, Claude)

- Boutons « Télécharger l'album » : `https://infra180-api.pages.dev/download/<slug>` sur les 33 albums (catalogue,
  copie de secours, pages). Le Worker assemble le zip (méthode « stocké », drapeau UTF-8, Content-Length exact) à
  partir de fichiers préparés sur R2 (morceaux avec pochette intégrée + `cover.jpg` + manifeste CRC32).
- Les 3 apps gardent leur lien Drive tant que leurs `.dmg` ne sont pas fournis.
- Miniatures 400 px : vérifiées par `tools/check-data-schemas.js` (un album sans miniature est refusé).

## 2026-11-18 — lot 9 résilience, suite, audiofix453 (Claude)

- `tools/check-live-site.js` en dernière étape du workflow : le site en ligne doit porter la version envoyée
  (page, app.js minifié, sw.js, données) et le Worker doit répondre ; 10 essais à 20 s. Vu vert en CI.
- `sw.js` : `installShellCache` relit les fichiers de base avec `cache: "reload"` (comme les pages d'albums).
- Worker privé redéployé (`7e76542d`) : `handleCatalogRequest` protégé (503 + Retry-After), ancien format
  `/log` (liste ou événement seul) accepté sans écriture KV.

## 2026-11-18 — lot 9 résilience, audiofix452 (Claude)

- Erreurs JavaScript remontées : `src/js/runtime/script-errors.js` (écouteurs `error` / `unhandledrejection`,
  et les blocs protégés du build via `window.__infraReportScriptError`). Événement télémétrie `script_error` :
  type d'erreur, fichier sans chemin, ligne ; jamais le message. 10 au plus par session. Test de comportement
  `tools/test-script-errors.js`.
- Démarrage : `initAlbumSwipeNavigation`, `consumePendingEarlyAlbumSwipeNavigation`, `initSpaNavigation`,
  `registerServiceWorker` chacun dans son `try` (une panne n'arrête plus les suivantes).
- `tools/check-data-schemas.js` (dans `npm test`) : forme de catalog/tracks/track-durations/playlists, pages et
  vignettes présentes, une seule version, une seule adresse du Worker. Un JSON cassé exprès est bien refusé.
- Moteur privé (hors Git) : état + alerte macOS, délais, publication non bloquée par des notes, ménage R2
  plafonné. Détail : `_private/docs/AUDIT_RESILIENCE_MOTEURS_20261118.md`.

## 2026-11-18 — publication automatique réparée, Musique n'est plus lancée (Claude)

- La publication automatique du catalogue était arrêtée depuis le 11/11 : le watcher lisait
  encore `public/assets/js/scripts.js`, déplacé dans `src/js/` au lot E (app.js construit par Vite),
  et la génération réécrivait `src/js/` directement dans le dépôt. Le dossier d'étape contient
  maintenant `public/` et `src/js/` ; les deux sont planifiés, appliqués et commités ensemble,
  et `app.js` reconstruit par `npm test` est ajouté à la publication (reprise après coupure exacte).
  Preuve : publication de D 2.0141 (`9c434af`), déploiement GitHub réussi.
- Le watcher n'interroge plus Musique (ce qui lançait l'app toutes les 5 min) si le dossier source
  et la bibliothèque Musique n'ont pas changé, sauf reprise prévue ou Musique déjà ouverte.
  Test : `_private/tools/test-music-quiet-gate.js`.

## 2026-11-05 — rétablissement de l’automatique contrôlé, audiofix412

- INFRA confirme : « Oui, rétablir l’automatique contrôlé ». Cette validation remplace
  explicitement le gel du 2 octobre ; l'exception bornée est consignée dans GIT_WORKFLOW.
- Le watcher existant suit aussi les artworks Music via les identifiants persistants des
  premières pistes. Première observation : baseline sans remplacer les covers déjà validées ;
  ensuite un changement d'empreinte conserve une source privée et produit une nouvelle URL.
- Le contrôle de sécurité passe de six heures à cinq minutes. L'audio reste événementiel ;
  Music est en lecture seule, les overrides Music sont durables et les covers remplacées sont
  archivées sous le runtime privé, sans suppression de la bibliothèque.
- Une pochette différente suffit désormais à changer le catalogue. La génération de l'image
  publique se fait avec le site, pour ne pas salir le dépôt avant sa vérification initiale.
- Le travail en attente garde les empreintes de ses fichiers pour une reprise après audit
  échoué sans inclure une modification étrangère. Le pending n'est retiré qu'après succès
  Pages et vérification HTTP des données et des 32 pochettes canoniques.
- La génération complète se fait dans un dossier privé. Le plan base/empreintes finales
  est durable avant application des fichiers ; chaque remplacement est atomique et une
  interruption reprend sans écraser une édition utilisateur. Un commit créé juste avant
  une interruption n'est adopté qu'après contrôle du parent et du contenu exact.
- Relecture ciblée : les cas audio + artwork, nouveau premier ID Music, nouvel album et
  interruption pendant génération/application/commit ont été corrigés et couverts.
- Vérification réelle : Pages réussi au commit `75c35a7`, 32 covers HTTP contrôlées par
  empreinte, catalogue live `catalog-20261105T220200Z-covers412` identique aux pages,
  sept pistes D 2.0141 en Range HTTP 206. Le LaunchAgent activé exécute un cycle sans
  changement et annonce son contrôle toutes les cinq minutes.
- Le dernier master SHKADOV, resynchronisé pendant l'intervention, est repris depuis le
  catalogue actuel. Audiofix412 remplace audiofix411 avec les mêmes 32 albums / 291 pistes.
- Les étapes R2 et Pages convergent sous contrôle ; elles ne constituent pas une transaction
  distribuée instantanée. La validation visuelle/lecture sur iPhone demeure utilisateur.
- Preuve documentaire APP_NETWORK : proof_id 3849, sources locales retenues tier B.
  Tests locaux : changement artwork seul, absence de changement, reprise, état invalide,
  cover seule dans le catalogue et conservation du pending après échec Pages.

## 2026-11-05 — remise à jour du catalogue et de la cover D 2.0141, audiofix411

- Demande : publier les morceaux et la nouvelle pochette du dernier album, puis vérifier le site.
- Les pages étaient restées à 286 pistes ; le catalogue audio comptait déjà 291 pistes.
  Le gel volontaire du 2 octobre avait conservé Music/R2 actif et désactivé la publication GitHub.
- D 2.0141 passe de deux à sept pistes : MARJOLAINE, SOLVABLE, 78Pt, CANDANA, SI,
  SAKURAI et SHKADOV. SOLVABLE utilise sa version audio récente ; les cinq ajouts utilisent
  les objets déjà publiés. Les 32 albums, les durées, les quatre playlists, les pages,
  le fallback et les versions du shell sont régénérés ensemble.
- La pochette actuelle est extraite en lecture seule depuis Music : JPEG carré 3000×3000,
  SHA-256 `9947b3d6fc80dc8e0794067994ea5424dc97e698b02a9f441332b0c1250e27df`.
  Source conservée et override privé actualisé ; URL canonique WebP 1200×1200 contenant
  `9947b3d6`, commune à l'accueil, à l'album et au lecteur. L'ancienne cover est archivée localement.
- Sources retenues : dépôt vivant, politique Git et état local ; recherche APP_NETWORK
  retrouvant ces notes en trust tier B. Pas de nouveau choix de technologie ni dépendance.
- Limite identifiée : le watcher ne suit pas les artworks gérés uniquement par Music,
  et un override manuel reste prioritaire. Le rétablissement de l'automatique contrôlé est
  proposé en réponse à la remarque d'INFRA ; le gel historique n'est pas annulé implicitement.
- Contrôles : accès Range 0–1023 en HTTP 206 pour les six objets nouveaux ou remplacés ;
  audit complet après intégration de la cover réussi (20 suites), frontière publique et diff Git
  vérifiés. La validation sur iPhone reste utilisateur.

## 2026-08-30 — authentification durable de la synchronisation Music/R2

- La piste `D 2.0141 / SOLVABLE` était correctement détectée et convertie, mais l’ancien OAuth
  Wrangler avait expiré le 25 août. Les deux essais du 29 août échouaient avant l’upload, puis le
  lot identique était mis en quarantaine comme une erreur de contenu.
- L’automatisation utilise désormais un jeton de compte dédié à la seule permission
  `Workers R2 Storage Write`, sans expiration et conservé exclusivement dans le fichier local
  ignoré `.secrets/audio-r2-sync.env` en mode `600`. Aucun secret ni identifiant de jeton n’entre
  dans Git ou dans les journaux.
- Le synchroniseur prévalide l’accès au bucket avant toute conversion. Une expiration, une panne
  réseau ou un runtime Wrangler absent est classé comme indisponibilité d’infrastructure : la
  track reste retentable toutes les dix minutes et n’est plus mise en quarantaine.
- Wrangler est épinglé à `4.127.1` comme dépendance de développement du projet, ce qui retire le
  téléchargement implicite et non déterministe de `npx` dans le LaunchAgent.
- Validation : syntaxe Node/plist, tests du chargeur de secret et de la classification, refus d’un
  secret aux permissions trop ouvertes, prévalidation sans création de staging quand
  l’authentification manque, signature de la bibliothèque Music inchangée et accès R2 réel avec le
  nouveau jeton.
- Le test de retry N+1 vérifie désormais l’événement précis du troisième timeout plutôt qu’un champ
  global éphémère, remis à zéro dès que le préchargement poursuit normalement avec N+2/N+3.

## 2026-08-25 — audiofix408 Shuffle limité à la playlist affichée

- Sur une route playlist, le bouton Shuffle adopte désormais la file UI complète avant tout
  changement de mode. Une ancienne file album ne peut plus réduire l'aléatoire à l'album de la
  piste active.
- Depuis Radio, Shuffle quitte Radio puis restaure directement la playlist affichée au lieu de
  passer par `constrainPlaybackToCurrentAlbum()`.
- Si la piste active appartient à la playlist, sa lecture et son index sont conservés. Sinon, le
  geste démarre immédiatement une piste aléatoire de cette playlist et initialise l'historique
  Shuffle sur cette cible.
- Régressions couvertes : playlist déjà active, navigation depuis une file album, sortie de Radio
  et piste active extérieure à la playlist. La persistance conserve `playlistKind: "playlist"`.
- Identifiants atomiques : runtime/CSS `audiofix408-20260825`, Service Worker
  `infra-shell-20260825-audio408` ; audio et catalogue inchangés.

## 2026-08-25 — audiofix407 seek compact Android à validation unique

- Le seek du lecteur compact ne modifie plus `audio.currentTime` à chaque `pointermove`. Comme le
  lecteur plein écran, il prévisualise la position pendant le glissement puis valide une seule fois
  au `pointerup` via le helper audio partagé, qui conserve la reprise et resynchronise Media Session.
- Un `pointercancel` ou une perte de capture restaure la position réellement lue sans valider la
  cible intermédiaire. Le clic synthétique qui produisait un second seek a été supprimé.
- La zone tactile passe de 18 à 26 px sans modifier l'encombrement du player. La télémétrie compacte
  `seek_gesture` distingue `commit` et `cancel`, la surface `mini` et le type de pointeur.
- Régression couverte par le test runtime : aucun seek au tap initial ni pendant le drag, aucune
  validation après annulation et exactement une validation au relâchement.
- Identifiants atomiques : runtime/CSS `audiofix407-20260825`, Service Worker
  `infra-shell-20260825-audio407` ; audio et catalogue inchangés.

## 2026-08-24 — audiofix406 retour fidèle, cover atomique et Play Radio froid

- Une hydratation album tardive pouvait sélectionner le premier `h1` global et modifier la Home
  connectée, pourtant retenue hors peinture. Les lectures et écritures de titre sont maintenant
  strictement limitées à la couche album courante ; Retour restitue donc le titre `INFRA.` avec le
  même DOM et la même position de scroll.
- Toute navigation album conserve désormais la route source jusqu'au décodage réel de la cover,
  y compris sur desktop. Le fondu d'entrée à opacité nulle est supprimé : la promotion de la route
  déjà préparée reste atomique et n'ajoute plus de frame blanche.
- Le Play principal d'un album froid place immédiatement sa première piste en tête de Radio. Une
  file restaurée sans source audio active ne bloque plus ce geste, et le transport global dispose
  d'un secours DOM synchrone pour un tap PWA effectué avant la fin de l'hydratation.
- Régression couverte par les tests runtime et fluidité. Identifiants atomiques : runtime/CSS
  `audiofix406-20260824`, Service Worker `infra-shell-20260824-audio406`, audio inchangé
  `v20260823T224523Z-d20141`, catalogue live inchangé
  `catalog-20260823T233559Z-d20141-cover`.

## 2026-08-24 — audiofix405 cache catalogue isolé par shell

- La cover `D 2.0141` était correcte dans GitHub Pages, mais le catalogue dynamique live pointait
  encore vers l'ancienne URL. Après publication du catalogue corrigé, un snapshot CacheStorage
  valide mais ancien pouvait encore remplacer la Home fraîche et produire une image cassée.
- Le catalogue live publié est désormais `catalog-20260823T233559Z-d20141-cover`. Son entrée album
  et son entrée pistes pointent toutes deux vers `d-2-0141-560ec418-cover-1200.webp`.
- Le cache du snapshot catalogue est maintenant lié à la version du shell. À l'activation, le
  Service Worker retire le cache historique `infra-live-catalog-v1` et les snapshots des anciens
  shells ; une mise à jour du site ne peut donc plus réinjecter une ancienne URL de cover.
- Identifiants atomiques : runtime/CSS `audiofix405-20260824`, Service Worker
  `infra-shell-20260824-audio405`, audio inchangé `v20260823T224523Z-d20141`.

## 2026-08-24 — audiofix404 cover définitive de D 2.0141

- La cover de secours de `D 2.0141` est remplacée par le master carré fourni, conservé sous
  `assets/music/sources/d-2-0141-original-560ec418.jpeg` avec contrôle SHA-256, puis décliné en
  WebP canonique 1200×1200 à URL de contenu versionnée.
- La source et son empreinte sont inscrites dans la politique de covers du générateur : les
  prochaines synchronisations réutiliseront cette cover sans revenir au visuel de secours.
- Identifiants atomiques : runtime/CSS `audiofix404-20260824`, Service Worker
  `infra-shell-20260824-audio404`, audio inchangé `v20260823T224523Z-d20141`.

## 2026-08-24 — audiofix403 catalogue auto, covers persistantes et Play Radio froid

- Le nouvel album `D 2.0141` est intégré sous le slug déterministe `d-2-0141` : 1 piste
  `MARJOLAINE`, 32 albums et 285 pistes au total. Quand Music ne fournit plus de chemin de
  fichier exploitable, le générateur recroise l'identifiant déjà connu puis le dossier, le nom et
  la durée du master en lecture seule. Un album inconnu reçoit sa page, son entrée Home, son
  sitemap, son manifest PWA et, en l'absence d'artwork embarqué, la cover de marque INFRA.
- La surveillance locale ne s'arrête plus au catalogue live : elle conserve une publication de
  site en attente, puis génère, audite, committe uniquement `public/` et pousse la branche quand le
  dépôt est propre. Un dépôt occupé, une branche différente ou un push interrompu reporte le lot
  sans écraser le travail en cours.
- La Home vivante reste connectée mais totalement hors peinture pendant l'album. Le retour la
  repasse courante dans le même verrou de peinture, restaure le scroll et l'ancre avant de retirer
  l'album. Une cover déjà décodée n'est plus réassignée ni oubliée par le LRU ; la route source
  reste visible jusqu'au décodage de la cover destination, sans timeout blanc sur mobile.
- Le premier Play d'une session démarre désormais Radio depuis toute route audio. Si la file
  globale n'est pas encore prête dans le geste utilisateur, la piste visible démarre
  immédiatement comme tête de file Radio, puis le reste du catalogue est ajouté en arrière-plan.
- Validation : suite de release complète (20 contrôles), 40 documents, 32 covers canoniques,
  frontière publique et syntaxe. En navigateur local 390×844, un vrai tap puis Retour conserve
  `2250 px` exactement (ancre à 1 px d'arrondi), le premier Play fait avancer `MARJOLAINE` à
  `0,87 s` avec Radio active et aucune erreur console. La confirmation finale de composition reste
  à faire sur la PWA iPhone réelle.
- Identifiants atomiques : runtime/CSS `audiofix403-20260824`, Service Worker
  `infra-shell-20260824-audio403`, audio `v20260823T224523Z-d20141`, catalogue live
  `catalog-20260823T224523Z-d20141`.

## 2026-08-23 — audiofix402 navigation PWA mono-couche

- La télémétrie iPhone de la dernière session disponible utilisait encore `audiofix399` et
  signalait des HTML/covers entièrement en cache et prêts aux deux premières frames. Le blanc
  observé ne venait donc ni du réseau ni du décodage de la cover, mais du handoff personnalisé qui
  superposait deux routes fixes, dont la destination à `opacity: 0.001`, avant de détacher la source.
- Le chemin PWA par défaut prépare toujours la destination et sa cover critique hors DOM, mais le
  commit visuel est désormais un unique `replaceChildren()` : une seule route courante, aucune
  couche fixe, aucun staging transparent et aucun `translate3d`. La Home vivante reste conservée
  dans son `DocumentFragment` après ce remplacement, puis reprend sa restauration de scroll et sa
  correction d'ancre existantes.
- `spa_render_done` est maintenant émis dès que le swap et ses deux sondes post-commit sont
  terminés. `initPage()` est mesuré séparément par `spa_hydration_done`, compacté dans
  `spa_navigation.hydration_ms`. Les compteurs avant/après commit et
  `single_route_invariant` permettent d'identifier une régression structurelle sans prétendre
  observer les pixels du compositeur WebKit.
- La validation de release reste entièrement automatisée et sans ouverture de navigateur. La
  validation réelle de la PWA installée sur iPhone appartient à l'utilisateur.
- Identifiants atomiques : runtime/CSS `audiofix402-20260823`, Service Worker
  `infra-shell-20260823-audio402`.

## 2026-08-22 — audiofix401 URLs de covers indépendantes de la route

- La validation réseau complète d'`audiofix400` a révélé des requêtes `404` masquées par le cache
  vers `/music/assets/music/responsive/...` pendant des cycles album → accueil. Leur cause était
  une source différée ou un warmup encore résolu contre l'URL album courante.
- Le catalogue résout désormais les `src`, `data-*` et chaque candidat `srcset` contre la racine
  runtime avant leur utilisation. La capture Home fige aussi les `srcset` différés, et le warmup
  transforme les covers du catalogue en URL runtime avant normalisation. Les icônes Applications
  deviennent eager uniquement après l'ouverture de leur menu, afin que leur décodage ne reste pas
  suspendu hors viewport.
- Un contrat de release interdit la régression sur ces trois chemins. Identifiants atomiques :
  runtime/CSS `audiofix401-20260822`, Service Worker `infra-shell-20260822-audio401`.

## 2026-08-22 — audiofix400 démarrage PWA unique et rendu stable

- Une trace froide Fast 4G / CPU ×4 a prouvé que le cycle `controllerchange` historique relançait
  volontairement la page environ 9,5 secondes après son premier affichage : deux navigations,
  deux chargements des 21 scripts et 90 requêtes au total. Le runtime ne possède plus de timer de
  reload, n'envoie plus `SKIP_WAITING` et laisse désormais le nouveau Worker attendre la fermeture
  naturelle de l'ancienne PWA. `clients.claim()` reste actif lors de la première installation,
  sans reload visible. Les warmups de routes automatiques sont supprimés ; le précache offline et
  le prefetch lié à une intention utilisateur restent actifs.
- La géométrie Home mobile à une colonne est déclarée directement en CSS avant JavaScript, avec
  `display-mode: standalone` comme garde explicite pour la PWA.
  Le retour Home reprend ensuite les mutations de la route, restaure le scroll au frame suivant,
  corrige l'ancre une fois au second frame et persiste la position finale.
- La politique image reste sans nouvelle variante : un seul WebP 1200 par album, une cover high,
  deux eager, puis chargement différé avec révélation après `decode()`. Les icônes Applications
  n'obtiennent leur `src/srcset/sizes` qu'à l'ouverture du menu. L'espace du mini-player est piloté
  par `ResizeObserver` et n'effectue plus de lecture géométrique à chaque synchronisation UI.
- Le watchdog est marqué complet dès l'app prête, tandis que LCP/CLS/INP restent observés jusqu'au
  masquage, `pagehide` ou 10 secondes. Un seul `launch_summary` est envoyé. La suite de release
  comporte 20 contrôles, dont les nouveaux contrats de cycle Worker et de fluidité.
- Identifiants atomiques : runtime/CSS `audiofix400-20260822`, Service Worker
  `infra-shell-20260822-audio400`.

## 2026-08-22 — audiofix399 URLs différées stables pendant la navigation

- La vérification réseau après `audiofix398` a isolé un second défaut masqué par le cache : cinq
  covers hors écran gardaient un `data-cover-src` relatif lorsque l'accueil retenu passait sous
  l'URL d'un album. Si l'`IntersectionObserver` les activait à cet instant, le navigateur demandait
  `/music/assets/music/responsive/...` et recevait `404`; une cover déjà en cache restait fluide,
  une autre pouvait clignoter.
- La capture live de l'accueil convertit maintenant les `data-cover-src` différés en URL absolue,
  en plus des `src`, `srcset` et `poster`. Le chargement progressif reste minimal : aucune cover
  supplémentaire n'est forcée, seule sa future adresse devient indépendante de la route courante.
- Le garde SPA vérifie explicitement cette normalisation. La reproduction PWA locale confirme
  34 sources différées absolues, aucune source `/music/assets/...`, aucune erreur console et 46
  requêtes sur 46 en `200`, tout en restaurant `6995 px` et 3 covers visibles sur 3. Identifiants
  atomiques : runtime/CSS `audiofix399-20260822`, Service Worker
  `infra-shell-20260822-audio399`.

## 2026-08-22 — audiofix398 retour PWA stable et covers sans flash

- Une reproduction mobile/PWA sur la version publique a prouvé que l'historique conservait la
  bonne position (`6995 px`) et la renvoyait correctement au `popstate`. Le défaut venait de
  l'ordre du rendu : l'accueil était encore calculé en grille mobile 2 colonnes lorsque
  `scrollTo(0, 6995)` était exécuté. WebKit/Chromium plafonnait alors le scroll à `3137 px`, puis
  la classe `ios-device` remettait la grille en 1 colonne sans corriger la position.
- La route rétablit désormais ses classes runtime et sa géométrie iPhone avant d'appliquer la
  position et la correction d'ancre, dans les deux chemins de swap. Les covers déjà décodées et
  retenues autour de la carte touchée correspondent ainsi réellement au viewport restauré : le
  flash mesuré de trois images sans `currentSrc` pendant 200 à 470 ms disparaît sans rendre les
  31 covers eager ni augmenter inutilement les téléchargements.
- La barre de défilement du document est masquée uniquement dans la PWA installée, avec
  `scrollbar-width: none`, le repli WebKit `::-webkit-scrollbar` et une classe
  `pwa-standalone` pour l'ancien signal iOS. Le défilement, le zoom et la liste interne « à
  suivre » restent fonctionnels.
- Références : [MDN — `History.scrollRestoration`](https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration),
  [MDN — History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API),
  [web.dev — View Transitions SPA](https://web.dev/learn/css/view-transitions-spas) et
  [MDN — `::-webkit-scrollbar`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/%3A%3A-webkit-scrollbar).
- Garde de non-régression : le test SPA impose maintenant l'ordre `classe de route -> géométrie
  runtime -> scroll -> paint` pour les deux swaps et vérifie que masquer la barre ne désactive
  jamais le scroll. La validation PWA mobile en Fast 4G avec CPU ×4 restaure `6995 px` et la carte
  à `232 px`, affiche 3 covers visibles sur 3 dès la première frame, avec LCP retour 141 ms,
  INP 75 ms et CLS 0. Identifiants atomiques : runtime/CSS `audiofix398-20260822`, Service Worker
  `infra-shell-20260822-audio398`.

## 2026-08-22 — audiofix397 consolidation PWA, covers et télémétrie lisible

- Les traces Chrome isolées donnent un LCP de 227 ms sans Service Worker et 305 ms avec le shell
  PWA, CLS 0 et aucune erreur console. Le rendu normal n'est donc pas lent ; le défaut restant
  était intermittent et se produisait avant la déclaration `app_frame_ready`, zone que l'ancienne
  télémétrie ne pouvait pas observer. L'incident Clay historique ne peut pas être attribué à une
  cause unique a posteriori, mais les anciens rejets WebKit, le manque d'attribution réseau et les
  états de cache/version insuffisamment contrôlés expliquent pourquoi un morceau pouvait échouer
  puis remarcher après renouvellement naturel des caches.
- Les 39 documents joueur enregistrent maintenant un watchdog local, sans requête supplémentaire
  et sans URL utilisateur. Une ouverture interrompue avant la première frame prête est rattachée
  au `launch_summary` suivant avec son build, son type de route et son âge. Le lancement mesure
  aussi TTFB, téléchargement du document, parse DOM, disponibilité CSS/scripts, FCP, LCP, CLS et
  INP lorsqu'ils existent ; les observateurs sont coupés dès la fin du lancement.
- La politique cover reste volontairement à un seul WebP 1200 × 1200 par album. Le Service Worker
  possède l'allowlist exacte des 31 fichiers, plafonne `infra-covers-v2` à 31 et supprime à
  l'activation toute entrée obsolète sans vider les covers valides. Le warmup est limité à 2 covers
  sur tous les appareils et la mémoire décodée à 4. Les 27 covers album hors premier écran et les
  16 tuiles de playlists n'ont plus de `src` initial : un `IntersectionObserver` à 320 px les active
  à l'approche du viewport. Le test mobile local passe ainsi de 31 covers demandées à 10 images
  actives, dont seulement 2 déjà écrites dans le cache après le lancement.
- Le rapport privé filtre par défaut le schéma v4 et le build actif ; `--schema`, `--build`,
  `--platform` et `--since` permettent les audits ciblés. Il pagine jusqu'à 250 clés et avertit
  sous 20 lancements ou lectures, afin qu'un p95 sur trois lectures ne soit plus présenté comme une
  conclusion robuste. L'export Worker expose aussi le numéro de schéma de chaque session.
- Nettoyage KV Cloudflare : 7 981 clés legacy exactes (`batch2:`, `log:`, `batch:`) supprimées ;
  12 sessions `session4:` conservées avec expiration. Le Worker a été déployé sous la version
  `2611dc18-20a6-42cf-98c9-c687b0267329`; un HEAD R2 réel répond toujours 200 avec
  `Accept-Ranges`, ETag, CORS et cache immutable.
- Le viewport n'interdit plus le zoom utilisateur. Le générateur Music/R2 et l'audit de release
  protègent désormais le watchdog, le viewport accessible, l'alignement runtime/SW, l'inventaire
  cover exact et les limites de warmup. La PWA déjà installée se met à jour normalement ; aucune
  réinstallation ni service payant n'est requis.
- Validation : 19 contrôles de régression, syntaxe Worker/runtime, déploiement Wrangler et lecture
  R2 passent. Identifiants atomiques : runtime/CSS `audiofix397-20260822`, Service Worker
  `infra-shell-20260822-audio397`.

## 2026-08-21 — audiofix395 démarrage PWA sans dépendance CSS tierce

- La télémétrie a isolé une session lente `audiofix392` : premier rendu à 11 944 ms,
  `DOMContentLoaded` à 11 993 ms et première frame applicative à 13 766 ms, sans
  `controllerchange` ni reload Service Worker. Les autres lancements iOS PWA observés restent
  entre 312 et 947 ms ; le catalogue et les caches HTML étaient sains.
- La feuille critique ne charge plus Google Fonts par `@import`. L'interface publique utilise
  désormais la pile système locale Avenir/San Francisco/Helvetica, avec Antique Olive auto-hébergée
  inchangée. Un réseau tiers lent ne peut donc plus retenir le premier rendu de toute la PWA.
- Les scripts runtime externes des 39 documents joueur sont `defer` et restent dans leur ordre
  historique. Le générateur privé reproduit ce contrat lors d'une future génération.
- Le garde de release refuse désormais tout import CSS distant dans `styles.css` et tout script
  runtime joueur qui redeviendrait bloquant pour le parseur. Audio, catalogue, R2, Worker, file,
  fullscreen et géométrie iPhone restent inchangés.
- Identifiants atomiques : runtime/CSS `audiofix395-20260821`, Service Worker
  `infra-shell-20260821-audio395`.

## 2026-08-21 — audiofix394 proxy audio Worker sans domaine

- Le compte Cloudflare ne contient actuellement aucune zone DNS compatible avec un domaine R2
  personnalise. Le runtime public ne depend donc plus du endpoint de developpement `r2.dev` :
  les 284 pistes passent par `https://infra180-api.pages.dev/audio/`, deja lie au bucket
  `infra-audio` par le Worker.
- Le chemin Worker conserve les contrats indispensables au lecteur iOS : requetes `GET`/`HEAD`,
  plages simples, reponses `206`, `Content-Range`, `Content-Length`, `audio/mp4`, ETag, CORS et
  cache immutable. Le Service Worker n'intercepte que le prefixe
  `/audio/assets/music/streams/`; le catalogue et la telemetrie du meme host restent hors de ce
  chemin.
- Les pages album/playlist et l'accueil preconnectent maintenant l'origine Worker. Le generateur
  Music/R2 et l'audit distant utilisent le meme proxy par defaut afin que les prochaines
  synchronisations ne reintroduisent pas `r2.dev`.
- Identifiants atomiques : runtime/CSS `audiofix394-20260821`, Service Worker
  `infra-shell-20260821-audio394`. Le nouveau shell supprime les anciens caches 393 mais conserve
  le cache audio segmente v9 ; ses entrees sont separees par URL et ne peuvent donc pas servir
  une ancienne origine a la nouvelle release.
- Validation requise apres publication : lecture reelle dans la PWA iPhone, notamment Clay,
  changement de piste, arriere-plan/ecran verrouille et bascule Wi-Fi/4G.

## 2026-08-21 — purge R2 conservatrice et plafond gratuit

- L'inventaire API initial de `infra-audio` comptait 8 498 objets / 41,293 Go. La cause etait
  la boucle du 11–17 juillet deja corrigee dans le synchroniseur : MARSELHA, CDM et H2o avaient
  ete republies sous de nouveaux prefixes apres publication live mais avant le snapshot SQLite.
- Le plan de purge a protege les 284 cles du catalogue live
  `catalog-20260802T183541Z-53dd6082c0` et toutes les references du depot. Une cle n'etait
  supprimable que si une autre cle R2 presentait simultanement le meme chemin audio logique,
  la meme taille et le meme ETag.
- 4 402 copies strictement identiques, soit 37,557 Go, ont ete supprimees. Le bucket intermediaire
  contenait 4 096 objets / 3,736 Go ; aucun candidat ne subsistait, aucun objet protege ou
  survivant ne manque et les 284 sources publiques repondent toutes `206 bytes 0-1`.
- L'inventaire, les catalogues, le plan avec `restore_from`, la progression et le resultat sont
  conserves hors Git sous
  `/Users/infra/CODEX_APP/SITE_INFRA./BACKUPS/r2-dedup-20260821/`.
- Le synchroniseur prive execute desormais un inventaire R2 exact avant chaque upload audio.
  Il avertit a 8 Go et bloque seulement une projection au-dessus de 9 Go : il n'existe aucun
  plafond artificiel a 3 Go ni limite fixe de nombre de pistes. Un objet audio deja present avec
  le meme hash est reutilise au lieu d'etre reuploade ; `audit-r2-budget` expose le controle en
  lecture seule.
- La retention minimale finale conserve exclusivement les 284 cles audio du catalogue live et
  `catalog/latest.json` : 285 objets / 2 097 539 929 octets. Les 209 audios inactifs et 3 602 JSON
  historiques restants ont ete verifies localement puis supprimes de R2, soit 3 811 objets /
  1 638 652 102 octets. Les 284 lectures partielles publiques repondent `206`, sans erreur.
- Le tampon local de 3 811 fichiers a ete supprime apres cette verification : aucun ancien audio
  ne reste dans `BACKUPS` ou `_private/runtime`. Seuls les inventaires et rapports d'audit legers
  restent sous `/Users/infra/CODEX_APP/SITE_INFRA./BACKUPS/r2-minimal-retention-20260821/`.
- Le Worker `61010afd-f21c-4d2e-ab4c-e1a2e39f6223` n'ecrit plus de
  `catalog/releases/*` et efface chaque candidat apres publication. Le LaunchAgent Music reste
  actif ; apres chaque publication et toutes les six heures, il retire les audios devenus
  orphelins sans bloquer la synchronisation si le menage doit etre retente.

## 2026-08-21 — audiofix393 récupération audio observable et catalogue aligné

- L'analyse des sessions des 18–19 août a isolé quatre tentatives réelles `FUJIN`/`NYQUIST`
  rejetées par WebKit avec `NotSupportedError`, puis `MEDIA_ERR_SRC_NOT_SUPPORTED` (`code=4`,
  `readyState=0`, `networkState=3`). Les objets R2 et leurs métadonnées audio sont restés
  inchangés ; la cause exacte côté livraison n'était pas prouvable car le client ne conservait
  ni statut HTTP ni validité de `Content-Range`.
- Un résultat négatif de `waitForAudioReadiness()` n'autorise plus un nouvel appel aveugle à
  `play()`. Après le reset unique, le fallback attend 800 ms, effectue une sonde réseau
  `Range: bytes=0-1` hors cache, exige `206`, un `Content-Range` 0–1 cohérent, un type audio et
  exactement deux octets, puis attend de nouveau la readiness avant lecture. Une réponse
  invalide laisse la piste explicitement retentable par l'utilisateur sans boucle automatique.
- Le Service Worker classe les sondes et replis R2 en `range_ok`, `http_error`, `range_invalid`,
  `type_invalid` ou `fetch_rejected`, sans lire le corps audio. Statut, durée, bornes Range,
  taille, stratégie et vraie erreur de `play()` sont corrélés au `request_token` de la transition.
- `play_rejected`, le `MediaError` consécutif et `recovery_failed` sont maintenant fusionnés dans
  un seul `track_transition`. Le résumé ne recompte plus le même essai comme rejet + erreur
  média ; les erreurs survenant après une lecture réellement démarrée restent distinctes.
- `launch_summary.catalog_source` expose désormais `local`, `live-cache`, `live` ou
  `embedded-fallback`, et le champ existant `state` porte l'identifiant de release. Aucun
  changement de schéma Worker ni déploiement Worker n'est requis.
- Le fallback public est aligné sur le contenu de
  `catalog-20260802T183541Z-53dd6082c0` : 31 albums / 284 pistes, ajout de `LUNE DE SANG` et
  source immuable `v20260801...` pour `H2o`. Le gabarit ancien du générateur n'a pas été retenu ;
  les wrappers SPA et la sonde de lancement des pages courantes sont préservés.
- Le host audio reste `pub-…r2.dev` : aucun domaine R2 custom utilisable n'est configuré dans le
  projet. La migration vers un domaine Cloudflare de production reste l'action infrastructure
  prioritaire pour supprimer l'exposition aux limites variables du endpoint de développement.
- Identifiants atomiques : runtime/CSS `audiofix393-20260821`, Service Worker
  `infra-shell-20260821-audio393`. Rollback : restaurer `audiofix392`/`audio392`, les trois modules
  de récupération/télémétrie et les 283 pistes ; le cache audio segmenté v9 et les objets R2 ne
  sont pas modifiés.
- Validation automatisée : syntaxe des 24 scripts, cache/Range Service Worker, récupération
  `NotSupportedError`, déduplication et confidentialité v4, catalogue local-first, 39 documents
  sur la release atomique, 31 albums / 284 pistes, frontières publiques et les 19 contrôles
  `npm test` passent. La validation tactile finale dans la PWA iPhone reste à effectuer.

## 2026-08-15 — audiofix392 télémétrie fidèle, handoff thématique et file sérialisée

- La télémétrie v4 conserve le même schéma, les clés `session4:<session_id>`, les plafonds de
  48 événements / 32 Kio et une seule écriture KV par session. En arrière-plan,
  `track_change_count` suit maintenant exclusivement la source logique réellement active : un
  prefetch ne peut plus être interprété comme une piste audible. Une transition encore ouverte
  est clôturée `superseded` dès l'arrivée du token suivant et le résumé incrémente
  `track_superseded_count`.
- Les résultats `media_command` sont monotones. Une progression confirmée à 600 ou 1500 ms
  suffit à produire `success`, qui ne peut plus être rétrogradé par une sonde `dispatched` ou par
  le scellement. Le chemin `audio_play_event` rattache la reprise native à l'interruption et à la
  commande existantes avec la même source, le delta de position et le même `command_token`.
  `error_name` est désormais réservé aux erreurs réelles ; les états normaux restent dans
  `reason`.
- Le handoff `dual_route` fige avant staging les variables calculées de thème sur la source et la
  destination. Le fond de sécurité global suit la couche supérieure sans transition, la
  destination dispose de deux frames de rendu avant promotion et la source reste une frame de
  plus avant détachement. Les tokens temporaires sont ensuite retirés, y compris sur une Home
  vivante conservée. Les ressources relatives de cette Home sont aussi figées avant l'écriture
  d'historique afin qu'un changement de base URL ne déclenche jamais `/music/assets/...`. La
  restauration Home et du scroll ainsi que les nombres de couches sont exposés dans
  `spa_navigation`.
- La preview de la file n'autorise plus qu'une transition CSS de groupe à la fois. Les nouvelles
  cibles sont coalescées vers la plus récente sans redémarrer l'animation ; le hit-test conserve
  sa géométrie immuable. Au commit, les rectangles réellement affichés sont capturés, la preview
  est annulée sans frame intermédiaire, `movePlaylistItem()` est appelé une seule fois et un
  unique FLIP final est attendu avant de retirer le ghost et de révéler la source.
- Le rapport privé expose une section `media_commands`, les latences de commande, les
  contradictions historiques `confirmed + incomplete` et les transitions `superseded`.
  `/status`, `/export`, la TTL et la déduplication restent compatibles. Worker déployé avant le
  client : `dbaeecb1-d3fb-4ece-a17a-cd834f5324c1`.
- Validation automatisée : Worker v2/v3/v4, confidentialité et déduplication, budget 32 Kio avec
  `dropped_events=0`, prefetch caché, supersession, commandes confirmées à 600/1500 ms, reprise,
  Home vivante/cache/réseau, scroll, invariants des couches, swipe/covers/startup, file
  touch/pen/mouse et audit public. Les 19 contrôles `npm test` passent. Identifiants atomiques :
  runtime/CSS `audiofix392-20260815`, Service Worker `infra-shell-20260815-audio392`.

## 2026-08-07 — audiofix391 handoff SPA peint et file déterministe

- Le swap PWA utilise désormais un hôte stable `#infraSpaRouteHost`. Chaque document Home,
  album ou playlist fournit une `.spa-route-layer` autonome avec son fond ; le lecteur persistant
  `#infraSpaPersist` reste hors de cet hôte et n'est jamais recréé pendant la navigation.
- La destination est insérée au-dessus de la source, `inert` et presque transparente, puis attend
  une opportunité de rendu complète. Elle est révélée sans transition avant que la source ne soit
  détachée à la frame suivante. Les classes de route du `body` ne changent qu'à la promotion. La
  Home vivante et son scroll restent réutilisés au retour, sans clone, snapshot, canvas, délai fixe
  ni View Transition par défaut.
- Le réordonnancement capture une géométrie immuable à l'activation et compense uniquement le
  delta de scroll. Le hit-test n'interroge plus les rectangles transformés et applique une
  hystérésis de 10 px. La preview utilise une seule transition CSS de 170 ms sans WAAPI persistante ;
  la piste source est invisible dans le layout et le ghost reste son unique représentation.
- Au commit, l'ordre est modifié une seule fois. Les positions visuelles pré-commit sont comparées
  au DOM rerendu, un unique FLIP final sans `fill` persistant est attendu jusqu'à
  `animation.finished`, puis ghost, opacité, transitions et transformations sont nettoyés ensemble.
  La piste courante reste fixe et `prefers-reduced-motion` conserve le geste sans animation.
- La télémétrie v4 conserve ses familles et son unique rapport réseau. `spa_navigation` expose la
  stratégie `dual_route`, le temps de staging et l'ordre promotion/détachement ; `queue_reorder`
  expose les changements de cible, les redémarrages de preview, la concurrence maximale,
  `layout_hit_test` et la présence d'une source cachée. Les succès SPA sont agrégés en six
  représentants ; cette compaction alimente `spa_navigation_compacted_count` et ne compte jamais
  comme un `dropped_event`.
- Validation navigateur à 390×844 : ouverture et retour PWA observés sous la séquence
  source seule → destination stagée à `0.001` → source retenue + destination promue → destination
  seule, lecteur toujours persistant et zéro erreur console. Le geste tactile de file produit un
  ghost unique, une source invisible, trois lignes déplacées, l'ordre final attendu et aucun style
  résiduel.
- Validation automatisée : parité client/Worker v4, confidentialité, budget 32 Kio avec
  `dropped_events=0`, structure des 36 routes SPA, Home vivante, swipe/covers/startup, touch/pen/mouse,
  annulation, doublons, reduced motion, Service Worker, frontière publique et `npm test` — 19
  contrôles réussis. Worker déployé avant le client :
  `1300bf21-55ec-4fbd-b987-b2bed5038110`.
- Identifiants atomiques : runtime/CSS `audiofix391-20260807`, Service Worker
  `infra-shell-20260807-audio391`. La confirmation de l'absence de frame blanche au niveau des
  pixels composés reste le critère visuel de la campagne iPhone finale.

## 2026-08-07 — audiofix390 correctifs PWR post-télémétrie

- La campagne `audiofix389` a reproduit les quatre écarts signalés : le swipe gauche horizontal
  terminait en `unsupported_direction`, les deux réordonnancements tactiles étaient committés avec
  `flip_started=false`, les interruptions restaient au stade `paused/detected`, tandis que les
  navigations observées avaient leurs covers prêtes aux deux premières frames. La politique de
  swap SPA reste donc inchangée.
- Les covers d'album et la cover plein écran imposent maintenant `width:100%`, `height:auto`,
  `aspect-ratio:1/1` et `object-fit:contain`. Les dimensions HTML `1200×1200` restent intrinsèques ;
  `spa_navigation` enregistre désormais le rectangle rendu, son ratio au millième, la conformité à
  1 % et l'`object-fit` réellement calculé.
- Le swipe album accepte `dx` positif et négatif avec le même verrou d'axe à 10 px, le même seuil
  absolu de 58 px et la dominance horizontale 1,2. `swipe_left` et `swipe_right` appellent la même
  ouverture SPA et suppriment le clic synthétique pendant 900 ms. Un geste commencé avant le
  runtime finit dans le probe de tête puis ouvre le lien natif une seule fois ; la destination
  reprend le même token depuis `sessionStorage` et le clôt en `opened`.
- La reprise après appel conserve token, source et position. Un état Audio Session directement
  échantillonné à `active` est accepté même si `statechange` a été manqué ; la source doit être
  identique et l'écart inférieur à deux secondes. Une position iOS remise à zéro est restaurée,
  puis le runtime attend 500 ms un Play natif avant une seule tentative gardée dans la fenêtre de
  huit secondes. Une Pause explicite, une source changée ou l'absence d'état `active` interdit la
  reprise.
- Le réordonnancement garde son ghost et anime les lignes intermédiaires, puis le DOM final, par
  FLIP de 170 ms avec `cubic-bezier(0.22, 1, 0.36, 1)`. Les lignes utilisent une clé piste +
  occurrence, la piste courante ne bouge jamais et toutes les transformations sont nettoyées.
  `prefers-reduced-motion` applique l'ordre immédiatement. La télémétrie attend les promesses
  réelles de fin et enregistre `lift_finished` et `flip_animation_count`.
- Un `controllerchange` Service Worker survenant pendant le démarrage reste en attente : aucun
  reload n'est planifié avant la fin de `initPage()`, la disponibilité du catalogue et deux frames
  applicatives. Les rapports restent v4, sans heartbeat ni nouvelle requête, avec une seule écriture
  KV par session. Le Worker compatible a été déployé avant le client sous la version
  `110bf5bb-c3b0-4006-8a37-d528beedb097`.
- Validation automatisée : Worker v2/v3/v4, confidentialité et déduplication, campagne représentative
  sous 32 Kio avec `dropped_events=0`, swipe gauche/droite/vertical/froid, garde de reprise, carré
  V-23π56, touch/pen/mouse, deux FLIP, reduced motion, startup readiness, audit public et `npm test`.
  Identifiants atomiques : runtime/CSS `audiofix390-20260807`, Service Worker
  `infra-shell-20260807-audio390`.

## 2026-08-07 — télémétrie PWR v4 avant correctifs UX

- Le Worker accepte désormais les rapports de session 2, 3 et 4. Une session v4 utilise la clé
  déterministe `session4:<session_id>` ; la déduplication, la limite de 48 événements / 32 Kio,
  la rétention de sept jours et l'unique `put` KV maximum par rapport restent inchangées. Les
  allowlists couvrent aussi les champs de swap, token de navigation, dimensions de cover,
  lancement, arrière-plan, swipe et file. Version Worker déployée :
  `2d59e201-498e-4930-aa2f-1be53ed06661`.
- Le passage en `hidden` ne clôt plus une lecture, un démarrage, une interruption ou une recovery.
  Il ouvre un unique `background_window` local, mis à jour au plus toutes les 30 secondes de
  progression réelle et envoyé seulement lors de la fin de session. `pagehide.persisted` distingue
  BFCache et déchargement ; une session v3 abandonnée garde son schéma lors du retry v4.
- Le lancement, les swipes d'album et les réordonnancements de file utilisent des composites
  bornés et corrélés. Un observateur passif placé en tête de l'accueil transfère aussi les gestes
  terminés avant que le handler soit prêt. La navigation SPA existante est enrichie avec le
  déclencheur, la surface, le rang, la moitié basse, la restauration de scroll, la réutilisation du
  DOM, le cache et l'état des covers aux deux premières frames.
- Ce lot est strictement télémétrique : le swipe reste à droite seulement et conserve ses seuils,
  le ghost de file garde son animation actuelle sans FLIP, et la politique de swap/covers n'est pas
  modifiée. Les correctifs seront choisis après la campagne iPhone documentée dans
  `DOCS/TELEMETRY_AND_UX_PLAN_2026-08-07.md`.
- Validation : tests confidentialité/lifecycle client, Worker v2/v3/v4 avec retry/conflit/parité,
  swipe froid et instrumentation de file, syntaxe JavaScript, audit public et `npm test` complets.
  Identifiants atomiques : runtime/CSS `audiofix389-20260807`, Service Worker
  `infra-shell-20260807-audio389`.

## 2026-08-07 — audiofix388 navigation PWA sans frame de cover intermédiaire

- Les 31 pages album réservent désormais leur hero en `1200×1200`, avec ratio carré,
  `decoding="sync"`, priorité haute et preload déclaré dans le document. Le preload n'est pas
  réinséré par la SPA et cible donc uniquement les ouvertures directes/fallback ; le routeur
  conserve son verrou de décodage avant swap.
- Le swap mobile/PWA reste atomique (destination ajoutée avant retrait de l'ancienne route) et
  le scroll reste décalé à la frame suivante. Une classe de paint temporaire neutralise aussi
  les transitions de `html`, `body` et `body::before` jusqu'aux deux premières frames mesurées,
  afin qu'un changement de fond ne ressemble plus à un clignotement de pochette.
- Le swap simple sans snapshot compositeur devient la voie par défaut. Le contrôle interne
  `?pwa-swap=view` réactive la View Transition pour une comparaison sur le même iPhone pendant
  la session ; son image-pair reçoit l'isolation recommandée par la spécification. Le mode
  réellement exécuté, le type de route et les temps de première/deuxième frame rejoignent le
  lot télémétrique compact existant, sans nouvelle requête.
- Le warmup PWA classe maintenant seulement les covers réellement dans le viewport. Le
  générateur privé ne produit plus de JPG/WebP 480/900 dans `public/` : son JPEG de travail
  reste sous `_private/runtime`, et tout remplacement d'une URL non versionnée est refusé afin
  d'imposer `COVER_OVERRIDES` et son SHA-256.
- Références : [WHATWG — décodage et dimensions intrinsèques des images](https://html.spec.whatwg.org/multipage/images.html#decoding-images),
  [W3C — View Transitions Level 1](https://www.w3.org/TR/css-view-transitions-1/) et
  [web.dev — réserver l'espace des images](https://web.dev/articles/optimize-cls).
- Identifiants atomiques : runtime et CSS `audiofix388-20260807`, Service Worker
  `infra-shell-20260807-audio388`. Audio, prefetch de pistes, Media Session, fullscreen et
  géométrie iPhone sont inchangés ; l'acceptation visuelle finale reste le test PWA sur iPhone.

## 2026-08-06 — ouverture d'album par swipe droit et Play d'album explicite

- Sur l'accueil tactile, un glissement horizontal vers la droite commencé sur une carte du
  module Albums ouvre désormais sa page par le routeur SPA existant. Le geste se verrouille
  après 10 px, exige 58 px vers la droite et laisse les mouvements verticaux au scroll natif.
- L'appui long QR reste prioritaire tant que le doigt ne bouge pas ; dès 12 px, son propre
  garde-fou l'annule. Le clic synthétique suivant un swipe réussi est supprimé afin de ne jamais
  lancer deux navigations concurrentes. Playlists, applications et glissements vers la gauche
  restent inchangés.
- Chaque page album affiche un unique bouton Play/Pause sur la ligne du résumé, sans restaurer
  l'ancien transport Previous/Next/Shuffle. Un album étranger ou la Radio active est remplacé
  explicitement par l'album affiché et sa piste 1 ; une piste du même album est reprise ou mise
  en pause sans rechargement. Les pages playlist ne reçoivent pas ce bouton.
- Tests dédiés : seuil/direction/scroll/dédoublonnage du swipe, adoption d'album depuis une file
  étrangère, Play/Pause de la piste courante, QR, cache SPA, stabilité audio et audit de release.
- Identifiants atomiques : runtime et CSS `audiofix387-20260806`, Service Worker
  `infra-shell-20260806-audio387`.

## 2026-08-06 — levée visuelle de la piste saisie dans « À suivre »

- Le geste tactile fiable d'audiofix385 reste strictement inchangé. Sa copie visuelle retrouve
  une prise proche de l'aperçu natif WebKit observé avant le correctif : apparition adoucie,
  montée de 4 px et échelle de `0.985` à `1.015` en 150 ms, avec ombre progressive.
- Le fantôme est replacé juste au-dessus du stacking context fullscreen ; son ancien `z-index`
  le laissait derrière l'overlay et ne montrait que la ligne source assombrie.
- L'animation est limitée au fantôme tactile : drag/drop souris, ordre de file, piste courante,
  auto-défilement, audio et navigation ne changent pas. `prefers-reduced-motion` la désactive.
- Validation Chromium : animation effectivement en cours à mi-parcours puis stabilisée, fantôme
  visible au-dessus de l'overlay en 1280 px et 390 px, dépôt tactile et ordre de file conservés.
- Identifiants atomiques : runtime et CSS `audiofix386-20260806`, Service Worker
  `infra-shell-20260806-audio386`.

## 2026-08-05 — réordonnancement tactile de la file « À suivre »

- En plein écran, un appui long de 420 ms sur une piste future active désormais son
  réordonnancement tactile dans la PWA et sur les écrans desktop tactiles. Le déplacement à la
  souris par glisser-déposer reste inchangé et le stylet dispose du même parcours par Pointer Events.
- Une intention de défilement avant l'activation annule le geste. Une fois la piste saisie, un
  fantôme visuel, les repères avant/après et l'auto-défilement en bord de liste rendent le dépôt
  explicite, sans autoriser le déplacement de la piste en cours.
- Tests : contrat statique dédié, stabilité audio, glisser natif desktop et appui long tactile
  validés dans Chromium aux largeurs 1280 px et 390 px. Validation matérielle iPhone encore à faire.
- Identifiants atomiques : runtime et CSS `audiofix385-20260805`, Service Worker
  `infra-shell-20260805-audio385`.

## 2026-08-05 — audiofix384 reprise PWA après interruption téléphonique

- Le lecteur global demande `navigator.audioSession.type = "playback"` avant son initialisation
  lorsque WebKit expose Audio Session, sans démarrer de média ni prendre le focus à froid.
- La transition système `interrupted → active` ouvre une fenêtre unique de 8 secondes pendant
  laquelle la reprise interne WebKit est autorisée sur la même piste. Le garde-fou historique
  continue de bloquer toute reprise cachée sans interruption reconnue, expirée ou sur une autre
  source ; aucun `play()` aveugle n'est lancé en arrière-plan.
- Une Pause explicite Media Session annule la reprise en attente. La télémétrie compacte conserve
  l'état et la transition Audio Session, puis distingue `system_resume_allowed` des blocages.
- Tests : API supportée/absente, état encore interrompu, fenêtre expirée, source différente,
  absence de garde et ordre de contrôle avant le blocage caché.
- Identifiants atomiques : runtime `audiofix384-20260805`, Service Worker
  `infra-shell-20260805-audio384`, CSS inchangée `audiofix381-20260802`.

## 2026-08-02 — pochette Media Session conservée jusqu'au décodage suivant

- Media Session ne publie plus l'icône blanche générique lorsqu'aucune pochette d'album réelle
  n'est encore résolue. La dernière métadonnée d'album valide reste en place pendant ce court
  intervalle, y compris lors d'un changement de piste ou d'un handoff vers l'écran verrouillé.
- Une nouvelle URL canonique 1200 WebP est préchargée et décodée par le cache d'images partagé
  avant d'être confiée à WebKit. La garde par clé de piste empêche toujours une ancienne requête
  asynchrone de remplacer la piste courante ; un échec reste retentable sans afficher le fallback.
- Audio, ordre des files, commandes Media Session, prefetch et géométrie PWA restent inchangés.
- Identifiants atomiques : runtime `audiofix383-20260802`, Service Worker
  `infra-shell-20260802-audio383`; CSS inchangée `audiofix381-20260802`.

## 2026-08-02 — ordre des modules d'accueil conservé au runtime

- L'ordre statique `Albums → Playlists → Clips → Applications` est désormais réappliqué tel
  quel après l'hydratation et les retours SPA. Le helper runtime précédent ignorait Playlists et
  déplaçait donc involontairement ce module avant Albums.
- Albums reste ouvert par défaut et Playlists replié ; les quatre playlists, leurs mosaïques et
  leurs files Music en lecture seule sont inchangées.

## 2026-08-02 — retour Albums en ouverture et mosaïques de playlists

- L’accueil présente de nouveau Albums en premier et ouvert par défaut ; Playlists reste juste
  en dessous et replié au chargement, sans changer l’ordre ☾, ☀, ❄, 𓅃 ni les files audio.
- Chaque carte et page de playlist affiche une mosaïque 2×2 calculée à partir des quatre
  premiers albums distincts rencontrés dans l’ordre Music. Les quatre covers dédiées restent
  archivées dans `public/assets/branding/`, mais ne sont plus référencées ni précachées.
- Le générateur privé et `tools/test-music-playlists.js` protègent ce contrat. Identifiant de
  feuille et données PWA : `playlist-collage-20260802`.

## 2026-08-02 — audiofix381 Document PiP plein cadre

- Le document PiP ne réserve plus de marge autour du lecteur : le player occupe toute la
  surface située sous la barre de sécurité du navigateur, sans bordure, ombre ni rayon de carte.
  Un padding strictement interne de 14 px conserve la respiration de la cover et des commandes.
- L’ouverture demande `disallowReturnToOpener: true` afin de masquer le bouton de retour à
  l’onglet lorsque Chrome l’accepte. L’origine, la fermeture et la barre de sécurité restent
  contrôlées par le navigateur et ne sont ni masquées ni simulées.
- Le fond minimal injecté utilise désormais la variable de thème dès l’ouverture afin d’éviter
  un flash gris avant le chargement de la feuille de style.
- La taille demandée reste issue du mini-player puis bornée à 320–560 px de large et
  180–420 px de haut, avec un repli initial à 360×180. Les commandes suivent trois états
  recalculés au resize : compact sous le seuil cover, intermédiaire sous 520×240, puis large.
  Aucune commande n’est masquée ; seuls la grille, les espacements et les tailles s’adaptent.
  Le lifecycle, la navigation SPA et toutes les actions audio sont inchangés.
- Identifiants atomiques : runtime et CSS `audiofix381-20260802`, Service Worker
  `infra-shell-20260802-audio381`.

## 2026-08-02 — restauration visuelle complète du player pré-audio377

- Les deux surcharges `var(--accent)` introduites avec `audio377` sont retirées : le mini-player
  reprend sa couleur active `var(--ink)` et le plein écran retrouve son état actif blanc, avec
  les modes inactifs grisés.
- La règle qui figeait l’égaliseur courant en pause est également retirée afin de reproduire
  exactement le comportement visuel antérieur. La logique Play contextuelle d’`audio377` reste
  intégralement conservée.
- Identifiants de diffusion : Service Worker `infra-shell-20260802-audio380`, CSS
  `audiofix380-20260802`.

## 2026-08-02 — retrait du Clear HUD du mini-player PWA

- Le mini-player mobile est restauré à l’identique de la CSS publiée avant le Clear HUD :
  dimensions, empilement titre/album/progression, icônes, blur, rayon et ombre d’origine.
- Le rollback ne modifie ni le runtime audio `audiofix377-20260801`, ni les playlists publiées
  le 2 août, ni le lot Document PiP encore local.
- Identifiants de diffusion : Service Worker `infra-shell-20260802-audio379`, CSS
  `audiofix379-20260802`. Le nouvel identifiant force l’iPhone à abandonner le cache audio378.

## 2026-08-01 — audiofix377 Play à froid contextuel

- Le Play global sans source démarre désormais la première piste de la page album ou playlist
  affichée. L’accueil conserve exclusivement le démarrage Radio aléatoire préparé.
- L’adoption de la page est limitée au vrai démarrage à froid : une source existante, même en
  pause après navigation, reprend sa file courante sans désactiver Radio ni changer d’album.
- Une collection contextuelle désactive Radio et Shuffle, annule les préparations Radio devenues
  obsolètes et conserve `playlistKind: "playlist"` ainsi que l’ordre multi-albums des playlists.
- Mini-player, plein écran et Document PiP partagent le même état `is-on` / `aria-pressed` ; les
  modes actifs utilisent l’accent et l’égaliseur d’une piste courante reste immobile en pause.
- Tests : démarrage album/playlist synchrone dans le geste, conservation d’une session existante,
  ordre de collection, états de modes, audit audio/PWA et frontière publique.
- Identifiants : `audiofix377-20260801`, `infra-shell-20260801-audio377`, CSS
  `audiofix377-20260801`.

## 2026-08-01 — audiofix376 commandes iPhone et télémétrie Media Session v3

- `Previous` applique désormais la même règle sur le plein écran et Media Session : au-delà de
  3 secondes, la piste courante repart à 0 sans nouveau chargement ni second `play()` ; avant
  le seuil, la piste précédente est sélectionnée. Les bornes Album, Radio et historique
  Shuffle redémarrent la piste courante sans boucler.
- La télémétrie événementielle v3 conserve une seule entrée compacte par commande distante,
  mise à jour par jeton avec l’action, la décision, l’état avant/après, les sondes à
  600/1500/3000 ms, la récupération et l’issue finale. Les capacités Media Session et les
  interruptions système sont également compactées, sans URL audio ni user-agent brut.
- `remote_hidden` et `remote_visible` sont des indices issus de Page Visibility. Ils ne sont
  jamais présentés comme une identification certaine de l’écran verrouillé ou du Control
  Center, distinction que l’API Media Session ne fournit pas.
- Le Worker accepte les sessions v2 et v3, stocke v3 sous `session3:`, rejette par `409` un
  identifiant réutilisé avec un contenu différent et répond sans réécriture à un retry
  identique. La limitation `/log` utilise le binding Rate Limiting Cloudflare au lieu d’un
  compteur KV concurrent ; les logs d’ingestion structurés excluent toute donnée de piste.
- Identifiants : `audiofix376-20260801`, `infra-shell-20260801-audio376`.

## 2026-08-01 — consolidation des guides et métadonnées des apps

- `README.md`, l’architecture et le rapport courant pointent désormais sur la baseline publiée
  `audiofix376-20260801` et décrivent les quatre playlists Music en lecture seule.
- La description obsolète du visualiseur à 500 000 grains est retirée de l’architecture active :
  le mode publié reste la comparaison FFT pure, sans ligne médiane ni allocation de particules.
- Les trois pages d’applications disposent d’un titre distinct, d’une description et d’une URL
  canonique. Leur date, ainsi que celle de l’accueil, est actualisée dans le sitemap.
- Les chemins des guides locaux et de l’outil Music/R2 sont réalignés sous `_private/`.

## 2026-08-01 — Read-only Music playlists

- The four exact Music.app user playlists (`INFRA ☀`, `INFRA ☾`, `INFRA ❄`, `INFRA 𓅃`) are exported read-only and matched to the existing 283-track public catalogue by Music persistent ID; persistent IDs remain private and are omitted from `public/data/playlists.json`.
- The home page opens Playlists first and keeps Albums closed by default. Each playlist has a static, SEO-addressable page under `public/playlists/`, backed by the shared player runtime and cached by the PWA shell.
- Playlist queues use a dedicated `playlistKind: "playlist"` so shuffle, next/previous, and session restore retain the complete cross-album order without invoking album-continuity expansion.
- `tools/test-music-playlists.js` protects the four names, signs, native Music order, 234 occurrences, 225 unique catalogue sources, generated pages, home ordering, and queue contracts.

## 2026-08-01 — Playlist signs and four-cover mosaics

- Visible playlist titles are reduced to their black sign (`☀`, `☾`, `❄`, `𓅃`) at a larger size, while the complete `INFRA + sign` name remains in accessible labels, metadata, and structured data.
- Home cards and playlist heroes reuse the first four distinct album artworks encountered in native Music order as a gapless 2×2 mosaic. No derivative image file is generated, and the read-only playlist export remains the source of truth.
- Playlist-only presentation lives in `public/assets/css/playlists.css`, keeping the frozen shared fullscreen/audio stylesheet unchanged.

## 2026-08-01 — mini-player PWA Clear HUD

- Identifiants : runtime inchangé `audiofix377-20260801`, Service Worker
  `infra-shell-20260801-audio378`, CSS `audiofix378-20260801`.
- Le mini-player mobile conserve ses cinq commandes, le favori, le seek et des cibles tactiles
  de 44 px, mais rassemble désormais le titre et l’album sur une ligne. La progression de 2 px
  est intégrée à la base de cette ligne sans ajouter une troisième zone verticale.
- La surface reste une seule couche de verre : rayon 14 px, tint dépendant du thème, blur ramené
  de 20 à 13 px, ombre raccourcie et liseré interne d’un pixel. Les icônes sont visuellement
  réduites à 22 px, avec un anneau fin sur Lecture/Pause et un point d’état pour Radio/Shuffle.
- L’ancrage `env(safe-area-inset-bottom)` et le calcul dynamique `--mobile-player-space` sont
  inchangés. Le patch est borné à `max-width: 980px` et ne modifie ni le Document PiP, ni le
  fullscreen, ni le moteur audio.
- `prefers-reduced-transparency: reduce` utilise une surface quasi opaque sans blur. Les
  navigateurs sans `backdrop-filter` reçoivent également un fallback opaque adapté au thème.

## 2026-07-24 — audiofix374 comparaison FFT pure

- L’état complet précédent est figé par le tag Git annoté
  `backup-audiofix373-20260724`, pointant sur le commit `8dd8721`.
- `PURE_FFT_MODE` conserve uniquement le spectre live : remplissage miroir, contour rouge
  immédiat et contour blanc lissé. La ligne horizontale médiane est retirée.
- Le mode pur crée un champ de zéro particule et court-circuite la simulation ainsi que le
  compositing de la poudre. Il évite donc l’allocation des tableaux des 500 000 grains, tout en
  conservant l’implémentation derrière le commutateur pour une comparaison ou un retour précis.
- Le test du visualiseur vérifie deux contours FFT, le remplissage, l’absence de surface poudre,
  l’absence de pixels particules, l’arrêt après Pause et une télémétrie particules entièrement
  nulle.
- Aucun changement audio, CSS, PWA, navigation, prefetch ou Media Session.
- Identifiants : `audiofix374-20260724`, `infra-shell-20260724-audio374`.

## 2026-07-24 — audiofix373 spectre ondulant et hélice compacte

- Le rayon de la double hélice centrale passe de `0.12 + signal × 0.52` à
  `0.035 + signal × 0.18`, soit environ 4–16 px dans le cadre courant au lieu de 10–43 px.
  L’influence du flux est réduite et son drive reçoit une attaque de 90 ms et une retombée de
  240 ms, ce qui conserve la rotation tout en supprimant les ouvertures brutales.
- Le spectre logarithmique est filtré sur cinq points avec le noyau binomial
  `[1,4,6,4,1]/16`. Les grains utilisent directement ces niveaux lissés : une attaque se diffuse
  progressivement aux fréquences voisines au lieu de former une colonne verticale isolée.
- Les contours rouge et blanc utilisent des courbes quadratiques par points médians. Cette
  interpolation reste dans l’enveloppe convexe des valeurs et n’ajoute donc pas de dépassement.
  L’enveloppe blanche garde chaque maximum physique brut puis relève seulement ses voisins avec
  le même filtre, afin de lisser les pentes sans couper un grain.
- Le test mesure le rendu courbe, borne le rayon centrifuge sous 20 px, vérifie la traîne, le
  retour au repos, les deux faces et le confinement FFT. Aucun changement audio, CSS, PWA,
  navigation, prefetch ou Media Session.
- Identifiants : `audiofix373-20260724`, `infra-shell-20260724-audio373`.

## 2026-07-24 — audiofix372 double hélice centrifuge au centre du FFT

- Parmi les 500 000 grains de `audiofix371`, 60 000 forment désormais deux flux hélicoïdaux
  opposés autour de l’axe central fixe. Les phases spatiales sinus/cosinus sont pré-calculées ;
  chaque frame ne calcule que la rotation globale des deux sens.
- Le niveau, le flux positif et l’énergie FFT locale déterminent le rayon. Les attaques écartent
  les grains du centre comme une impulsion centrifuge, sans dépasser l’enveloppe blanche. La
  population terrestre suit rapidement la cible ; la population lunaire conserve une traîne
  plus lente avant de revenir vers son fin rayon de repos.
- Les 440 000 autres grains ne sont plus concentrés dans 5 px : leur lit est distribué à partir
  d’un corridor central libre, et son opacité tombe à 34 % lorsqu’ils sont immobiles. Les grains
  en mouvement récupèrent leur opacité complète.
- La télémétrie compacte ajoute le nombre de grains hélicoïdaux, leur activité maximale et leur
  rayon maximal. Le test vérifie les deux faces, la traîne centrifuge, le retour au repos, le
  confinement FFT et l’unicité du graphe Web Audio.
- Identifiants : `audiofix372-20260724`, `infra-shell-20260724-audio372`. CSS, PWA mobile,
  prefetch, navigation, Media Session et moteur audio restent inchangés.

## 2026-07-24 — audiofix371 poudre terrestre et lunaire sur deux faces

- Le visualiseur desktop contient désormais 500 000 grains persistants : 250 000 sous gravité
  terrestre de 9,80665 m/s² et 250 000 sous gravité lunaire de 1,62 m/s². Chaque population est
  divisée également entre la face supérieure et la face inférieure du spectre.
- La gravité agit vers l’axe central sur les deux faces. Les grains terrestres produisent les
  chutes courtes et lourdes ; les grains lunaires utilisent une impulsion plus haute dans la même
  enveloppe FFT et forment une traîne naturellement plus lente avant leur retour au repos.
- Les états restent dans des tableaux typés compacts. Les accès aux tableaux sont localisés dans
  les boucles chaudes et l’écriture des pixels est intégrée au rasteriseur afin de limiter le coût
  des 500 000 corps sans multiplier les appels Canvas.
- Le confinement `audiofix370` est conservé : le contour rouge reste instantané et le contour
  blanc contient le grain le plus éloigné de chaque bande, quelle que soit sa face ou sa gravité.
  La télémétrie compacte distingue les deux populations et les deux faces sans nouvel envoi.
- Identifiants : `audiofix371-20260724`, `infra-shell-20260724-audio371`. CSS, PWA mobile,
  prefetch, navigation, Media Session et moteur audio restent inchangés.

## 2026-07-24 — audiofix370 100 000 grains contenus par l’enveloppe FFT

- Le champ desktop passe de 10 000 à 100 000 grains d’un pixel physique. Leurs états persistants
  sont stockés dans des tableaux typés compacts ; la tranche FFT et son interpolation sont
  préassignées à l’initialisation pour éviter 100 000 recherches de fréquence à chaque frame.
- Chaque grain est lancé par le niveau et l’attaque de sa propre tranche. Sa hauteur cible reste
  bornée par l’amplitude FFT locale, puis la gravité terrestre, la traînée et le rebond amorti de
  `audiofix369` gouvernent sa chute.
- Le contour rouge reste le spectre instantané. Le contour blanc devient l’enveloppe physique
  minimale entre le spectre lissé et le grain le plus haut de chaque tranche. Les grains restent
  donc cohérents avec le FFT sans dépasser le contour ni disparaître brutalement pendant la chute.
- Le tampon `ImageData` additionne l’alpha des grains qui occupent le même pixel au lieu de les
  écraser. La télémétrie compacte existante ajoute seulement le temps maximal de mise à jour de
  la poudre, toujours dans l’unique lot différé de session.
- Identifiants : `audiofix370-20260724`, `infra-shell-20260724-audio370`. CSS, PWA mobile,
  prefetch, navigation, Media Session et moteur audio restent inchangés.

## 2026-07-24 — audiofix369 poudre balistique pilotée par FFT

- La poudre desktop n’est plus géométriquement redimensionnée par le contour. Les 10 000 grains
  reposent dans un lit fin au-dessus de l’axe central et conservent entre les frames leur hauteur,
  leur vitesse, leur seuil de déclenchement, leur réponse et leur restitution.
- Le niveau et le flux positif de chaque bande FFT 40 Hz–16 kHz déterminent combien de grains
  partent et leur hauteur cible. La vitesse initiale vient de `sqrt(2 × g × hauteur)` ; après le
  départ, une gravité de 9,80665 m/s² à l’échelle de 100 px/m, une traînée légère et un unique
  rebond amorti produisent la chute. Une baisse du signal ne masque plus un grain en vol.
- Le rendu conserve exactement 10 000 grains : 85 % occupent un pixel physique et 15 % deux
  pixels, ce qui garde un aspect poudre sans augmenter l’overdraw. `ImageData`, DPR 1,5 et le
  plafond de 30 i/s sont conservés. Après Pause, le rendu continue seulement jusqu’au retour
  complet au repos.
- La télémétrie compacte existante ajoute les impulsions, le maximum de grains en vol, la hauteur
  maximale et la constante de gravité sans nouvel envoi Worker. Le test simule une attaque grave,
  coupe le signal, vérifie la persistance en vol puis le retour statique sous la gravité.
- Identifiants : `audiofix369-20260724`, `infra-shell-20260724-audio369`. CSS, PWA mobile,
  prefetch, navigation et moteur audio restent inchangés sous leur état validé.

## 2026-07-22 — audiofix368 mini-player desktop détachable en Document PiP

- Sur desktop compatible, déplacer le mini-player jusqu’à une marge de 18 px de n’importe quel
  bord puis relâcher ouvre une vraie fenêtre Document Picture-in-Picture, maintenue au-dessus
  des autres applications par le navigateur et repositionnable par l’utilisateur via l’OS.
- La fenêtre PiP reste branchée sur l’unique état audio : titre, album, lecture/pause,
  Previous/Next, Radio, Shuffle, favori et seek utilisent les mêmes commandes que le lecteur
  principal. La navigation SPA ne l’interrompt pas.
- Le format compact demandé est 320×180 et masque la cover. Dès que la fenêtre atteint les
  seuils desktop existants de 380×150, elle passe en disposition étendue et affiche la cover.
- Pendant le PiP, le mini-player de la page est masqué. La fermeture native restaure ce même
  player et son état. Un navigateur sans `documentPictureInPicture` conserve simplement le
  comportement de déplacement actuel.
- Le chargement CSS du document PiP est résolu depuis la base runtime afin de rester correct
  après une navigation SPA. Le Service Worker diffère ses rechargements tant que le PiP est
  ouvert ou en cours d’ouverture.
- Validation : test VM dédié, audit de release complet et scénario Playwright Chromium réel
  couvrant le drag, le mode compact, la cover redimensionnée, Next, la navigation SPA et la
  fermeture/restauration.
- Identifiants : `audiofix368-20260722`, `infra-shell-20260722-audio368`, CSS
  `audiofix368-20260722`.

## 2026-07-22 — audiofix367 poudre pilotée par les bandes FFT

- Le champ desktop passe de 560 à 10 000 particules déterministes organisées en paires
  miroir. Chaque point conserve sa fréquence horizontale et sa distance normalisée à l’axe ;
  sa coordonnée verticale est recalculée à chaque frame depuis la même enveloppe FFT locale
  40 Hz–16 kHz que le contour blanc.
- La pulsation géométrique globale de la poudre est supprimée : une bande calme rabat ses
  points vers la ligne centrale fixe, tandis qu’une bande active les éloigne. L’énergie RMS
  ne module plus que légèrement leur luminosité.
- Le rendu utilise un `ImageData` physique réutilisé puis une seule composition Canvas. Il
  conserve 30 i/s, le DPR plafonné à 1,5, le masque du spectre, `prefers-reduced-motion` et le
  graphe Web Audio singleton sans créer 10 000 appels `fillRect` par frame.
- Le test simule un signal grave plus énergique et vérifie une dispersion plus grande à
  gauche, une surface réutilisée, 10 000 particules déclarées et la télémétrie compacte
  existante. Mobile/PWA, CSS, navigation, prefetch et lecture audio restent inchangés.
- Identifiants : `audiofix367-20260722`, `infra-shell-20260722-audio367`. CSS conservé sans
  modification sous `audiofix366-20260722`.

## 2026-07-22 — audiofix366 pulsation poudrée desktop

- Le canvas desktop contient désormais un champ déterministe de 560 micro-particules, soit le
  double des 280 prévues lors de la maquette. Le champ est créé une seule fois par visualiseur :
  aucune particule et aucun objet aléatoire ne sont recréés à chaque frame.
- Les positions horizontales restent strictement fixes. La hauteur locale vient directement
  du spectre logarithmique existant ; le masque Canvas empêche toute poudre de dépasser les
  contours supérieur et inférieur.
- La majorité des particules est blanche, 6 % utilisent le rouge INFRA `#e52c31`. RMS et
  variations de graves modulent uniquement dispersion et opacité, avec une attaque de 28 ms
  et une retombée de 220 ms.
- Le rendu conserve le canvas unique, la limite de 30 i/s, le DPR plafonné à 1,5 et tous les
  arrêts existants. Aucun second graphe audio, DOM, WebGL, CSS, mobile/PWA, prefetch ou Media
  Session n’est ajouté.
- Identifiants : `audiofix366-20260722`, `infra-shell-20260722-audio366`.

## 2026-07-20 — audiofix365 amplitude miroir compacte

- La demi-amplitude desktop passe de 35 % à 25 % de la hauteur du canvas : environ 50 px par
  côté et 100 px crête-à-crête dans un canvas de 200 px.
- Axe central, spectre logarithmique et activation à froid restent inchangés. Identifiants :
  `audiofix365-20260720`, `infra-shell-20260720-audio365`.

## 2026-07-20 — audiofix364 amplitude miroir équilibrée

- Après validation visuelle de l’axe central fixe, la demi-amplitude desktop passe de 46 % à
  35 % de la hauteur du canvas : environ 70 px par côté et 140 px crête-à-crête dans le canvas
  observé de 200 px.
- Le spectre logarithmique, l’activation à froid, le mobile/PWA et le graphe audio restent
  inchangés. Identifiants : `audiofix364-20260720`, `infra-shell-20260720-audio364`.

## 2026-07-20 — audiofix363 axe fixe et spectre miroir desktop

- La télémétrie `audiofix362` confirme le rendu normal (`42/48` frames non nulles,
  amplitude maximale `76 px`, canvas `687×200` visible), mais isole aussi le défaut à froid :
  l’analyseur était `ready` avec une activation réussie alors que l’ouverture restait à zéro,
  le canvas à opacité zéro et aucune frame n’était dessinée.
- `openNowPlayingOverlay()` synchronise désormais le transport juste après avoir publié
  `nowPlayingOpen`. Le premier clic conserve donc son activation Web Audio et rend le canvas
  sans attendre un événement audio ou UI ultérieur.
- La base mobile du spectre à 82 % de la hauteur est remplacée sur desktop par un axe central
  fixe. Le même spectre logarithmique 40 Hz–16 kHz est dessiné en miroir au-dessus et
  au-dessous ; l’axe ne varie jamais avec le signal.
- Chaque demi-amplitude peut exploiter 46 % de la hauteur, soit environ 92 px par côté dans le
  canvas observé de 200 px et près de 184 px crête-à-crête. FFT, lissage, cadence 30 i/s,
  sortie audio, mobile/PWA, prefetch, Media Session et géométrie restent inchangés.
- Identifiants atomiques : `audiofix363-20260720`, `infra-shell-20260720-audio363`.

## 2026-07-20 — audiofix362 spectre fréquentiel desktop

- La télémétrie `audiofix361` confirmait un analyseur actif sans erreur sur 1 051 frames
  non nulles, mais une amplitude maximale de seulement 23 px dans un canvas haut de 200 px.
  Le défaut était donc le mapping visuel, pas le graphe Web Audio ni la source audio.
- Les trois sinusoïdes procédurales ne représentent plus les moyennes
  graves/médiums/aigus. Le canvas dessine désormais les bins FFT réels de gauche à droite sur
  une échelle logarithmique de 40 Hz à 16 kHz.
- La FFT passe de 512 à 2 048 points. Une enveloppe par point applique une attaque de 35 ms et
  une retombée de 180 ms ; la hauteur utile peut atteindre environ 65 à 82 px selon le canvas.
  Une ligne blanche lissée, un remplissage discret et une trace rouge instantanée utilisent
  tous exactement le même axe fréquentiel.
- Le rendu reste limité à 30 i/s et au fullscreen desktop. Le graphe audio singleton, la
  sortie audible directe, la télémétrie compacte, le mobile/PWA, le prefetch, Media Session et
  toute la géométrie restent inchangés.
- Identifiants atomiques : `audiofix362-20260720`, `infra-shell-20260720-audio362`.

## 2026-07-19 — audiofix361 télémétrie diagnostic visualiseur desktop

- Le test utilisateur `audiofix360` ne montre aucune différence visible, mais la télémétrie
  précédente ne mesurait que la géométrie fullscreen. Elle ne permettait pas de distinguer un
  ancien build en cache, une activation Web Audio absente, un contexte suspendu, un analyseur
  silencieux ou une modulation simplement trop faible.
- `audio-visualizer.js` agrège désormais localement les ouvertures, activations, erreurs,
  frames dessinées, frames nulles/non nulles, progression audio, RMS, bandes fréquentielles,
  plage d’énergie, amplitude calculée et visibilité réelle du canvas.
- Une mesure est consolidée après l’activation, une seule fois après 1,6 seconde d’ouverture,
  puis à la fermeture ou au passage caché. Aucun échantillon PCM, aucune URL et aucune donnée
  par frame ne sortent du navigateur.
- `audio-telemetry.js` remplace toujours le même événement `visualizer_health` et reporte les
  maxima cumulés dans `session_summary`. Il ne consomme donc qu’un slot sur les 48 événements
  et reste envoyé dans l’unique lot `hidden/pagehide` existant, sans requête Worker
  supplémentaire.
- Le Worker Cloudflare applique la même allowlist numérique et le rapport privé expose
  directement build, résultat d’activation, état du contexte, signal, progression et canvas.
  Version déployée : `699a19e5-a606-4068-ac16-f5e03bb6c5d7`, source privée SHA-256
  `da9fe2a90927f42569554a99d6ee5034b5c301d84a277a15f509947e08603b47`.
- Le rendu, les sensibilités Web Audio, le CSS, le mobile/PWA, le prefetch, Media Session et
  la géométrie sont inchangés : cette release mesure avant toute nouvelle correction visuelle.
- Identifiants atomiques : `audiofix361-20260719`, `infra-shell-20260719-audio361` et CSS
  `audiofix361-20260719`.

## 2026-07-19 — audiofix360 analyse audio live fullscreen desktop

- L’enveloppe pré-calculée suivait la position de lecture, pas le signal réellement entendu :
  elle ne pouvait donc pas réagir de façon fiable aux impacts, au niveau instantané ou aux
  différentes bandes de fréquences.
- Le clic utilisateur qui ouvre le fullscreen desktop active désormais un unique `AudioContext`
  et un unique `MediaElementAudioSourceNode` pour l’élément `<audio>` global. La sortie audible
  reste branchée directement vers `context.destination`; un `AnalyserNode` séparé lit le signal
  sur une branche sans créer une seconde route audio.
- L’analyse à 30 i/s combine RMS et bandes graves, médiums et aigus avec une FFT de 512 points.
  L’attaque de 45 ms, la retombée de 260 ms et l’impulsion transitoire de 200 ms pilotent les
  trois lignes tout en conservant leur opacité discrète.
- Le contexte n’est jamais fermé lorsque le fullscreen se ferme : seul le
  `requestAnimationFrame` visuel est arrêté, afin de ne jamais couper un élément média déjà
  routé. Une seconde ouverture réutilise exactement le même graphe.
- Le garde CORS exige `crossOrigin="anonymous"` avant le branchement. La source R2 courante a
  été vérifiée avec une réponse Range `206`, `Access-Control-Allow-Origin:
  https://infra-180.github.io` et `Vary: Origin`, conformément au contrat Web Audio.
- `data/audio-visuals.json` et ses 283 enveloppes sont supprimés : aucun téléchargement de
  données visuelles ni lecture des masters locaux n’est désormais nécessaire.
- L’activation et le canvas restent strictement limités aux écrans d’au moins 981 px.
  Mobile/PWA, géométrie, CSS, lecture, prefetch, Range, Service Worker fonctionnel et Media
  Session ne changent pas.
- Références : MDN *Visualizations with Web Audio API*, MDN
  `createMediaElementSource()` et W3C Web Audio § CORS.
- Identifiants atomiques : `audiofix360-20260719`, `infra-shell-20260719-audio360` et CSS
  `audiofix360-20260719`.

## 2026-07-19 — audiofix359 visualisation desktop rythmique

- Le retour `trop réactif` avait été interprété à l’envers dans `audiofix358` : la demande était
  une animation plus corrélée au rythme. Le lissage lent de 2,8 secondes est supprimé.
- Les 283 enveloppes sont régénérées en 1024 points au lieu de 256, soit environ quatre fois plus
  de précision temporelle pour suivre les impacts sans analyser ni rerouter l’audio live.
- Un suiveur d’enveloppe applique une attaque de 55 ms et une retombée de 380 ms. Les montées
  rapides créent une impulsion courte de 180 ms qui module l’amplitude et légèrement la vitesse
  des lignes ; la fenêtre visuelle autour du temps courant est resserrée.
- Le fichier chargé à la demande pèse environ 388 Kio et reste limité au fullscreen desktop.
  PWA mobile, géométrie, lecture, R2, Range, prefetch et Media Session restent inchangés.
- Identifiants atomiques : `audiofix359-20260719`, `infra-shell-20260719-audio359` et CSS
  `audiofix359-20260719`.

## 2026-07-19 — audiofix358 visualisation desktop plus ambiante

- Le retour utilisateur sur `audiofix357` confirme le fonctionnement du visualiseur mais une
  réaction musicale trop présente. L’énergie instantanée passe désormais par un lissage
  exponentiel de 2,8 secondes.
- La vitesse des trois lignes est divisée par environ quatre, leur amplitude maximale est
  réduite de plus de moitié et les détails rapides sont atténués. Une fenêtre d’enveloppe plus
  large évite les changements de forme brusques.
- Placement, opacité permanente des métadonnées, données des 283 pistes, audio, PWA mobile,
  prefetch, Service Worker fonctionnel et Media Session restent inchangés.
- Identifiants atomiques : `audiofix358-20260719`, `infra-shell-20260719-audio358` et CSS
  `audiofix358-20260719`.

## 2026-07-19 — audiofix357 visualisation musicale fullscreen desktop

- Gel préalable de la version testée `audiofix356` : commit `cc47cdebb86761751e86ec7311a3bef1328b518b`,
  tag annoté et publié `backup-audiofix356-20260719`, bundle complet vérifié
  `SITE_backup/SITE_history_cc47cde_audiofix356_2026-07-19.bundle` (SHA-256
  `c3838eb22b46c5a552f78b997fece0563a2451432532d74dafdaa8eb60c68e91`).
- Les 283 masters Music ont été lus sans écriture afin de produire une enveloppe compacte de
  256 octets par piste. `public/data/audio-visuals.json` pèse environ 105 Kio, ne contient aucun
  chemin local et n’est chargé qu’à l’ouverture du fullscreen desktop.
- `audio-visualizer.js` dessine trois lignes fluides et discrètes, dont l’amplitude suit
  l’enveloppe autour du temps courant. Le rendu est plafonné à 30 i/s et à un ratio de pixels de
  1,5 ; il s’arrête immédiatement en pause, à la fermeture, en fin de piste ou lorsque l’onglet
  est caché. Un changement de piste remplace atomiquement l’enveloppe.
- `prefers-reduced-motion` conserve un dessin statique. Aucun `AudioContext`,
  `MediaElementAudioSourceNode` ou analyseur live n’est créé : l’élément audio global, CORS,
  R2, les requêtes Range, le prefetch et Media Session restent inchangés.
- Le canvas et son placement n’existent visuellement qu’à partir de 981 px. La géométrie mobile,
  les safe areas et le fullscreen iPhone ne changent pas.
- Identifiants atomiques : `audiofix357-20260719`, `infra-shell-20260719-audio357` et CSS
  `audiofix357-20260719`.

## 2026-07-19 — audiofix356 métadonnées fullscreen desktop toujours visibles

- Le comportement desktop historique qui ajoutait `is-meta-idle` après 2,4 secondes de lecture
  sans mouvement est supprimé intégralement : timer, écouteurs d’activité, classe runtime et
  branches de synchronisation.
- Les règles CSS qui abaissaient à `0.35` l’opacité du titre, de l’album et de `À suivre`, ainsi
  que les transitions et `will-change` devenus inutiles, sont supprimées. Ces informations
  restent désormais dans leur état normal, avec ou sans mouvement de souris.
- Changement limité au fullscreen desktop. Aucune position, dimension, animation musicale,
  géométrie mobile/PWA, safe area, lecture audio, Media Session, prefetch ou Service Worker
  fonctionnel n’est modifié.
- Identifiants atomiques : `audiofix356-20260719`, `infra-shell-20260719-audio356` et CSS
  `audiofix356-20260719`.

## 2026-07-19 — audiofix355 retour à la géométrie fullscreen stable

- Le test utilisateur `audiofix354` sur l’iPhone 13 mini confirme que la compensation était bien
  active : overlay de `-50` à `762`, bas à zéro et build correct. L’absence totale de changement
  visuel démontre que le compositeur iOS 26.5 découpe la zone située derrière sa status bar avant
  le rendu de la PWA.
- La classe runtime, la variable CSS et le padding compensatoire expérimentaux sont supprimés.
  `styles.css` retrouve exactement le SHA-256 de la géométrie stable `audiofix353` :
  `b631067f1447cadbf6260a619a203aab312306635a3bbb2e811dad00d0f5d55e`.
- La sonde `fullscreen_viewport` reste active pour observer les futures corrections d’iOS sans
  modifier le layout. La croix QR rouge pure et tout le reste de `audiofix353` sont conservés.
  Le filtre Cloudflare nettoyé est déployé sous la version
  `8140f0e9-6e67-4140-be13-91fcdb08fdd6`.
- Aucun `100lvh`, aucune hauteur ou ancrage inférieur supplémentaire, aucun remplissage sous la
  Home Indicator. Le défaut visuel du 13 mini reste classé comme bug iOS/WebKit non corrigeable
  de façon fiable côté CSS.
- Identifiants atomiques : `audiofix355-20260719`, `infra-shell-20260719-audio355` et CSS
  `audiofix355-20260719`.

## 2026-07-19 — audiofix354 compensation fullscreen iOS 26 mesurée

- Deux sondes `audiofix353` isolent la divergence WebKit :
  - iPhone `390 × 844` : viewport `844`, safe area haute `47`, `100vh = 100dvh`,
    aucun écart d’overlay ;
  - iPhone 13 mini `375 × 812` : viewport visible `762`, safe area haute incorrectement
    égale à `0`, `100vh = 812`, `100dvh = 762` et débordement inférieur de `50 px`.
- Le correctif ne cible aucun modèle en dur. À chaque ouverture fullscreen, il s’active uniquement
  en iOS standalone, portrait, lorsque la safe area haute vaut zéro et que
  `screen.height - visualViewport.height` se situe entre 20 et 80 px.
- Dans ce seul cas, la valeur mesurée devient `--ios-standalone-viewport-gap` : l’overlay remonte
  de cet écart, sa hauteur physique rejoint exactement le bas visible, et le même écart est ajouté
  au padding supérieur du panel afin que les contrôles restent à leur position précédente.
  Le fond couvre ainsi la status bar sans déplacer le bas ni ajouter de remplissage sous la Home
  Indicator.
- La sonde différée indique désormais si la compensation a été appliquée et sa valeur. Elle reste
  limitée à un événement par lancement et utilise le lot de session existant. Le filtre Cloudflare
  compatible est déployé sous la version `20d0fb5b-f216-45c1-9455-07c405e3c791`.
- Aucun `100lvh` n’est introduit. Le lecteur, la navigation, les covers, le prefetch v9,
  Media Session et l’iPhone dont la safe area est correcte restent inchangés.
- Identifiants atomiques : `audiofix354-20260719`, `infra-shell-20260719-audio354` et CSS
  `audiofix354-20260719`. La validation visuelle finale reste celle de l’utilisateur sur iPhone.

## 2026-07-18 — audiofix353 sonde fullscreen iOS et croix QR pure

- La fermeture de la modale QR reste à gauche avec une cible tactile invisible de `44 × 44 px`,
  mais son état tactile/focus n’affiche plus de cercle : seule la croix rouge INFRA reste visible.
  Le bouton de copie à droite et son retour `Lien copié` sont inchangés.
- Le premier passage en lecteur fullscreen de chaque lancement iOS ajoute un unique événement
  `fullscreen_viewport` au journal de session existant. Il mesure `screen`, `innerHeight`,
  `visualViewport`, `100vh`, `100dvh`, les quatre safe areas et les rectangles overlay/panel.
- Cette sonde est bornée à une mesure par lancement, ne crée aucun heartbeat, aucune requête
  Worker supplémentaire et part dans le même résumé différé que la télémétrie audio. Le rapport
  privé expose directement les écarts haut/bas pour comparer deux modèles d’iPhone. Le filtre
  Cloudflare compatible a été déployé sous la version
  `543f0baa-5ebf-48dc-a1b2-c462adad2ab8`.
- Aucun correctif géométrique spéculatif n’est appliqué avant les mesures du second appareil :
  viewport, safe areas, hauteur, ancrage inférieur, fullscreen, lecteur, prefetch et Media Session
  restent inchangés.
- Références : [Apple — transformer un site en app web](https://support.apple.com/fr-fr/guide/iphone/iphea86e5236/ios),
  [WebKit — `viewport-fit=cover`](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
  et [WebKit 301994 — régression fullscreen iOS 26](https://bugs.webkit.org/show_bug.cgi?id=301994).
- Identifiants atomiques : `audiofix353-20260718`, `infra-shell-20260718-audio353` et CSS
  `audiofix353-20260718`. La validation visuelle finale reste celle de l’utilisateur sur iPhone.

## 2026-07-18 — audiofix352 modale QR alignée sur le logo INFRA

- Gel préalable : commit `12e2660`, conservé par le tag annoté
  `backup-audiofix351-20260718`.
- L’ancienne fiche QR avec titre, champ URL et bouton texte est remplacée par une modale
  visuelle unique : fermeture à gauche, copie par deux carrés à droite, QR noir arrondi sur
  disque rouge `#e52c31`, puis wordmark officiel du site.
- La copie reste déclenchée directement par le clic utilisateur. Elle utilise l’Async
  Clipboard API en contexte HTTPS puis le fallback de sélection Safari existant. Le bouton
  ne change plus de taille : un toast `aria-live` affiche `Lien copié` ou l’échec pendant
  1,6 seconde, puis disparaît.
- Le QR utilise une correction d’erreur `H` et une zone calme de quatre modules. La fermeture
  par croix, fond, `Escape`, la restauration du focus et la persistance SPA sont conservées.
- Référence WebKit :
  [Async Clipboard API](https://webkit.org/blog/10855/async-clipboard-api/), qui exige que
  `writeText` reste dans le geste utilisateur et dans un contexte sécurisé.
- Identifiants : `audiofix352-20260718`, `infra-shell-20260718-audio352` et CSS
  `audiofix352-20260718`. Le lecteur, le prefetch v9, Media Session, le fullscreen, les
  covers et toute la géométrie PWA restent inchangés.

## 2026-07-18 — audiofix351 handoff peint WebKit et export télémétrique récent

- Gel préalable : commit `ed7b45b`, conservé par le tag annoté
  `backup-audiofix350-20260718`.
- Quatre sessions PWA `audiofix350` ont confirmé que le stockage persistant, le contrôle du
  Service Worker et les caches étaient sains : 44 hits HTML, aucun miss, 32 covers et six
  segments audio présents. Le clignotement résiduel était donc un problème de paint/composition,
  pas un rechargement réseau.
- Le correctif suit les causes documentées par WebKit : la mutation DOM et `scrollTo()` sont
  séparés par une frame, la cover hero est décodée en `sync`, et le handoff natif
  `document.startViewTransition()` est utilisé uniquement quand Safari le fournit. Aucun clone,
  canvas, snapshot visuel ou délai arbitraire n’est réintroduit ; les covers de la grille
  Accueil restent asynchrones et paresseuses.
- Le retour Accueil diffère son travail non visuel après les deux premières frames. La
  télémétrie compacte mesure désormais séparément la première et la deuxième frame dans le
  même lot de session, sans nouvel envoi ni nouvelle clé KV.
- L’export privé du Worker parcourt toutes les pages de clés avant de retenir les sessions les
  plus récentes. Cette correction concerne uniquement les lectures manuelles `/status` et
  `/export` ; elle n’augmente pas la télémétrie produite par la PWA. Worker déployé :
  `44b223c8-8e50-432e-9676-627b511b9e35`.
- Références : [WebKit Safari 27 — flash de calques lors d’un scroll synchrone avec mutation
  DOM](https://webkit.org/blog/17967/news-from-wwdc26-webkit-in-safari-27-beta/),
  [WebKit Safari 17.5 — décodage d’image et premier paint](https://webkit.org/blog/15383/webkit-features-in-safari-17-5/)
  et [MDN `HTMLImageElement.decode()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode).
- Identifiants atomiques : `audiofix351-20260718` et
  `infra-shell-20260718-audio351`. Le cache audio v9, le prefetch, la lecture, Media Session,
  le fullscreen et le CSS `audiofix347-20260717` restent inchangés ; le CSS conserve le SHA-256
  `8d72c713e4176f91ee508327cad73a64e79ee7dd6e0129f94d2a6026d949f3ad`.
  Les tests restent code-only et la validation UX finale appartient à l’utilisateur sur iPhone.

## 2026-07-18 — audiofix350 navigation PWA atomique et cache local observable

- Gel préalable : commit `9a2696f`, conservé par le tag annoté
  `backup-audiofix349-20260718`.
- Les transitions SPA n’utilisent plus de clone, canvas, snapshot de l’accueil ni maintien
  graphique de 320 ms. La destination complète est insérée avant le retrait de l’ancienne
  route, dans la même tâche de rendu ; le retour Accueil réutilise directement son DOM.
- La cover canonique de destination est verrouillée une seule fois et son élément réel est
  décodé au maximum une fois. L’accueil réconcilie les cartes existantes sans vider la grille.
  Sur PWA, la mémoire de covers est bornée à quatre entrées et la préparation à deux images
  avec une seule tâche simultanée afin de ne pas concurrencer l’audio.
- La première interaction PWA demande une fois le stockage persistant. Un inventaire borné
  de Cache Storage, les hits/miss HTML et covers, ainsi que l’état de la cover au premier
  paint enrichissent le `session_summary` existant. Aucun heartbeat, nouvel appel Worker,
  nouvelle clé KV ou lecture de corps mis en cache n’est ajouté.
- Identifiants atomiques : `audiofix350-20260718` et
  `infra-shell-20260718-audio350`. Le cache audio v9, le prefetch, la lecture, Media Session,
  le fullscreen et le CSS `audiofix347-20260717` restent inchangés ; le fichier CSS conserve
  le SHA-256 `8d72c713e4176f91ee508327cad73a64e79ee7dd6e0129f94d2a6026d949f3ad`.
  Les tests sont code-only et la validation UX finale reste celle de l’utilisateur sur iPhone.

## 2026-07-18 — audiofix349 commandes Favoris simplifiées

- L’en-tête de la page Favoris affiche uniquement `Favoris`. Le compteur et la durée totale
  sont retirés de cette ligne afin d’éviter une information peu utile et un encombrement sur
  iPhone.
- Le bouton texte `Sélectionner` réutilise maintenant l’icône ronde des pages album. En mode
  sélection, les cercles par piste sont conservés, la sortie utilise le `×` existant et le
  retrait utilise une poubelle désactivée tant qu’aucun titre n’est choisi.
- Les libellés accessibles annoncent l’action et le nombre de titres concernés. Le retrait,
  la persistance des favoris, la lecture, le mini-player et l’ordre manuel restent inchangés.
- Un test code-only dédié protège l’en-tête, l’ordre des actions, les icônes, l’état désactivé
  et les sélecteurs circulaires.
- Identifiants atomiques : `audiofix349-20260718` et
  `infra-shell-20260718-audio349`. Le CSS reste byte-identique sur
  `audiofix347-20260717` ; aucune géométrie PWA n’est modifiée.

## 2026-07-18 — nettoyage conservateur du runtime et des assets

- Le staging privé Music/R2 est ramené d’environ 15,6 Go à son seul état actif : 2 581
  générations non référencées sont supprimées après arrêt du LaunchAgent, inventaire,
  sauvegarde des catalogues, SQLite, manifests et logs, puis vérification des hashes.
- La sauvegarde ciblée est conservée sous
  `/Users/infra/CODEX_APP/SITE_INFRA./BACKUPS/audio-r2-sync-retention-20260718/`.
  L’ancienne copie complète de 10 Go `BACKUPS/SITE_2026-07/`, redondante avec son bundle Git
  vérifié et les sauvegardes plus récentes, est retirée. Les bundles Git, freezes et
  sauvegardes de régression restent intacts.
- Le périmètre public conserve exactement 31 covers WebP 1200 canoniques et les quatre
  originaux de `assets/music/sources/`. Les 69 variantes WebP 480/900, 37 anciens JPG/PNG
  et 20 variantes d’icônes/branding sans aucune référence sont supprimés.
- `tools/release-audit.js` compare désormais l’inventaire physique des covers au catalogue :
  toute cover supplémentaire, manquante ou non canonique bloque la publication.
- Aucun fichier du lecteur, du prefetch, du Service Worker, du CSS ou de la géométrie PWA
  n’est modifié. La baseline reste `audiofix348-20260717`.

## 2026-07-18 — consolidation maintenance et audit de release

- La baseline publique reste strictement `audiofix348-20260717` / `infra-shell-20260717-audio348` ; aucun fichier runtime, CSS, audio, prefetch, navigation, Media Session ou Service Worker n’est modifié.
- `README.md`, `DOCS/CURRENT_ARCHITECTURE.md`, `DOCS/MAINTENANCE_PLAN.md` et `DOCS/RAPPORT.md` fournissent une référence courte, actuelle et distincte de l’historique détaillé.
- `node tools/release-audit.js` devient la commande code-only unique : versions, syntaxe publique, catalogue 31/283, 31 covers 1200 uniques, absence de références runtime 480/900, neuf suites de régression, frontière publique et `git diff --check`.
- Le workflow GitHub Pages exécute désormais cet audit complet avant de publier `public/`.
- Les futurs nettoyages du staging Music/R2 et des pochettes historiques restent explicitement séparés : aucune suppression n’est effectuée par ce lot.

## 2026-07-17 — audiofix348 cover canonique ADC13

- La nouvelle source utilisateur `/Users/infra/Desktop/ADC13.jpg` est copiée sans modification sous `assets/music/sources/adc-13-original-6e983f31.jpg` (SHA-256 `6e983f31720bf24ae6888b3db37fea04804a02d50ba5077c239f43952432726a`). Elle est carrée, sRGB et mesure 2442 × 2442 px.
- ADC13 utilise désormais la ressource canonique versionnée `assets/music/responsive/adc-13-6e983f31-cover-1200.webp` sur l’accueil, la page album, les catalogues, le fullscreen et Media Session. Les anciennes références ADC13 issues d’un catalogue live ou d’une session PWA en cache sont réécrites vers cette URL afin de ne jamais réafficher l’ancienne pochette.
- L’override est enregistré dans le synchroniseur Music/R2 afin qu’une future génération ne restaure pas la pochette embarquée précédente. La bibliothèque Music reste strictement en lecture seule.
- Le moteur audio, le prefetch v9, R2, les Range, Media Session, le mini-player et toute la géométrie CSS restent fonctionnellement inchangés. `styles.css?v=audiofix347-20260717` reste byte-identique.
- Identifiants atomiques : `audiofix348-20260717` et `infra-shell-20260717-audio348`. La validation visuelle PWA finale reste effectuée par l’utilisateur sur iPhone.

## 2026-07-17 — audiofix347 préfixe Radio cohérent depuis cache v9

- Gel préalable : commit `c8628a441c512c0c3a24edbcf958077b3e9ed479`, tag annoté `backup-audiofix346-20260717` et bundle complet vérifié `SITE_backup/SITE_history_c8628a4_audiofix346_2026-07-17.bundle` (SHA-256 `b260b5e490d69a2430c970490182981991f4cd296671df0a379be9c51ad86a35`).
- Les deux dernières sessions audiofix346 confirment le diagnostic : premiers morceaux servis par le cache en 87 et 95 ms, mais pistes Suivant marquées `prepared=false`/`served_from_prefetch=false`. Chaque session avait lancé un prefetch sans en terminer un avant le tap ; aucun `prefetch_error` n’était présent.
- Le cache froid inspecte maintenant uniquement les six clés v9 réellement stockées, valide leurs métadonnées sans lire les corps et matérialise toutes les pistes valides en un préfixe Radio continu, aléatoire et sans doublon. Le premier Play et les Suivants immédiats partagent ainsi le même groupe préparé au lieu de ne réutiliser qu’une piste isolée.
- Cette restauration reste sans téléchargement audio avant Play. Une fois le préfixe consommé, le scheduler existant reprend la même fenêtre N+1…N+5, les segments 2 MiB, les deux lanes et le cycle roulant. La réhydratation existante rend le nombre de pistes reprises visible dans `prefetch_cache_ready_count`.
- Le catalogue 283 pistes, les 31 covers canoniques, la reprise des covers, les corrections 404 et l’installation robuste du Worker d’audiofix346 sont conservés. Aucun CSS, viewport, fullscreen, mini-player, safe area ou ancrage n’est modifié.
- Identifiants atomiques : `audiofix347-20260717` et `infra-shell-20260717-audio347`. Validation UX finale réservée à l’utilisateur sur l’iPhone.

## 2026-07-17 — audiofix346 catalogue de secours et reprise PWA

- Gel préalable : commit `c7d52ce95f607b85de82e39f133269862d684b48`, tag annoté `backup-audiofix345-20260717` et bundle complet vérifié `SITE_backup/SITE_history_c7d52ce_audiofix345_2026-07-17.bundle` (SHA-256 `cae2bd5f5e318b0a0a7d058caeb7a8248e589ecd731e90c371a70828289c6a07`).
- Le fallback Git rejoint le catalogue R2 actif de 283 pistes : ajout de `MAGGIORE`, `CDM` et `H2o`, et remplacement de l’ancien master `MARSELHA`. Les 31 pages album, durées et clés de cache utilisent `audiofix346-20260717`.
- Le premier Radio réutilise maintenant n’importe quel segment v9 valide encore présent dans le catalogue global, même s’il n’appartenait pas au premier lot aléatoire de 24 pistes. La recherche consulte d’abord les six clés réellement stockées, conserve l’ordre demandé et ne déclenche aucun accès réseau.
- L’installation du Worker garde le cœur, les 31 documents album et les données comme ressources obligatoires, mais traite admin, QR et Sphragis avec `Promise.allSettled`. Leur indisponibilité ne peut plus invalider tout le shell. Un échec transitoire de préparation d’une cover redevient tentable au tap suivant.
- Les deux 404 de police venaient d’URLs relatives à `assets/css/`; elles pointent désormais vers `../fonts/`. La référence à la source map QR absente est supprimée. Aucun média, aucune source iTunes et aucune géométrie n’est déplacé ou supprimé.
- Identifiants atomiques : `audiofix346-20260717` et `infra-shell-20260717-audio346`. La seule modification CSS est la correction d’URL de police (SHA-256 `8d72c713e4176f91ee508327cad73a64e79ee7dd6e0129f94d2a6026d949f3ad`) : viewport, fullscreen, mini-player, safe areas et ancrage inférieur restent inchangés. Validation UX finale réservée à l’utilisateur sur l’iPhone.

## 2026-07-17 — audiofix345 mini-player au bord de la safe area

- Sauvegarde préalable : commit `f6075aa`, tag annoté `backup-audiofix344-20260717` et bundle vérifié `SITE_backup/SITE_history_f6075aa_audiofix344_2026-07-17.bundle`.
- Le mini-player de navigation mobile descend de 16 px : son ancrage passe de `calc(16px + env(safe-area-inset-bottom))` à `env(safe-area-inset-bottom)`. Son bord inférieur reste donc exactement au-dessus de la zone Home Indicator.
- Hauteur, largeur, padding, boutons tactiles, espace de contenu mesuré par `--mobile-player-space`, fullscreen, viewport, status bar et autres safe areas restent inchangés.
- Identifiants atomiques : `audiofix345-20260717` et `infra-shell-20260717-audio345`. Validation UX finale sur la PWA iPhone réservée à l’utilisateur.

## 2026-07-17 — synchronisation Music/R2 événementielle et idempotente

- La boucle `He 4.0026` venait de l’ordre `publication live → génération statique → snapshot SQLite` : la génération reconstruisait le plan contre le catalogue déjà publié, détectait la même URL versionnée et échouait avant le snapshot. Le watcher relançait alors indéfiniment MARSELHA, CDM et H2o.
- Le LaunchAgent a été arrêté avant correction. La release live valide `catalog-20260717T112959Z-30b7200f03` a ensuite été adoptée dans SQLite depuis son manifeste local, sans conversion ni upload supplémentaire ; `diff-db` revient à zéro.
- Le flux automatique ne modifie plus le site statique ni le build PWA : il convertit uniquement les masters changés, upload/contrôle R2, publie le catalogue dynamique utilisé par la PWA, puis snapshotte SQLite. La génération du fallback Git reste une opération manuelle explicite.
- Une reprise compare d’abord SQLite au catalogue live. Si une publication a réussi avant un arrêt ou un échec tardif, son manifeste est adopté et le fichier n’est pas renvoyé. En l’absence d’un manifeste local strictement concordant, le lot est bloqué plutôt que dupliqué.
- La surveillance reste fondée sur `fs.watch` récursif/FSEvents, avec debounce et contrôle de stabilité. Le scan de sécurité passe de 60 secondes à 6 heures ; un scan est conservé au lancement pour rattraper veille/redémarrage.
- Un échec dispose d’une seule reprise après 30 minutes, puis le lot identique est mis en quarantaine jusqu’à un nouveau changement source. Le LaunchAgent et ses enfants tournent avec `Nice=10`.
- `/Users/infra/Music/iTunes/Music/Infra_` est une source strictement en lecture seule. Les deux outils refusent de démarrer si le projet, le runtime, SQLite ou le staging sont configurés sous cette racine. La signature des métadonnées de ses 286 fichiers est restée identique avant/après l’intervention.
- Validation locale : syntaxe Node/plist, adoption H2o, SQLite 11 pistes pour `He 4.0026`, `diff-db` 286/283/3 avec tous les compteurs à zéro, garde de frontière source et redémarrage LaunchAgent sans nouvelle synchronisation.

## 2026-07-17 — audiofix344 iOS lock-screen timeline scrubbing

- The accepted `audiofix343` restored Previous/Next on the iOS lock screen and in Notification Center, but it also removed `seekto`; WebKit could still display position from `setPositionState()` while having no action handler capable of applying a direct timeline change.
- Standalone iOS now registers `seekto` through the existing bounded `applyMediaSessionSeek()` path while continuing to remove `seekbackward` and `seekforward` explicitly. Previous/Next remain registered after those actions and are still reasserted after every successful track start and before the hidden-state handoff.
- The intended iOS action contract is therefore `play`, `pause`, `seekto`, `previoustrack`, `nexttrack`, without ±10-second commands. Other browser behavior is unchanged.
- Atomic public identifiers are `audiofix344-20260717` and `infra-shell-20260717-audio344`. The stylesheet remains byte-identical (SHA-256 `54beb11ab3d8c755749cce3c9e2fd8ce4e0bd092b0a0af48168b1cff252bd688`); audio source selection, prefetch, Worker/R2, playback modes and visual geometry are unchanged. Final lock-screen timeline validation remains the user's installed-iPhone test.

## 2026-07-17 — audiofix343 iOS lock-screen track controls

- The regression was introduced in `audiofix335`: a successful source change stopped forcing the Media Session action binding. WebKit can rebuild its remote-command set when the active media source changes or when a standalone PWA moves to the lock screen, allowing the default ±10-second seek commands to replace the intended playlist controls.
- Standalone iOS now explicitly removes `seekto`, `seekbackward` and `seekforward` with null handlers before registering `previoustrack` and `nexttrack`. The same four-action contract (`play`, `pause`, `previoustrack`, `nexttrack`) is reasserted after every successful track start and immediately before a visibility-hidden handoff. Other browsers retain the existing seek controls.
- This single Media Session contract serves both the iOS lock screen and Notification Center. Playback source, Radio/Album/Shuffle navigation, Media Session metadata/artwork, position reporting, prefetch, Worker/R2 and audio recovery are unchanged.
- Atomic public identifiers are `audiofix343-20260717` and `infra-shell-20260717-audio343`. The stylesheet is byte-identical (SHA-256 `54beb11ab3d8c755749cce3c9e2fd8ce4e0bd092b0a0af48168b1cff252bd688`): no visual, viewport, fullscreen, safe-area, Home Indicator or mini-player geometry change. Validation is code-only; final lock-screen and Notification Center validation remains the user's installed-iPhone test.

## 2026-07-17 — audiofix342 WebKit history quota and single album artwork source

- Backup before change: `bfef82c41905b6769b390a8fbbb361e330853105` is preserved by the verified bundle `SITE_backup/SITE_history_bfef82c_audiofix341_2026-07-17.bundle` and the annotated tag `backup-audiofix341-20260717`.
- The final audiofix341 iPhone telemetry showed `ADC 13`, `ABRICOT` and `PECHES` already available from `client:client_memory` with `response_ms=0`, followed by no `spa_render_start`. The remaining synchronous boundary was the unguarded History API write. The Home scroll listener also called `replaceState()` at animation-frame rate, which can exhaust WebKit's documented History API frequency quota before a card near the bottom is tapped.
- Scroll history persistence is now a 240 ms trailing debounce with unchanged-position suppression. `pushState()` and `replaceState()` go through the non-throwing router writer; a refused write records a compact `history_write_*` navigation reason and falls back to the exact document instead of leaving the current page frozen. The click and popstate entry points also terminate unexpected Promise failures with a real document navigation.
- Album catalogue normalization now always exposes one canonical `*-cover-1200.webp` URL and strips legacy `srcset`/`sizes`, including stale `/catalog/latest` payloads such as ADC13's JPEG plus 480/900 candidates. Home rendering defensively applies responsive candidates only to app icons. The local private catalogue synchronizer also generates and publishes the 1200 WebP as the single album-page/Home source for future releases.
- The only CSS change is the mobile navigation mini-player bottom inset from `20px + env(safe-area-inset-bottom)` to `16px + env(safe-area-inset-bottom)`. Its height, horizontal inset, fullscreen overlay/panel, viewport, status-bar treatment, Home Indicator safe area and bottom anchoring model are unchanged. New stylesheet SHA-256: `54beb11ab3d8c755749cce3c9e2fd8ce4e0bd092b0a0af48168b1cff252bd688`.
- Atomic public identifiers are `audiofix342-20260717` and `infra-shell-20260717-audio342`. Validation is code-only: History quota failure, debounced scroll contract, cached-route fallback, 31 catalogue pages/covers, canonical artwork, runtime audio invariants and Service Worker segment/shell behavior. Final installed-iPhone UX validation remains the user's test.

## 2026-07-17 — audiofix341 deterministic local album documents

- Real `audiofix340` iPhone sessions separated the remaining album stalls from rendering: successful album opens completed in 48–67 ms, while `BALLADES`, `سَلام`, `TROU NOIR` and `SANGUIN` remained unfinished for 2.5–18.9 s. Every stalled record had `response_ms=0`, `render_ms=0` and `cover_wait_ms=0`; all 31 catalogue pages were present in the installed manifest and returned public HTTP 200. The wait was therefore before the HTML response, not in the cover, DOM swap, mini-player or album data.
- SPA intent and click now share one URL-keyed request. Resolution order is completed client memory, the exact versioned shell through window `CacheStorage`, then one 2.5-second network fallback. A stale completion is rejected before history or DOM mutation. The page cache holds 40 documents and cache-only idle warmup reads all 31 album pages (about 263 KiB raw HTML) from the installed shell without starting network traffic.
- Versioned album HTML is immutable for the lifetime of its Worker. A shell hit is now strictly cache-first and no longer starts background revalidation; a real cache miss is network-deduplicated inside the Worker. Pointer/touch intent no longer forces a refresh, and successful renders no longer schedule another HTML fetch. The current page and persistent mini-player remain visible until the existing atomic swap.
- Atomic public identifiers are `audiofix341-20260717` and `infra-shell-20260717-audio341`. Audio playback, R2/Range `206`, prefetch cache v9, canonical 1200 WebP covers and telemetry delivery limits are unchanged. `styles.css?v=audiofix332-20260716` remains byte-identical (SHA-256 `2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`): no design, viewport, fullscreen geometry, safe-area or bottom-anchor change. Validation is code-only; final installed-iPhone UX validation remains the user's test.

## 2026-07-17 — audiofix340 active Worker handoff and HTML telemetry

- Real `audiofix339` sessions confirmed that successful album transitions were consistently fast (39–78 ms), while unfinished taps remained open on `سَلام` (18.1 s and 31.4 s), `ÉTOILES` (16.6 s) and `RUE DE PARIS` (7.3 s) until the PWA was hidden. All reported zero cover wait and no image timeout, locating the delay before render in the HTML response path. The public 339 JavaScript did not identify the controlling Worker, so a 339 page could still be controlled by an older network-first Worker without the telemetry proving it.
- A waiting Service Worker may now receive `SKIP_WAITING` only when the current client has no playing/starting audio, no fullscreen transition and no SPA navigation in progress. Controller change keeps the existing deferred-idle reload guard, so an update cannot interrupt playback or an active route. The active Worker also answers a version probe; the client retains that version across subsequent navigation diagnostics.
- Every shell-first HTML response carries same-origin diagnostic headers for Worker version, cache hit/miss, strategy and response latency. The existing single compact `spa_navigation` record absorbs those values as `strategy`, `cache_hint` and `response_ms`; it does not add a periodic request or a second Cloudflare telemetry delivery. This distinguishes an old controller, a true cache miss and a slow network response in the user's next lifecycle batch.
- Atomic public identifiers are `audiofix340-20260717` and `infra-shell-20260717-audio340`. The 31-document shell, canonical 1200 WebP covers, audio cache v9 and N+1…N+5 scheduler are unchanged. `styles.css?v=audiofix332-20260716` remains byte-identical: no design, viewport, fullscreen geometry, safe-area or bottom-anchor change. Validation is code-only; final PWA UX validation remains the user's test.

## 2026-07-17 — audiofix339 deterministic album navigation

- Real `audiofix338` iPhone telemetry isolated the apparent album freeze from audio and cover delivery. A cold `سَلام` navigation remained open for 7540 ms and a cold `TROU NOIR` navigation for 3040 ms before the PWA was hidden, both with `cached=false`; the next cached `سَلام` opening completed in 59 ms. Live checks returned `200` for every album page and canonical cover and `206` for all 283 catalogue audio sources. The fault was therefore the document path: SPA `fetch()` requests have no `document` destination, reached the Service Worker's network-first HTML branch, and displayed a foreground cover clone while waiting.
- All 31 album documents are now installed in the versioned shell. Native document navigations and SPA HTML fetches share the same cache-first/background-revalidate policy, so a first album tap no longer depends on mobile network once the new Service Worker is installed. Audio, R2, Range `206`, cache v9 and the N+1…N+5 scheduler are unchanged.
- Album taps no longer create the foreground cover clone. The current page and persistent mini-player remain visible and interactive until the already-cached destination is ready for the atomic DOM swap; a stale transition visual is cleared defensively. Home-return restoration keeps its separately bounded snapshot behavior. Session sealing now records `hidden`/`pagehide` as the reason for an unfinished SPA transition instead of exporting an unexplained abort.
- Atomic public identifiers are `audiofix339-20260717` and `infra-shell-20260717-audio339` across all 35 player documents. `styles.css?v=audiofix332-20260716` remains byte-identical (SHA-256 `2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`): no cover styling, design, viewport, fullscreen geometry, safe-area or bottom-anchor change. Validation is code-only; final installed-iPhone/mobile-network UX validation remains the user's test.

## 2026-07-17 — audiofix338 canonical covers and bounded PWA recovery

- The validated `audiofix337` rolling audio window remains intact: cache v9, 2 MiB startup segments, N+1…N+5 order, two mobile lanes, Range `206`, current-track priority and selective cancellation are unchanged. The only playback recovery added is a source- and token-guarded retry for an immediate first `NotSupportedError`: the same source is reset once, readiness is bounded to 650 ms on iOS, and a second failure returns to the existing recovery path instead of looping.
- Every catalogue album now has exactly one public artwork variant: one 1200×1200 WebP encoded at quality 90. Home cards, album pages, mini-player, fullscreen, backdrop, favourites and Media Session resolve the same canonical URL; legacy `srcset`, `sizes` and 480/900 runtime selection are removed. Live catalogue records are normalized at ingestion so a remote release cannot reintroduce another cover size. Lazy decoding is preserved, PWA warmup is limited to four visible covers and yields immediately to audio or navigation. The isolated `infra-covers-v2` cache prevents old responsive variants from being reused.
- SPA album requests now carry a navigation token from tap to terminal result. A repeated tap on the same in-flight album is coalesced instead of aborting its own transition; stale completions cannot clear the active route; an eight-second document timeout falls back to native navigation. Compact session telemetry correlates by token and retains the terminal reason, decoded cover width and physical display width, while all local correlation maps remain bounded.
- A newly installed Service Worker no longer calls or receives `skipWaiting` during an active client session. It remains waiting until the existing PWA clients close, avoiding a controller swap during audio startup while retaining normal activation cleanup on the next launch.
- Atomic public identifiers are `audiofix338-20260717` and `infra-shell-20260717-audio338` across all 35 player documents. `styles.css?v=audiofix332-20260716` remains byte-identical (SHA-256 `2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`): no design, viewport, fullscreen geometry, safe-area, bottom anchor or `100lvh` change. Validation is code-only (JavaScript syntax, runtime modes, SPA/transport, cache v9, Range/Service Worker migration, telemetry privacy, catalogue startup, canonical cover inventory/dimensions and frozen CSS); final installed-iPhone/mobile-network UX validation remains the user's test.

## 2026-07-17 — audiofix337 PWA transition latency and navigation continuity

- The audiofix336 iPhone test confirmed a much smoother application but still showed roughly one to two seconds between tracks, occasional mini-player disappearance and route flashes. Historical Safari telemetry over 37 transitions separates the causes: the JavaScript tap-to-`audio.play()` hot path was already fast (23 ms median, 33 ms p95), while WebKit requested the uncached tail immediately after consuming the prepared prefix. Prepared transitions still reached `playing` in 956 ms median and 2400 ms p95, so the source-switch architecture remains unchanged.
- Startup segments move to the incompatible `infra-next-track-segments-v9` cache and increase from 1 MiB to 2 MiB. The authoritative N+1…N+5 order, two-lane concurrency, six-entry cap, eight-second current-buffer gate, four-second abort, current-media priority, selective cancellation and rolling N+6…N+10 cycle are unchanged. The Service Worker accepts only v9 metadata, removes v8 at activation, keeps the exact WebKit `bytes=0-1` probe path and returns bounded zero-copy `206` responses without downloading complete files.
- SPA navigation now finalizes an open/closing fullscreen synchronously before capturing the source route, strips runtime-only body/snapshot classes, preserves the single `#infraSpaPersist` transport/audio root and reconciles the mini-player before the first destination paint. Native same-document View Transitions are bypassed only in standalone iOS, where the persistent root already provides an atomic swap. Destination status/root colour is also synchronized in that prepaint turn, removing the two-frame opportunity to show the previous route background. No CSS, cover policy, layout or fullscreen geometry changed.
- Remote telemetry remains one lifecycle delivery per hidden/pagehide session, with the existing limits of 48 retained events, four sessions, 72 hours and 32 KiB. Verbose local playback/prefetch/SPA stages are correlated into one `track_transition` per request, one `spa_navigation` per route and transition-only `mini_player_visibility` events. Full source paths are used only for in-memory correlation (including same-basename tracks) and are never exported. A protected `session_summary` retains prepared/unprepared counts, served prefetch hits, audible latency, waits/stalls, navigation, mini-player disappearance, errors and dropped-event totals even when detail events reach the cap.
- The compatible Worker was deployed before the public client as version `0b9dc831-f28f-4975-ab39-9b2f74a82e87` (source SHA-256 `e6d0e6fde410f2cf6aae1dd99fe800af0451ac3732197c3f55b7460bfd4c7787`). Protected status returns 200, unauthenticated status 401 and the public catalogue 200 after deployment; old session-v2 records remain readable.
- Atomic public identifiers are `audiofix337-20260717` and `infra-shell-20260717-audio337` across all 35 player documents. `styles.css?v=audiofix332-20260716` remains byte-identical (SHA-256 `2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`): no viewport, height, bottom anchor, safe-area, Home Indicator fill or `100lvh` change. Validation is code-only (syntax, runtime modes/cycle, cache v9/Range/SW migration, SPA/transport, client/Worker telemetry, catalogue, hardening and public boundary); final installed-iPhone/mobile-network UX validation remains the user's test.

## 2026-07-16 — audiofix336 PWA audio consolidation

- `audiofix335` had deliberately stopped linear playback at an album boundary, contrary to the validated requirement. Linear Next/Previous now extends the existing queue to the adjacent album in the explicit catalogue chronology; the same materialized order feeds transport, fullscreen queue and prefetch. Continuity is bounded at the first/last album and never wraps, so the queue cannot grow by repeatedly appending the catalogue.
- Mode changes are now single-owner and source-preserving. Radio remains global. Pressing Shuffle while Radio is active leaves Radio and rebuilds only the current album without restarting the current source. Shuffle Next uses one materialized album plan; Previous/Next walk a real per-session Shuffle history. Fast repeated transport taps keep request-token guards, and an obsolete async Radio transition cannot overwrite a newer mode.
- Mobile prefetch inspects N+1 in CacheStorage first. On a miss, only N+1 may use the network; N+2…N+5 cache inspection continues in the background without duplicate downloads, and the two mobile lanes fill the tail only after N+1 is ready or has exhausted its retry budget. N+1 gets one bounded third attempt for transient failures after exponential backoff and the stable-buffer gate; a reordered plan preempts the weakest old lane so the new N+1 cannot be starved. A prepared transport change retains useful work; an unprepared change, `waiting`, `stalled`, seek or media error aborts every speculative lane so the real source owns the mobile connection. Cache inspection invalidates stale “ready” flags, only the current buffered range can open the safety gate, invalid responses cancel their unread body, and a caller timeout waits for the serialized CacheStorage mutation then inspects its result before any network retry. Cache v8, 1 MiB segments, six-entry cap, Range `206`, R2/CORS and Service Worker routing remain unchanged.
- Repeated work was removed from the hot path: unchanged Radio queues are no longer re-synced, identical playback queues no longer rewrite `sessionStorage`, mini-player listeners cannot be rebound after a fullscreen reconstruction, album row Play stays inside the user gesture, and retry no longer resets the source before `startTrack`. Full asset-path matching replaces the unsafe filename comparison (two different albums contain `04-favora.m4a`). AbortError retry, media error recovery and mid-track stall recovery are token/source guarded; failure counters clear only after `playing`, so a broken URL cannot loop forever.
- Covers are resolved once per album URL and shared between mini-player, fullscreen/backdrop and Media Session. The closed fullscreen queue no longer creates up to 48 cover images; it renders on demand with 480 px thumbnails. SPA album navigation waits only for the destination cover, never displays the previous album cover as a placeholder, and no longer waits for an unrelated eight-cover warmup. Background warmup is idle-only, aborts as soon as audio starts and cannot resume during internal recovery. Legacy same-origin `/assets/...` cover URLs are repaired to the GitHub Pages `/infra./assets/...` prefix before fetch. Media Session consumes one canonical 900 px artwork URL directly, without a second Image/canvas/blob pipeline.
- Telemetry is session-based and quota-bounded: 48 events, four pending sessions, 72-hour TTL and a 32 KiB envelope. There is no heartbeat, periodic/threshold/online flush or `beforeunload` send. Hidden/pagehide makes one deduplicated keepalive attempt; if a previous-session retry is already in flight, exactly one follow-up is coalesced for the newly closed session. A failed sealed session stays in IndexedDB and is retried once on a later launch. Worker session keys are deterministic for retry deduplication while legacy status/export records remain readable.
- The supplied HAR and source audit distinguish the public fallback (31 albums / 280 tracks) from the moving live catalogue (31 / 283). The live auto-sync currently republishes `MARSELHA`, `CDM` and `H2o` before failing immutability checks, so audiofix336 intentionally does not freeze those unstable URLs into Git. Generator repair and an atomic 283-track fallback sync remain a separate operation. The Antique Olive relative CSS 404 is also left separate because the fullscreen stylesheet is frozen.
- Atomic public identifiers are `audiofix336-20260716` and `infra-shell-20260716-audio336` across all 35 player documents. `styles.css?v=audiofix332-20260716` remains byte-identical: no viewport, height, bottom anchor, safe-area, Home Indicator fill or `100lvh` change. Validation is code-only (syntax, runtime mocks, modes/history, prefetch/cache/Range/SW, telemetry client/Worker, catalogue and public boundary); final installed-iPhone/mobile-network UX validation remains the user's test.

## 2026-07-16 — audiofix335 strict album context, immediate time and lifecycle telemetry

- The supplied iPhone HAR (805 requests) confirms that the Service Worker already handles the bounded startup cache correctly: 21 of 23 Safari full-range requests were clipped to the cached 1 MiB `206` segment. The two R2 full-body responses had no ready segment beforehand. No speculative Range-routing change is therefore warranted.
- Linear album playback now stops at the last track instead of extending into the next album. Any restored non-Radio queue, including historical `album`, `global` and `favorites` payloads, is re-scoped to the active album (current page first, catalogue album fallback) before it can navigate or prefetch. With Radio off, toggling Shuffle reconstructs the current album context first; Radio itself remains the global playlist. These mode changes preserve the current source and position.
- A source-metadata-pending state makes the mini-player and fullscreen show `0:00` and zero progress immediately on a source change, then releases actual duration/progress on `loadedmetadata` or `durationchange`. Media Session handler binding is no longer needlessly forced on each track, and asynchronous artwork commits are ignored if their track is no longer current.
- Page lifecycle telemetry now uses anonymous `fetch(..., { credentials: "omit", keepalive: true })`, retaining the IndexedDB batch on failure instead of using cross-origin `sendBeacon`. Normal high-volume prefetch trace events are no longer sent remotely; diagnostic errors, suspension and ready-window signals remain.
- SPA cover fallback URLs in inline `onerror` handlers are rebased with the swapped document, fixing the real `/assets/music/v-23pi56-cover.jpg` root-path 404 without changing visual CSS.
- Release identifiers prepared across all 35 player documents are `audiofix335-20260716` and `infra-shell-20260716-audio335`. The frozen `styles.css` asset remains byte-identical (`2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`): no viewport, fullscreen geometry, safe area, bottom anchor or `100lvh` modification is included.
- Regression coverage covers strict album ending/migration, Radio and scoped Shuffle, immediate time state, stale Media Session artwork, explicit Safari full-range cache clipping, telemetry lifecycle privacy, cache migration, prefetch ordering and release boundaries. The unrelated Antique Olive font 404 remains documented separately because correcting its relative CSS path would change the frozen stylesheet; the HAR contains no source-map request.

## 2026-07-16 — audiofix334 measured mobile prefetch window

- Safari Web Inspector plus privacy-safe production telemetry measured nine iPhone transport taps in the audiofix333 session. Five 4 MiB prefetches started, only one completed (in 6186 ms), and no track was served from prefetch; taps arrived only 901–2201 ms after each fetch began. First bytes still arrived in 39–65 ms, proving that the dominant failure was segment readiness and WebKit buffering rather than the cached `206` reconstruction or CORS path.
- Startup segments move to the incompatible `infra-next-track-segments-v8` generation and shrink from 4 MiB to 1 MiB. At the catalogue's approximately 320 kbit/s encoding this still represents about 26 seconds of audio, matching the startup buffer observed on the phone, while the retained N+1…N+5 window falls from about 20 MiB to 5 MiB (six cached entries including the current segment at most).
- The eight-second current-buffer safety gate is retained, but it may now open from `progress`/`canplay` before the delayed `playing` event. N+1 is always selected first and N+2 immediately occupies the second permitted connection; completion or retry of N+1 no longer blocks the rest of the window. Rebase cancels the new current source and obsolete targets only, preserving useful in-flight and ready entries without a global reset. A real `waiting`/`stalled` event sheds only the least-priority speculative lane and retains the closest target; explicit seeking remains the forced full suspension path.
- Every explicit transport Previous/Next uses the synchronous source-switch path even when its target is not ready: no 100 ms fade and no 110 ms iOS readiness wait. Cache replacement uses one atomic `put` without a preceding delete gap, and pruning remains serialized with writes rather than being queued on every plan rebase.
- Prefetch plan, completion, cancellation, suspension, window-ready and cache-rehydration telemetry are retained without transmitting source URL arrays. The private `infra180-audio` Worker also preserves response/body/queue/cache and served-range timings; deployed version is `fd6b78d3-2e94-4add-9e33-ebea1fbefe72`, with local source SHA-256 `f99f82950025c444fc40af3afe3bbc58e0d1dc1c234a644a415eb50738b78e9d`.
- Atomic public identifiers are `audiofix334-20260716` and `infra-shell-20260716-audio334` across all 35 player documents. The validated fullscreen stylesheet remains byte-identical on `audiofix332-20260716` (SHA-256 `2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`); no viewport, height, bottom anchor, safe-area or `100lvh` change is present. Regression coverage includes a real 1 MiB cache/zero-copy `206`, pre-playing buffer gate, simultaneous N+1/N+2, retry without starvation, integrated Core+Radio five-tap N+6…N+10 rollover, telemetry privacy/Worker schema and v7-to-v8 migration. Final latency acceptance remains the user's installed-iPhone/mobile-network test.

## 2026-07-16 — audiofix333 rolling prefetch race and WebKit probe fast path

- The installed-iPhone test accepted audiofix332 startup and transport. Prefetch telemetry from earlier mobile sessions showed that an already prepared track normally reached playback in roughly 0.2–0.4 s; the remaining defects were therefore audited in the rolling scheduler and Service Worker rather than by changing the validated audio source or fullscreen geometry.
- A track change previously rebased the N+1…N+5 plan and then force-aborted every remaining request. The first step had already removed only the current/obsolete targets, so the second step discarded still-useful N+2…N+5 bodies and caused duplicate mobile downloads. Useful controllers now survive a fast skip only when the selected track was already prepared/served, and are rebound to the new authoritative generation, index and rank. An unprepared selected track still force-suspends speculation to receive mobile bandwidth priority; new work waits for its next `playing`/stable-buffer gate.
- The two permitted fetches previously entered the single CacheStorage mutation queue before their 4 MiB bodies were read. Body validation now proceeds concurrently, while delete/put/prune mutations remain serialized. The request timeout is cleared as soon as a body is completely validated, so time spent waiting for a cache write cannot create a false network timeout. Stage telemetry now distinguishes response, body, queue and cache time.
- WebKit commonly probes MP4/M4A with `Range: bytes=0-1`. New v7 entries retain those two validated bytes in cache metadata, allowing the Service Worker to return the exact two-byte `206` without materializing the 4 MiB cached body. Existing v7 entries without the additive header remain structurally compatible but are not promoted/rehydrated as ready; they are refreshed once when they re-enter the active window. Segment size 4 MiB, depth five, concurrency two, six-entry cap, direct R2/CORS routing and selective pruning are unchanged.
- Atomic identifiers are `audiofix333-20260716` and `infra-shell-20260716-audio333` across the 35 player documents and JavaScript shell assets. `styles.css` remains on the already validated `audiofix332-20260716` key and is byte-identical (`2e4be5a34461bb0107ef4d6c4cc2bb4737738f10e8743a2b0f2cd18b192bdcdb`); no viewport, height, bottom anchor, safe-area or `100lvh` change is present.
- Regression coverage passes for parallel body validation, serialized cache writes, fast-skip controller preservation/completion, N+1 priority, rolling N+6…N+10 order, timeout/retry, exact two-byte `206`, no-cors bypass, CORS, telemetry privacy, catalogue startup, public boundary, release boundary and frozen CSS. Final latency validation remains the user's installed-iPhone/mobile-network test after publication.

## 2026-07-16 — audiofix332 WebKit CORS/Range and telemetry privacy

- Real-device Safari Web Inspector proved that failed M4A requests were valid `206 Partial Content` responses with `Sec-Fetch-Mode: no-cors` and `Source: Service worker`. The prefetch fetches were already CORS, but the shared media element explicitly removed `crossorigin`, and the Service Worker intercepted every R2 GET including native no-cors media Range requests.
- Every global, restored, reset and direct audio source now sets `crossOrigin = "anonymous"` before assigning `src`. The Service Worker intercepts only simple Range GETs whose request mode is already `cors`; no-cors, non-Range and multi-Range media requests bypass `respondWith` and remain native WebKit loads. Cached startup segments remain v7 and synthetic hits keep bounded `206`, exact active-origin ACAO and `Vary: Origin`.
- Remote audio telemetry is restricted client-side to `https://infra-180.github.io`. Cover/favorites startup noise is no longer transmitted. The local queue is capped at 100 entries with a 24-hour TTL, and network payloads exclude the full User-Agent, local time, complete URLs, paths, free-form messages, local queue identifiers and global session identifiers. A random trace exists only per playback attempt.
- The Cloudflare Worker now reconstructs telemetry from a strict primitive allowlist, accepts `/log` only from the official Origin, and gives new KV batches a seven-day TTL. Status/export remain protected and merge `batch2:`, `batch:` and `log:` records before chronological limiting; Sphragis, catalogue and audio endpoints retain their existing CORS contracts. Existing older KV batches are not destructively purged by this rollout.
- Runtime `waiting`, `stalled`, `suspend` and heartbeat events inherit the active Play token when they do not carry one explicitly, so their privacy-safe per-attempt trace remains scientifically usable without a global session identifier. The deployed Worker version is `bab3e7f7-f24d-48aa-b499-f7a08de4e59d`; the local private source SHA-256 is `33e0fabfe00c94215dc54aea893181246d2eea24c183a9815cbccd04db5d487d`.
- Cloudflare account inspection found no DNS zone, Worker Custom Domain or R2 Custom Domain. A direct account-subdomain replacement was rejected by Cloudflare without changing live state, so a neutral `infra180-api.pages.dev` façade was deployed instead and connected to `infra180-audio` through an internal Service Binding. Public runtime, catalogue, telemetry and Sphragis now use that neutral hostname; the second account Worker and the existing cached PWA endpoint are not disrupted. The personal hostname is absent from shipped code, and the existing R2 CORS rule for the GitHub Pages origin was verified live with a `206 bytes 0-1` response.
- The neutral façade production deployment is `b4f8c3d8-fc25-46b7-830f-acd62d3ac59e`. Its `_worker.js` SHA-256 is `823e2a704ab1015c773adef378bc40799e04576f478270906a9577ce898966d6`; it forwards the original Request unchanged through the `AUDIO_API` Service Binding, preserving Origin, Range and authorization semantics. Live checks returned catalogue `200`, protected status `401`, official `/log` preflight and POST `204`, foreign Origin `403`, Sphragis rejection without disclosure, and audio `206 bytes 0-1` with Range/CORS headers.
- Once GitHub Pages served the neutral runtime and collision-free Sphragis asset, public `workers.dev` and preview URLs were disabled only for `infra180-audio`; the account's unrelated `infra180` Worker remains public. The old audio hostname now returns `404`, while the Pages façade still returns catalogue `200` and audio Range `206`. The private Wrangler configuration SHA-256 is `aaaa17b0711ac99f9d93aa98c59c384b9b4c3a1e83ea3596a04661e6a0ac0930`.
- The Sphragis runtime receives the collision-free asset key `sphragis20260716` in both its page and the new shell cache, preventing an older Service Worker or HTTP cache from retaining the personal endpoint after migration.
- Atomic public identifiers are `audiofix332-20260716` and `infra-shell-20260716-audio332`. Prefetch depth, 4 MiB segment size, two-lane concurrency and cache v7 are intentionally unchanged so the iPhone test isolates the CORS/Service Worker correction. The frozen fullscreen stylesheet remains byte-identical; no viewport, height, lower anchor, safe-area or `100lvh` change is included.
- Regression coverage includes CORS prefetch requests, no-cors Service Worker bypass, Range hits/misses and `If-Range`, per-attempt telemetry traces, local TTL/cap, field stripping, Worker Origin enforcement/TTL/schema, cold Play, rolling N+1…N+5, album persistence, public boundary and a browser navigation smoke test with zero runtime errors. Final media validation remains the user's installed-iPhone/mobile-network test.

## 2026-07-15 — audiofix331 PWA startup, persistent segment reuse and mobile UI polish

- PWA navigation again returns the installed HTML shell cache-first and revalidates it in the background. Catalogue startup reads the three local/SW JSON documents and the previous validated live CacheStorage bundle without network waiting; the cached live release wins when present, while `/catalog/latest` refresh runs detached and is awaited only when neither local source exists, removing the observed 3500 ms startup gate without freezing Worker-only releases out of later launches.
- The global transport remains visible on a cold album route without inventing a playback session. Its Play control can start the prepared album, while fullscreen remains unavailable until a real source exists. Mini-player current and duration placeholders are now always `0:00`, including the exact `currentTime === 0` case after metadata becomes available.
- The Now Playing cover keeps the frozen audiofix329 dimensions and position. Only its rasterization changes: the wrapper owns the rounded clip and the image is composited with a centered `scale(1.002)` overscan, eliminating the one-physical-pixel WebKit edge without changing viewport, panel, bottom anchoring or safe areas.
- Cache v7 is now inspected from stored metadata headers before any network fetch. Valid N+1…N+5 segments rehydrate the ready window without reading bodies or rewriting entries; generation, plan-key and current-source guards reject stale asynchronous results. A prepared cold Radio queue opportunistically promotes its first already-cached track before the user tap, but never waits for CacheStorage inside the gesture stack and never downloads audio before Play.
- The Service Worker streams a full cached startup segment directly as a bounded `206` response instead of copying its 4 MiB body through `arrayBuffer()` only when the entry carries the integrity-at-write marker added after body-length validation. Legacy/unmarked entries take the checked copy path once, sub-ranges retain checked slicing, corrupt metadata/body falls back to R2, and cache depth 5, segment size 4 MiB, concurrency 2 and the v7 namespace remain unchanged.
- Atomic release identifiers are `audiofix331-20260715` and `infra-shell-20260715-audio331` across all 35 player documents and the 41-entry shell. No `100lvh`, viewport, fullscreen height, bottom fill or Home Indicator change is included.
- Validation: cache headers/body guards, Range `206` fast path, stale hydration races, synchronous cold Play, cyclic/shuffle order, catalogue-local startup with a suspended live endpoint, public boundary, 31 albums/280 tracks/280 durations, 35-document version boundary, diff check and Chromium 390×844 album cold/open/inter-album smoke all pass with no console warning/error. Final installed-PWA and cover-edge acceptance remains the user's iPhone/mobile-network test after publication.

## 2026-07-15 — audiofix330 mobile Radio startup and rolling segment window

- The home mini-player now prepares the real Radio catalogue and a materialized Radio queue from `tracks.json` without issuing any audio request. While that metadata is unavailable, cold Play remains disabled; the first accepted tap activates Radio and calls `audio.play()` directly in the same user-gesture stack, bypassing the historical 110 ms readiness wait.
- Upcoming playback uses one authoritative order shared by the Next command and prefetch. Radio, linear album continuity and materialized Shuffle expose a rolling N+1…N+5 window; every consumed head rebases the window and appends the next target, so five changes naturally advance preparation to N+6…N+10.
- Startup cache v7 stores 4 MiB initial segments, gives N+1 absolute priority while its two-attempt budget remains, then lets N+2…N+5 continue if that single file is unavailable. It permits at most two requests in flight and begins only after `playing` plus at least eight buffered seconds on the current track. Normal navigation keeps useful segments, aborts obsolete work and caps storage at six entries (about 20 MiB ahead / 24 MiB including the current prepared track); no playback path clears the complete cache.
- The Service Worker serves a cached segment only as a valid bounded `206 Partial Content` response when the requested Range starts inside that segment and `If-Range` is compatible. Other ranges go to R2; corrupt entries alone are evicted, old prefetch cache generations are removed during activation, and cache-hit telemetry is scoped to the requesting client.
- Album navigation no longer destroys a paused or starting session. Source, position, queue and the persistent mini-player survive route changes; fullscreen finish, cancel and timeout converge on the same finalizer. Album pages no longer inject their redundant top Previous/Play/Next/Shuffle controls, while row Play, favorites, downloads and the global transport remain.
- The frozen fullscreen stylesheet remains byte-for-byte `audiofix329-20260715` (no viewport, height, bottom anchor, safe-area or `100lvh` change). JavaScript is published atomically as `audiofix330-20260715` with Service Worker `infra-shell-20260715-audio330`.
- Regression coverage: synchronous cold Play, linear and materialized-Shuffle ordering, N+1 priority, rolling N+6…N+10 cycle, buffer gate, two-lane concurrency, selective cancellation, cache v7 normalization, Range `206`, timeout/migration behavior, fullscreen cancellation and the 35-document release boundary. Final latency and no-stall acceptance remain the user's real-iPhone/mobile-network validation.

## 2026-07-15 — audiofix329 iOS standalone full-screen viewport correction

- Restored `viewport-fit=cover` on the main PWA shell so WebKit can paint the artwork behind the status bar and expose the top/bottom safe-area insets.
- Real-device Web Inspector measurements showed an `844px` screen but a `797px` `100dvh`/fixed overlay in standalone. A standalone-only mobile override now lets `100vh` size the open roots, overlay and panel to the covered screen, following the workaround documented in WebKit bug 254868.
- The overlay remains `position: fixed; inset: 0`; the existing body scroll lock, top-safe control padding, artwork-only top extension and removal of `.now-playing-overlay::after` are unchanged.
- No `100lvh`, negative bottom anchor, bottom pseudo-element or separate fill under the Home Indicator is introduced.
- Release assets: `audiofix329-20260715` stylesheet and `infra-shell-20260715-audio329`. Final visual confirmation remains the user's real-iPhone validation after publication.

## 2026-07-15 — audiofix327 artwork-only status-bar extension

- Retained the exact `audiofix325` mobile fullscreen geometry already present in `audiofix326`: the fixed overlay remains at `inset: 0`, and the panel keeps its existing `100vh` / `100dvh` height, bottom anchoring, safe-area padding and content flow.
- Kept the `audiofix326` removal of `.now-playing-overlay::after`; no replacement layer is painted behind the Home Indicator.
- Only the mobile `.now-playing-backdrop` artwork surface extends upward by `env(safe-area-inset-top)`. Its right, bottom and left edges remain at `0`, so the panel, content and lower fullscreen edge do not move.
- Top-safe spacing remains on the panel and controls. No `100lvh`, lower fill, bottom offset or bottom pseudo-element is introduced.
- The stylesheet asset is bumped to `audiofix327-20260715` and the shell cache to `infra-shell-20260715-audio327`; JavaScript remains on `audiofix326-20260715` because audio, transport, Media Session, prefetch and Service Worker routing behavior are unchanged.

## 2026-07-15 — audiofix326 iOS fullscreen status-bar layer removal

- A real installed-PWA test on iPhone 13 Pro / iOS 18.7.1 proved that .now-playing-overlay::after paints directly behind the status-bar clock and icons, while a runtime theme-color change does not alter the Home Indicator area.
- Removed only the solid .now-playing-overlay::after safe-area layer. The dynamic backdrop and overlay remain at inset: 0; top safe-area spacing stays on the panel and controls; the lower player layout is unchanged.
- setThemeColor(safeColor) remains intact because the physical-device test excluded it as the source of the lower system area.
- The release is atomically versioned as audiofix326-20260715 across the 35 player HTML documents, runtime identifiers and Service Worker precache, with cache namespace infra-shell-20260715-audio326.
- Audio, N+1 prefetch, Media Session, transport behavior and Service Worker routing are unchanged. Final conformity remains conditional on the installed iOS 18.7.1 PWA test after publication.

## 2026-07-15 — audiofix325 iOS fullscreen safe-area split

- A real iPhone test showed that audiofix324's artwork-derived color on `html` and `body` also painted the lower system area behind the Home Indicator as a separate band.
- The extracted dark color is now stored only on `.now-playing-overlay` as `--now-playing-safe-area-bg` and painted by `.now-playing-overlay::after` at the top with `height: env(safe-area-inset-top)`. The existing full-screen `::before` gradients remain unchanged.
- `html.now-playing-open` and `body.now-playing-open` use the player's static `#050609` fallback instead of any artwork color. The overlay's normal translucent surface and no-backdrop-filter fallback are restored, while the backdrop remains `position: absolute; inset: 0` behind the Home Indicator.
- `viewport-fit=cover`, `black-translucent`, the top-safe control offsets, lower-player layout and `#infraSpaPersist` parentage are unchanged. Transport, audio, N+1 prefetch and the Service Worker are untouched.
- Only `styles.css` and `now-playing.js` receive the targeted `audiofix325-20260715` asset query in the 35 player documents; the runtime and Service Worker stay on their existing audiofix324 identifiers.
- Validation: JS/SW syntax, public and Sphragis boundaries, catalog (31 albums / 280 tracks / 41 shell assets), 36 PWA heads, diff check and Chromium mobile 390×844 open/close passed. The extracted color existed only on the overlay, a simulated 47 px top inset ended at 47 px, roots/theme were restored on close and playback continued. Final iOS PWA confirmation remains required.

## 2026-07-15 — audiofix324 iOS status-bar artwork continuity

- Restored `viewport-fit=cover` on all 36 PWA HTML documents while retaining `apple-mobile-web-app-capable=yes`, `black-translucent` and manifest `display: standalone` (no fullscreen workaround).
- The fullscreen overlay remains inside `#infraSpaPersist`: the audited ancestor chain has no `transform`, `filter`, `perspective` or `contain`, and the SPA renderer requires that persistent root.
- `.now-playing-overlay` stays viewport-fixed at `inset: 0`; `.now-playing-backdrop` is now absolute at `inset: 0`. The painted layers carry no top safe-area offset.
- The artwork-derived dark color now backs `html.now-playing-open`, `body.now-playing-open`, the overlay and `theme-color`; closing clears the temporary surface color and restores the previous page background/theme.
- Top safe-area compensation remains on the panel, close control and interactive queue content. The lower player layout, audio, Service Worker Range routing and N+1 prefetch logic are unchanged.
- Validation: JS/SW syntax, public boundary, catalog (31 albums / 280 tracks / 41 shell assets), all 36 heads, diff check, and Chromium mobile 390×844 open/close smoke passed with no UI/runtime error during the cycle. A later localhost-only R2 CORS error came from the unchanged N+1 prefetch. Real iOS 18.7 PWA validation remains required.
- Runtime/SW cache-busting uses the collision-free pair `audiofix324-20260715` / `infra-shell-20260715-audio324`.

## 2026-07-14 — rollback audiofix324 to e637b42

- Production telemetry for audiofix324 after rapid-track tests showed 5 playback attempts with a median play_call to playing delay of 3512.5 ms and a maximum of 5854 ms.
- Four AbortError events occurred while the document was hidden; no prefetch_start or served_from_prefetch events were recorded in those sessions.
- Restored the tracked public tree exactly from commit e637b42 (audiofix323), preserving the known-good passive startup recovery and previous prefetch behavior.

## 2026-07-14 — audiofix324 radio prefetch start and zeroed mini-player time

- Radio N+1 prefetch may now start on a confirmed "playing" event for an already-ready track with at least 250 ms of progress; short-track, near-end, in-flight and attempted guards remain unchanged.
- The full-file cache, 15 MiB limit, single-entry policy and Service Worker Range handling are unchanged.
- The mini-player now displays "0:00" instead of "--:--" while the active source duration is not available; catalog and Up Next unknown-duration placeholders remain unchanged.
- Runtime/SW cache-busting was bumped to "audiofix324-20260714" / "infra-shell-20260714-audio324".

## 2026-07-14 — audiofix323 passive iOS startup recovery

- Kept the July 3 full-file N+1 prefetch unchanged: one `infra-next-track` entry, one in-flight request and the existing 15 MiB cap.
- `waiting`/`stalled` recovery is now passive until the media element has emitted `playing` and progressed beyond 250 ms; this prevents the 700 ms recovery timer from calling `audio.load()` during an iOS startup and aborting the user Play request.
- No CSS, player layout, Service Worker routing, Range reconstruction, Media Session, favorites, Worker/R2 or segment logic changed.
- Runtime/SW cache-busting was bumped to `audiofix323-20260714` / `infra-shell-20260714-audio323`.


## 2026-07-14 — complete public rollback to July 3

- Restored the entire tracked `public/` tree exactly from commit `760092e`, the last repository commit dated July 3, 2026.
- The restored release is `audiofix280-20260703` with Service Worker `infra-shell-20260701-audio279`.
- The rollback includes CSS, player UI, audio runtime/modules, Service Worker, catalog/durations, home, 31 album pages, 3 app pages and the public Sphragis interface.
- No later fix was retained inside `public/`; the rollback is a new reversible commit and does not rewrite repository history.
- Validation: exact tree equality with `760092e`, JavaScript/SW syntax, public-boundary check, catalog check (31 albums, 280 tracks/durations), shell assets, and Chromium mobile Play/Next/Now Playing with zero console errors.

## 2026-07-14 — audiofix322 safe-area ownership and retained transport prefetch

- Mobile pages now use a bottom dock at `bottom: 0`; the Home Indicator inset is internal padding, and page scroll reserves consume the measured dock height without adding the inset a second time.
- Mobile Now Playing no longer extends below `100dvh`. Its existing top artwork/status-bar behavior remains unchanged, its bottom padding still protects the Home Indicator, and the flex layout anchors `À suivre` at the bottom.
- A transport start keeps the current in-flight prefetch generation when it still contains the requested track or its immediate N+1. Existing ready/in-flight/attempted guards continue to prevent duplicate prefetch requests.
- Segment size, prefetch concurrency/depth, Service Worker Range behavior, Media Session, Worker/R2 and audio architecture are unchanged.

## 2026-07-14 — audiofix321 canplay prefetch and compact mobile transport inset

- Normal N+1 preparation now starts from the active track's `canplay` event instead of waiting for `playing`; the existing ready/in-flight/attempted guards keep the later `playing` call idempotent.
- The 4 MiB startup segment, queue depth/concurrency, Service Worker Range matching and `206 Partial Content` reconstruction are unchanged.
- Below 980 px, the global transport now sits at `8px + env(safe-area-inset-bottom)` instead of `20px + env(safe-area-inset-bottom)`. The measured `--mobile-player-space` automatically follows the computed bottom position and is reduced by the same 12 px.
- Now Playing safe areas, header, audio core, Media Session, favorites and Worker/R2 are unchanged.

## 2026-07-14 — audiofix320 PWA bottom safe-area continuity

- iPhone PWA validation confirmed that the status-bar side is now full-bleed. The remaining black strip was the lower safe area behind the Home indicator, not the status bar.
- The now-playing root fallback now uses `--pwa-status-bg` instead of hard-coded black. On mobile, the artwork-backed overlay itself extends through `env(safe-area-inset-bottom)`; the panel keeps that inset as bottom padding, so `À suivre` remains usable directly above the Home gesture area without a separate colour band.
- The top safe area, transport, audio runtime, Service Worker routing, favorites and Media Session are unchanged.

## 2026-07-14 — audiofix320 tolerant shell installation

- Audited all 41 `SHELL_ASSETS` URLs against GitHub Pages: every asset returned HTTP 200; no missing file was found.
- Kept 38 critical shell assets under atomic `cache.addAll`, while moving admin, share QR and the QR vendor to an optional `Promise.allSettled` phase.
- Added regression coverage proving that an optional failure reaches `skipWaiting` and that a critical failure still rejects installation.
- Cache matching, HTML cache-first behavior, audio, Media Session, Worker/R2 and favorites remain unchanged.

## 2026-07-14 — audiofix318 PWA status-bar full-bleed

- All 36 PWA HTML documents (home, 31 album pages, 3 app pages and Sphragis) now opt into `viewport-fit=cover`; the Google verification file remains byte-for-byte a verification artifact.
- The three app pages now also declare `apple-mobile-web-app-status-bar-style=black-translucent`, matching the rest of the PWA documents.
- While the now-playing overlay is open, `setThemeColor()` synchronizes the document theme-color meta tag, `--pwa-status-bg`, and the inline backgrounds of `html` and `body`. Closing restores the pre-overlay color through the existing saved-theme lifecycle.
- `audiofix318-20260714` / `infra-shell-20260714-audio318` refreshes the shell cache only; Service Worker routing and audio behavior are unchanged.

## 2026-07-14 — PWA runtime adoption and playback-correlation telemetry

- Production inspection found a browser page still loading `audiofix315` while the origin already served `audiofix316`. The Service Worker previously activated updates but deliberately suppressed every client reload, so an active installed PWA could remain on its old JavaScript runtime.
- Release `audiofix317` reloads only after a Service Worker `controllerchange` and a second safety check confirms that the page is visible, idle, has no active audio, no startup in flight, and no now-playing overlay. A fresh interaction cancels the short grace window; pause, end, overlay close, or a later idle state retries the update. Playback is never reloaded.
- Service Worker activation now retains only the current shell and runtime caches. A successful new install has already precached the complete shell before activation, so obsolete shell versions cannot continue accumulating or be selected by the new controller.
- Telemetry adds `sw_runtime_state` (controller/active/waiting worker URLs) and associates `loadstart` with the playback request token. This makes stale-runtime adoption and the interval between source assignment, media loadstart, canplay, and playing measurable in the next iOS PWA test.

## 2026-07-12 — PWA cold-start catalogue preparation

- The home PWA prepares the global playlist immediately after application startup, without downloading a complete audio file.
- A Play action reuses `tracksData` when it is already in memory and invalidates any obsolete idle preparation before starting playback.
- The historical 110 ms iPhone readiness guard, the 30-second N+1 prefetch threshold, and Service Worker audio Range handling are unchanged. Complete-file N+1 prefetch remains deferred because starting it during the initial `playing` event competes with the first audio buffer on mobile networks.

## 2026-07-13 — Radio cold-start and observable transitions

- A cold Play action from the home mini-player now explicitly switches to Radio before creating its first playback queue. This gives the player a concrete N+1 queue from the first track.
- The PWA shell and catalog use release `audiofix303-20260713` / `infra-shell-20260713-audio303`, so an installed PWA receives this runtime rather than a previously cached July 3 shell.
- Core playback transition telemetry is flushed after a short batch delay (600 ms), rather than waiting for the 40-event / 60-second background threshold. This makes a short manual PWA test observable without increasing normal event volume materially.
- The historical readiness guard and Service Worker Range behavior remain unchanged in this release.

## 2026-07-13 — Radio active-state visibility

- The mini-player Radio button now keeps the accent color when its `is-on` state is active. The previous mode-specific CSS override made the active state visually indistinguishable from normal playback.
- This is a UI-only correction: the Radio queue, readiness guard, and N+1 prefetch behavior are unchanged.

## 2026-07-13 — Telemetry export ordering

- The Worker now writes telemetry batches with a reverse-time key. KV lists keys in ascending lexical order, so the prior capped export could only reach old batches even when newer batches existed.
- The Worker export now selects the newest batch keys directly; legacy batches remain readable as a fallback until the new batch format has data.

## 2026-07-13 — Pages publication boundary

- The public-boundary verifier now allows the project implementation notes file to stay tracked under `DOCS/`, matching the repository workflow requirement to document non-trivial site changes.
- The public payload guard remains unchanged: `public/` still blocks private folders, local worker sources, debug/test paths, large media archives, database files, monitor keys, Cloudflare tokens, and worker configuration.

## 2026-07-13 — Safari iOS AbortError recovery

- `AbortError` during a track transition now resets and reloads the intended source before the single retry, instead of retrying `play()` against the same possibly interrupted media element state.
- The retry readiness window is longer on iOS and emits `source_assigned` / readiness telemetry with `reset_for_abort`, so the next PWA test can distinguish a clean retry from a generic slow network wait.

## 2026-07-14 — iOS transport navigation serialization

- On iOS, transport / Media Session next-previous commands are deferred when a `play()` start or audio recovery is already in flight. Only the latest deferred navigation is replayed after playback stabilizes or after a short max wait.
- Telemetry now records `transport_navigation_deferred` and `transport_navigation_replayed`, making it possible to verify whether rapid taps were absorbed instead of interrupting Safari's media element during `play()`.

## 2026-07-14 — PWA runtime update reload

- The Service Worker controller-change reload now runs quickly when no audio is playing, instead of waiting for a long idle window that could let a user test on the previous runtime.
- User interaction no longer postpones a pending runtime reload for several seconds unless audio playback, track startup, or the now-playing overlay is active.

## 2026-07-14 — iOS AbortError passive settle

- The first iOS `AbortError` no longer resets, pauses, or reloads the audio source immediately. The player now waits on the same source for `playing`, `canplay`, or `error` before retrying.
- Telemetry records `abort_settle_start` and `abort_settle_end`; `playing` resolves the start without a retry, `canplay` triggers one same-source retry, and reset is kept as the last fallback after error/timeout.

## 2026-07-14 — Prefetched audio Range bypass

- The Service Worker no longer reconstructs audio `Range` responses from a fully cached N+1 prefetch by reading the whole file into memory.
- When Safari asks for a Range on a prefetched audio file, the prefetch entry is removed and the request falls through to R2, with `served_from_prefetch` telemetry marked `bypass`.

## 2026-07-14 — iOS AbortError short settle retry

- Safari iOS `AbortError` recovery now waits only a short settle window before resetting the same source and retrying playback.
- `served_from_prefetch` telemetry now preserves `status: 0` and reports `bypass`, so Service Worker Range bypasses are visible in reports.

## 2026-07-14 — iOS AbortError aggressive retry window

- The iOS `AbortError` settle window is reduced to a micro-delay before source reset and retry, because telemetry showed the previous 1.05–1.25s settle added visible latency without preventing repeated waits.
- The readiness wait after reset is also shortened so retry playback starts quickly even when Safari has not yet promoted the media element to `canplay`.

## 2026-07-14 — iOS AbortError timeout floor and cover edge cleanup

- `waitForAbortPlaybackSettle` now respects the caller-provided short timeout, with only an 80 ms floor, so the iOS `AbortError` recovery window is no longer forced to about 800 ms.
- Player cover surfaces now keep clipping on the wrapper and use a tiny image bleed with WebKit compositing hints to avoid right-edge aliasing artifacts without changing source artwork.

## 2026-07-14 — Cold-start stability and next-launch Service Worker update

- Telemetry tied repeated iOS `AbortError` failures to the 700 ms waiting-recovery timer: it called `audio.load()` while the original `play()` promise was still pending. Startup `waiting` and `stalled` events are now passive; only `playing` confirms a playback request.
- Cross-origin R2 media requests bypass the Service Worker entirely, preserving Safari's native Range-request path. Next-track full-file prefetch is disabled on iOS to avoid competing with the active media request.
- A newly installed Service Worker no longer takes control and reloads the active application during a Play gesture. The new runtime activates on the next application launch, while the shell is served cache-first and refreshed in the background.
- Home catalog loading is local-first and preserves the first rendered DOM. Startup telemetry now records navigation, paint, largest-contentful-paint, cumulative layout shift, catalog hydration, initialization, and ready timing.
- `tools/verify-audio-stability.js` protects these invariants and checks that all public album pages reference the current audio runtime.

## 2026-07-14 — Restore immediate iOS Radio N+1 preparation

- `audiofix313` disabled next-track prefetch on iOS and cleared its cache. Production telemetry then measured a 3335 ms median `play_resolved` delay, despite first-byte events arriving within 39–57 ms; the delay was Safari buffering each unprepared M4A after the transport tap.
- N+1 prefetch is enabled again on iOS and starts as soon as a Radio track reaches `playing`, while R2 media Range requests continue to bypass the Service Worker.
- Transport next/previous switches now use the immediate source-switch path even when the target prefetch has not completed, removing the extra readiness guard from the user gesture.
- The release is `audiofix314-20260714` / `infra-shell-20260714-audio314`.

## 2026-07-14 — Safari startup-segment pipeline

- Production `audiofix314` telemetry proved that full-file `fetch()` preloading did not feed Safari's media pipeline: a 6.3 MB N+1 download competed for 2.8 seconds, then the actual media element still waited 9.3 seconds. Rapid taps were also deferred internally for up to 1.63 seconds.
- `audiofix315` requests only the first 1 MiB of upcoming M4A files, stores at most four startup segments, and reconstructs valid `206 Partial Content` responses only while the requested Range is covered. Later ranges fall through to R2 unchanged.
- The first Radio queue entry is selected and warmed immediately after `tracks.json` is ready, before the cold Play gesture. Normal Radio N+1 warming still starts at `playing`.
- The cold transport gesture activates Radio synchronously and keeps that prepared queue; it no longer launches an asynchronous mode change capable of replacing the target while `play()` is pending.
- User next/previous commands are no longer serialized behind an unstable playback request; the newest tap switches source immediately and obsolete promise results remain ignored by their request token.
- Executable cache and Service Worker Range tests live in `tools/test-audio-prefetch-cache.js` and `tools/test-audio-prefetch-sw.js`.

## 2026-07-14 — Multi-track startup queue and reliable PWA activation

- The last user session was still running `audiofix314`, despite `audiofix315` being published: telemetry recorded `sw_update_ready`, proving the new Service Worker remained waiting and the tested JavaScript was stale. New workers now call `skipWaiting()` after their shell cache is complete; an already-waiting worker is also released without forcing a reload during playback.
- `audiofix316` restores the proven modular prefetch shape: the first four Radio entries are prepared as 1 MiB startup segments, with two concurrent requests and six retained cache entries. Preparation begins before the cold Play gesture and continues in the background after each completed segment.
- Prefetch telemetry now separates response-header latency (`response_ms`) from response-body/cache latency (`body_ms`) and reports HTTP status, in-flight count, and ready count. This distinguishes R2 latency from media-element buffering.
- Direct production probes measured roughly 1.3–4.0 seconds for uncached R2 starts. The private R2-binding Worker canary was deployed and verified but is not used as the public audio base because warmed measurements did not beat the direct endpoint consistently.
- `GAIA/NATA` was independently confirmed as an R2 `ServiceUnavailable` object. The same catalog key was rebuilt from the local AIFF source and replaced; Range requests now return `206` again without a catalog/API change.
- Release: `audiofix316-20260714`, Service Worker `infra-shell-20260714-audio316`, segment cache `infra-next-track-segments-v6`.

## 2026-07-15 — Restore the July 3 PWA viewport geometry

- The main PWA shell no longer opts into `viewport-fit=cover`, restoring the July 3 viewport mapping that reached the physical bottom of the iPhone screen.
- Live Web Inspector measurements on the installed PWA showed a `844px` screen but a `797px` viewport and matching `html`, `body`, overlay, and panel bottoms; the missing `47px` matched the top safe-area inset.
- No mobile overlay or panel height, bottom anchor, or bottom filler changed. The removed status-bar overlay layer, safe top control spacing, and artwork-only top extension remain intact.
- Release shell: `infra-shell-20260715-audio328`; the unchanged fullscreen stylesheet remains `audiofix327-20260715`.

## 2026-11-05 — Claude : accès, audit UX/code et maquette bibliothèque (lecture seule)

- Aucun code modifié, aucun commit. Seuls des `.md` et une maquette HTML ajoutés dans `DOCS/`.
- `DOCS/ACCES_CLAUDE_20261105.md` : accès vérifiés (gh, wrangler OAuth, Pages ; R2 refusé via OAuth) + questions pour Codex.
- `DOCS/AUDIT_UX_CODE_20261105.md` : 10 points UX/code (accueil mobile 1 colonne, pochettes 1200 px sans srcset, favoris cachés, accents manquants…).
- `DOCS/maquettes/MAQUETTE_BIBLIOTHEQUE_20261105.html` + `MAQUETTE_20261105.md` : bibliothèque proposée ; lecteur plein écran validé par INFRA, inchangé.

## 2026-11-08 → 09 — Bibliothèque V3 → V5 (Claude)

- Publications : V3 `dc6fa1e` (`audiofix413`) ; conformité maquette V4 `06c34e1` (`audiofix414`) ; lecteur et mise à jour iPhone `ea5d194` (`audiofix415`, activation du Worker en attente seulement app visible et sans lecture, puis un rechargement) ; accueil iPhone `555bfcc` (`audiofix416`) ; fenêtre d’installation montrée une fois `8619052` (`audiofix417`).
- 09/11 `77ad3b0` (`audiofix418`) : cœur à côté du logo retiré (doublon de l’onglet Favoris) ; l’accueil reste en mémoire aussi au retour d’une playlist, images visibles décodées avant réaffichage ; le grand lecteur se réduit dans la barre en fermant (bouton et glisser), fond qui s’efface.
- 09/11 `6923646` (`audiofix419`, `bibliotheque-v8`) : maquette V5 validée par INFRA. Onglet « Apps & clips » retiré ; accueil Playlists, Albums, Vos favoris, Clips, Applications ; Clips et Applications repliés par défaut (« Tout voir » / « Masquer », choix retenu) ; clips en vignettes 16:9 locales (`public/assets/clips/`), lus sur place, musique mise en pause au lancement et clip mis en pause quand la musique repart (`enablejsapi`).
- Règle : `styles.css` est figé par empreinte (`tools/verify-audio-stability.js`) ; toute retouche d’apparence va dans `bibliotheque.css`.
- L’ordre des clips suit le catalogue du site ; `/catalog/latest` (Worker) garde l’ancien ordre jusqu’à la prochaine synchronisation `sync-itunes-r2-catalog.js`, qui recopie les clips du `catalog.json` local.
- Les documents de travail (maquettes, suivis, sources, audits) restent locaux, hors Git.
- Non vérifié : iPhone réel (validation d’INFRA).

## 2026-11-09 — iPhone, versions et captures de référence (Claude)

- `07c1050` : app installée (barre d'état transparente) — onglets collés sous l'heure (`top: env(safe-area-inset-top)`) et voile `body::after` sur la zone de l'heure ; retour à l'accueil sans trame blanche (la page quittée reste par-dessus 2 trames, état `covering`, puis s'efface en 160 ms). Mesuré en vidéo du simulateur iPhone.
- `73525da` : **`npm run bump`** (`--dry` pour simuler) monte ensemble `audiofixNNN`, `infra-shell-…-audioNNN` et `bibliotheque-vN`. Ne plus monter les versions à la main.
- Lot 1 : **`npm run visual`** compare 12 écrans (accueil, accueil défilé, album, playlist × téléphone 375 px, iPhone WebKit, ordinateur 1280 px) aux références `tools/visual/references/`, **tolérance 0 pixel**, réseau extérieur coupé. Après un changement d'affichage voulu et validé : `npm run visual:update`, puis regarder les nouvelles images avant de les commiter. Outil : `@playwright/test` 1.64.1 (dépendance de développement, accord d'INFRA du 09/11) ; navigateurs dans `~/Library/Caches/ms-playwright`. Pas dans `npm test` ni dans le déploiement GitHub (qui n'installe rien).
- Vérifié : l'audio n'est publié que sur Cloudflare ; l'historique GitHub ne contient aucun `.m4a` (seul le miroir local `APP_NETWORK/GIT/remotes/SITE.git` en garde).

## 2026-11-10 — JavaScript construit avec Vite (Claude, choix d'INFRA)

- **`npm run build`** (Vite 8.3.5, `tools/build/vite.config.mjs`) assemble les 21 scripts, dans leur ordre d'origine (`tools/build/app-entry.js`), en **`public/assets/js/app.js`** : 1 fichier de ~553 Ko (148 Ko compressé) au lieu de 21 fichiers / 1,17 Mo. Nom fixe (Service Worker, audit, générateur). Chaque ancien fichier reste isolé dans un bloc protégé : une erreur au démarrage n'arrête pas les suivants.
- **`app.js` est commité** : le site en ligne ne dépend jamais de Vite ni de npm (règle de résilience). `npm test` reconstruit d'abord (`pretest`). L'audit compare l'empreinte en tête d'`app.js` aux sources : si elles ont changé sans reconstruction, **la publication s'arrête** (« run npm run build »).
- Pages (index, 31 albums, 4 playlists, 3 apps) et Service Worker chargent `app.js?v=…` au lieu des 21 balises. Les fichiers sources restent dans `public/assets/js/` pour l'instant (étape 4b : modules rangés par sujet).
- **Pour Codex (outil privé)** : `_private/tools/sync-itunes-r2-catalog.js` → `RUNTIME_SCRIPT_FILES = ["app.js"]` (copie d'avant : `sync-itunes-r2-catalog.js.avant-vite-20261110`). L'outil réécrit toujours `scripts.js` et `catalog-fallback.js` ; l'automatisation lance `npm test`, donc `pretest` reconstruit `app.js` avant le commit `public/`.
- Vérifié : 24 écrans identiques au pixel, aucune erreur console (accueil, album, playlist, app × 3 appareils), lecture réelle dans Safari iPhone (simulateur).

## 2026-11-10 — Code rangé : modules, formatage, vérification (Claude)

- **Étape 4b** : `scripts.js` (6 459 lignes, un seul bloc) → état partagé, réglages et séquence de démarrage dans `scripts.js` (~780 lignes, ordre d'exécution d'origine) + **13 modules** `public/assets/js/runtime/` qui ne contiennent que des fonctions (ponts, favoris, catalogue, pochettes, thème/Service Worker, navigation, sources audio, continuité d'album, Media Session, surveillance audio, lecture, démarrage). Règle : **un module ne doit rien exécuter au chargement** (les imports changent l'ordre d'exécution) ; tout ce qui s'exécute reste dans `scripts.js`. Les versions que l'outil de Codex réécrit restent dans `scripts.js`.
- Les contrôles qui lisent le code utilisent `require("./build/app-sources.js").runtimeSource()` (scripts.js + modules).
- **Étape 4d** : `npm run lint` (ESLint 10.13.0, `tools/build/eslint.config.mjs`) — 0 problème sur tout le JavaScript du site ; lancé avant chaque `npm test`. `npm run format` (Prettier 3.9.10, `tools/build/prettier.json`) sur `scripts.js`, `runtime/` et `tools/build/`.
- **Limite** : les 20 anciens fichiers ne sont pas reformatés : 7 fichiers de test vérifient leur code au caractère près (retours à la ligne compris). Les reformater demande d'abord de transformer ces tests de texte en tests de comportement (étape 4e).

## 2026-11-10 — Tests insensibles au formatage, tout le JavaScript formaté (Claude, étape 4e)

- `tools/lib/code-text.js` : `codeHas`, `codeIndexOf`, `codeMatch`, `codeTest`, `codeAssertMatch`… cherchent d'abord le texte exact, puis le texte normalisé (blancs retirés, sauf un espace entre deux mots ; un blanc au bord d'une recherche reste une limite, ex. `/\ssrc="/` ne trouve pas `data-cover-src="`). **Toujours les utiliser** pour vérifier du code dans un test. Testé par `tools/test-code-text.js`.
- 923 vérifications converties dans 20 fichiers de test ; 3 mises à jour à la main (parenthèses inutiles retirées, guillemets réécrits par Prettier). Contrôlé : des défauts introduits exprès restent détectés.
- **Tout le JavaScript du site est formaté** (`npm run format`, Prettier) : 38 fichiers, un seul style. Le générateur de Codex réécrit `catalog-fallback.js` en JSON (repères `  const fallbackCatalog = {` / `  const globalObject =` conservés) : pas de contrôle de formatage dans `npm test` pour ne pas bloquer la synchro du catalogue.

## 10/11/2026 — Tests : scripts construits avec Vite (lot B, Claude)
- `tools/lib/load-script.js` : tout test qui exécute un script du site passe par `runInContext` / `runInNewContext`. Fichier inclus dans `app.js` → construit seul avec Vite (`tools/lib/build-one-script.mjs`, iife non réduite) ; sinon exécuté tel quel. Recherches de code : `sourceText()` (entrée + dossier de modules).
- Convention pour découper un fichier `X.js` : ses modules vont dans `public/assets/js/X/` (exception historique : `scripts.js` → `runtime/`). L'empreinte de `app.js` et les tests les prennent automatiquement.

## 10/11/2026 — audio-radio.js découpé en 8 modules (lot C, Claude, `audiofix430`)
- `audio-radio.js` (4 529 l.) → entrée de 500 l. (réglages, accès au lecteur, assemblage, `window.InfraAudioRadio` inchangé) + `audio-radio/` : `external-commands`, `radio`, `keyboard`, `play-modes`, `queue-context`, `page-collection`, `audio-element`, `prefetch`.
- Corps des 115 fonctions **inchangés** (comparaison par jetons avec l'original) : chaque module est une fonction `createX(R)` qui reçoit les réglages (`R`) et renvoie ses fonctions ; les fonctions des autres modules sont reliées par `link()` avant tout appel (mêmes fonctions, pas d'enveloppes : comparaisons et `removeEventListener` intacts).
- Découpage fait par un outil d'analyse (espree + eslint-scope) qui refuse s'il trouve une variable modifiable partagée ou une instruction hors fonction ; ESLint a attrapé un nom de la portée englobante (`canAllowSystemInterruptionResume`) → transmis aussi.
- Build : les `import` d'en-tête restent hors du bloc protégé `try` de `audio-radio.js`. ESLint : `audio-radio.js` et `audio-radio/` en modules ES. `app.js` 553 → 565 Ko (liaisons).

## 11/11/2026 — Déploiement : outils installés avant l'audit (choix d'INFRA)
- `package-lock.json` suivi par Git (autorisé dans `verify-public-boundary.js`) ; `.github/workflows/deploy-pages.yml` : Node 24 + `npm ci --ignore-scripts` avant `node tools/release-audit.js`.
- Raison : depuis le lot B, les tests construisent les scripts avec Vite. Le site publié n'en dépend pas (`app.js` construit et suivi).
- Après chaque push : vérifier le déploiement (`gh run list`), pas seulement `npm test`.

## 11/11/2026 — transport-ui.js découpé en 5 modules (lot D, Claude, `audiofix431`)
- `transport-ui.js` (3 471 l.) → entrée de 230 l. (réglages, assemblage, `window.InfraTransportUi` inchangé) + `transport-ui/` : `mini-progress`, `picture-in-picture`, `desktop-layout`, `transport-builder`, `mini-player`.
- Même méthode que le lot C : 110 fonctions identiques à l'original (comparaison par jetons), modules reliés par `link()`. Nouveau : les 6 variables d'état `mobilePlayerSpace…` ne servaient qu'au mini-lecteur → déplacées dans `mini-player.js` (l'outil refuse une variable modifiable partagée par plusieurs sujets).
- Reste gros : `ensureGlobalTransportUi` (1 877 l., `transport-builder.js`) est une seule fonction ; la découper demande de toucher à son contenu (autre chantier).
- Défaut **antérieur** repéré (non causé par le lot D, identique en `audiofix430`) : dans Safari iPhone (simulateur, pas l'app installée), la pochette du grand lecteur recouvre le titre.

## 11/11/2026 — Sources JavaScript dans src/js (lot E, Claude, `audiofix432`) et npm run watch (lot F)
- `src/js/` : les 21 sources de `app.js` + `runtime/`, `audio-radio/`, `transport-ui/` (déplacés avec `git mv`). Restent dans `public/assets/js/` les seuls fichiers servis : `app.js`, `bibliotheque.js` (chargé à la demande), `sphragis.js`, `scripts.admin.js`. Les sources ne sont plus publiées en ligne.
- Adaptés : `app-entry.js`, Vite (`legacyDir`), ESLint/Prettier (`src/js/**`), audit (syntaxe sur src/js aussi), `bump-version.js` (versions lues et montées dans src/js), `verify-public-boundary.js` (`src` autorisé), 22 tests, README.
- `app.js` : même code octet pour octet avant/après le déplacement (seule l'empreinte d'en-tête change).
- Outil privé de Codex `_private/tools/sync-itunes-r2-catalog.js` (copie `…avant-src-20261111`) : écrit `scripts.js` / `catalog-fallback.js` dans `src/js` (`INFRA_SOURCE_JS_ROOT` possible) puis reconstruit `app.js` avec le Vite du projet (avant : il ne reconstruisait pas, l'audit aurait bloqué). **À signaler à Codex.**
- Lot F : `npm run watch` (Vite `--watch`) — essayé : reconstruit à chaque enregistrement, reste actif, résultat identique à `npm run build`.

## 11/11/2026 — Grand lecteur : pochette sur le titre dans Safari iPhone (Claude, `audiofix433`)
- Mesuré dans Safari iOS (simulateur, copie du site avec script de mesure) : panneau = hauteur visible (714 px, sans défilement), ligne de la pochette écrasée à 275 px pour une pochette de 338 px → titre recouvert. Chrome et le WebKit de Playwright gardent 338 px et font défiler (pas reproduit dans les captures automatiques).
- Correction (`styles.css`, @media max-width 640px) : `.now-playing-cover-wrap { min-height: min(84vw, 390px); }` = sa largeur. Safari : ligne 338 px, titre à 424 px (comme Chrome), le panneau défile. Géométrie validée inchangée là où elle était bonne (24 écrans identiques au pixel).

## 11/11/2026 — Pile d'écrans, lot Nav-1 (Claude, `audiofix434`, « Oui, code-la » d'INFRA, maquette V7)
- Cause du clignotement au retour d'un album : l'accueil gardé passait à `retained` = `opacity: 0` + coupé à un écran → WebKit libérait les pochettes et les repeignait. Maintenant (`styles.css`) : `retained` reste peint sous la fiche (`z-index: -1`, hauteur libre), figé à sa position à l'écran (`spa-renderer.js`, `transform` mesurée avant le changement).
- `bibliotheque.js` : bord gauche qui suit le doigt, accueil dessous qui s'éclaircit (lâcher au-delà d'un tiers ou geste vif = retour ; la page sortie est retirée sans « covering ») ; une seule règle « retour » Échap / Alt+← / Cmd+[ (grand lecteur → fiche → recherche) ; onglet actif touché = haut ; « / » = recherche.
- Tests : `tools/visual/navigation.spec.js` (9 tests de comportement). Vérifié dans l'app installée (simulateur iPhone 17, iOS 26.2, port 8792) : vidéo du retour par le bouton (fondu, toutes les pochettes présentes, même position) et 3 retours par le bord (fiche qui suit le doigt, accueil peint dessous).
- Non reproduit : un premier essai du bord n'a rien fait dans une app restée ouverte depuis avant la nouvelle version ; après relance, 3 essais sur 3 réussis (sonde temporaire : le geste est bien reçu). À surveiller sur iPhone réel.
- Reste (lot Nav-2) : pile pour toutes les pages (playlist → album depuis le grand lecteur → retour à la playlist) + vignettes préparées au repos.

## 11/11/2026 — Accueil : blanc sous les onglets réduit (Claude, `audiofix435`, « Réduis » d'INFRA)
- Mesuré (375 px) : 43 px entre le bas des onglets et le titre de la 1re section (marge de section 12 + marge du titre 18 + 13 de centrage sur le bouton « Tout voir » de 44 px). Ramené à 16 px (`styles.css` : marge 0, haut du titre 3 px) dans les vues Accueil, Albums, Playlists ; « Tout voir » reste sur l'axe du titre.
- Règle écrite **sans** `body.home-screen` : sinon l'accueil gardé sous une fiche perdait la règle et descendait de 27 px (attrapé par le test de navigation « accueil peint sous l'album, à sa place »).
- 9 captures de référence mises à jour (accueil, accueil défilé, onglet Albums × 3 appareils) ; vérifié dans l'app installée du simulateur.

## 11/11/2026 — Pile d'écrans pour toutes les fiches + vignettes au repos (lot Nav-2, Claude, `audiofix436`, « Oui, lance Nav-2 » d'INFRA)
- Avant : un seul écran gardé (`spaState.liveHomeRoute`, l'accueil) ; ouvrir une fiche depuis une autre fiche faisait `replaceChildren` → l'accueil gardé était aussi effacé.
- `spa-renderer.js` : pile `spaState.routeStack` (5 écrans au plus : l'affiché + 4 gardés ; au-delà, le plus ancien est libéré). `capturePageRoute` garde une fiche album/playlist quittée pour une autre (titre, défilement, images à l'écran, liste de titres `audioState.ui`). Le retour réaffiche l'écran gardé correspondant (et libère ceux au-dessus s'il remonte de plusieurs niveaux). Une navigation hors fiches vide la pile.
- **Ordre des couches** : l'écran affiché est le PREMIER du document (`insertBefore`), les écrans gardés suivent du plus récent au plus ancien, leur ordre d'affichage est donné par `z-index` (-1, -2…). Raison : le code des fiches lit `document.querySelector(".tracks")` ; avec la fiche gardée devant, il préparait la mauvaise fiche (trouvé par le test : bouton retour resté « ← Accueil »).
- Bouton retour au nom de l'écran du dessous (« ‹ INFRA ☾ », « ‹ D 2.0141 »), sinon « ‹ Bibliothèque » (maquette V7) : `data-back-label` / `data-back-href` posés par `spa-renderer.js`, lus par `album-player-ui.js` et `page-init.js` (retour = `history.back()`).
- Fiche réaffichée : `resumeLiveHomeRoute` remet seulement lecteur, favoris, titre en cours (pas de nouvelle initialisation). Geste du bord : l'écran dessous = 1re couche gardée.
- Vignettes de l'accueil préparées au repos (`home-catalog.js`) : une à une, de haut en bas ; pause pendant un démarrage de titre, une reprise après coupure ou un changement de page (`isAudioBusyForIdleWork`, `cover-warmup.js`), **mais pas pendant une lecture normale** (sinon jamais faites : la musique joue presque toujours). Safari iPhone sans `requestIdleCallback` : 150 ms entre deux vignettes.
- Tests : 5 nouveaux tests Nav-2 (`navigation.spec.js`) ; 2 anciens tests de forme du code adaptés (`test-audiofix337-spa.js`, `test-audiofix402-fluidity.js` : `appendChild` → `insertBefore`, même garantie).
- Vérifié dans l'app installée (simulateur) : playlist → lecture DURGA → grand lecteur → nom de l'album → album (bouton « ‹ INFRA ☾ », DURGA marqué) → bord gauche → playlist (même place, DURGA marqué) → bord gauche → accueil ; la musique n'a pas coupé.

## 11/11/2026 — Glisser entre les onglets (maquette V8, Claude, `audiofix439`, « Oui, code-le » d'INFRA)
- `bibliotheque.js` : sur la bibliothèque, glisser ← = onglet suivant (Accueil → Albums → Playlists → Titres → Favoris), → = précédent. Le contenu (`main`) suit le doigt ; lâcher au-delà d'un quart de l'écran ou geste vif = changer, sinon retour ; élastique au premier et au dernier onglet. Pas depuis une zone qui défile de côté (rangée des playlists, tri, onglets), ni à moins de 24 px du bord gauche, ni recherche ou grand lecteur ouverts. Le toucher qui suit un glisser est avalé (écouteur `click` sur `window`, en capture, avant le gestionnaire de liens de `page-init.js`).
- Glisser une pochette n'ouvre plus l'album (il changeait l'onglet, conflit) : `home-catalog.js` ne branche plus le geste sauf `albumCoverSwipeOpens: true` (code gardé, ses tests aussi) ; sonde de démarrage de `index.html` : `ALBUM_COVER_SWIPE_OPENS = false`. Toucher une pochette l'ouvre toujours.
- Rangée d'onglets au bout : plus de fondu à droite (`.bib-tabs-row.at-end`, `styles.css`) — « Favoris » n'est plus coupé.
- **Défaut trouvé dans le simulateur et corrigé** : arriver sur Favoris par un glisser donnait une page blanche. Favoris change l'adresse (`#favoris`) et Safari reconstruit la page depuis une copie de l'écran, prise pendant l'animation (transparente, décalée). Le contenu est maintenant remis en place avant de changer d'onglet ; sans arrivée animée si la page a été reconstruite. Ne se voyait pas dans Chromium (test ajouté quand même).
- Tests : 3 tests V8 (`navigation.spec.js`) + 1 dans `test-home-album-swipe.js` (geste des pochettes débranché par défaut).

## 12/11/2026 — Fiche ouverte depuis une fiche : arrivée par la droite (V7 point 2, Claude, `audiofix441`)
- `spa-renderer.js` : la fiche arrive par la droite, celle du dessous recule de 28 % et s'assombrit (0,78) ; le retour fait l'inverse ; geste du bord : la fiche du dessous revient avec le doigt (`bibliotheque.js`). Rien si « Réduire les animations ». Préparation de la fiche (`initPage`) attendue jusqu'à la fin de l'arrivée. Copies de page (snapshot) nettoyées des styles d'animation.
- Tests : 3 tests V7-2. **Non vérifié** : dans le simulateur, l'arrivée n'était pas visible avant le dernier correctif (attente de `initPage`) ; correctif publié sans nouvel essai, à la demande d'INFRA (crédits).

## 12/11/2026 — Maquette V9 ordinateur proposée (Claude, lecture seule sur le code)
- Demande d'INFRA : playlists de l'accueil qui défilent de côté (on perd le défilement), liste des titres avec ▶ sur le numéro, grand lecteur sans animation fréquentielle avec lecture et commandes remontées.
- Maquette : `DOCS/maquettes/MAQUETTE_BIBLIOTHEQUE_V9_ORDINATEUR_20261112.html`, détail et mesures dans `DOCS/maquettes/MAQUETTE_V9_20261112.md`. Constat mesuré sur le site : `.playlists-grid` est une boîte qui défile (`overflow: auto` + aimantation) alors que tout tient ; commandes du grand lecteur 53 px sous la pochette.
- État : **proposée**, site non modifié, rien commité.

## 12/11/2026 — Maquettes V10 → V19 de la bibliothèque (Claude, code du site inchangé)
- Décisions et retours d'INFRA : `DOCS/IDEES_INFRA_20261112.md` ; déroulé : `DOCS/POINT_V9_20261112.md` ; PWA : `DOCS/PWA_SUPPORTS_20261112.md`.
- Référence pour le code : **V19, validée par INFRA le 12/11** (« la 19, elle est validée »). V18 refusée.

## 12/11/2026 — Maquette V19, lot 1 (1re partie) : titres de section et mise en page ordinateur (Claude, `audiofix442`)
- Titres de section de l'accueil (Playlists, Albums, Favoris, Clips, Applications) : toute la ligne est le bouton (`.bib-headbtn`, bouton invisible étendu sur la ligne ; `<h2>` laissé tel quel pour l'éditeur), plus de « Tout voir », « Voir les 32 », « Masquer » ; « Vos favoris » → « Favoris » ; ligne gardée à 44 px.
- En-têtes d'onglet sans redire le nombre de l'onglet : Albums « 291 titres · 14 h 54 », Playlists « 234 titres · 12 h 02 » (secondes exactes de `data/playlists.json`), Titres « 14 h 54 ».
- Ordinateur (≥ 960 px) : marge 40, pleine largeur (plus de plafond 1440), logo au milieu ; 5 albums par rangée, 6 dès 1500 px (12 sur l'accueil) ; playlists de l'accueil en rangée fixe de 4 (plus de boîte qui défile) ; fiches album / playlist alignées sur 40 (retour à 20 du haut, pochette à 64, comme la maquette).
- Vérifié : mesures au navigateur (1440, 1920, 375) ; 12 captures de référence mises à jour après contrôle (téléphone : seul le texte retiré change).

## 12/11/2026 — Maquette V19, lot 1 (2e partie) : lignes de titres (Claude, `audiofix443`)
- Onglet Titres et recherche (`bibliotheque.js`, `trackRow`) : ordinateur = n° · pochette · titre · album · durée · cœur ; au survol le n° devient ▶ (❚❚ rouge sur le titre en cours), ligne teintée ; onde rouge à la place du n° du titre en cours ; cliquer sur le titre en cours = pause / reprise ; cœur au survol, toujours visible s'il est plein. Téléphone : pochette (onde dessus si en cours), titre / album, durée, cœur. Mesuré : mêmes colonnes que la maquette au pixel (1440 : 40 / 84 / 138 / 802 / 1316 ; 375 : 16 / 72 / 284,5 / cœur 315).
- `favorites-ui.js` : `InfraHomeFavorites` gagne `pathOf`, `has`, `current`, `playing` (lecture seule, aucun changement du moteur audio). Les classes « en cours » suivent les événements `play` / `pause` des balises audio (écoutés à la descente).
- Fiches album / playlist (ordinateur, souris) : n° → ▶ au survol (❚❚ sur le titre en cours) ; cœur vide caché hors survol.
- Piège évité : une variable locale `favApi` du gestionnaire de clics masquait la nouvelle fonction (« favApi is not a function ») → fonction renommée `libFavApi`.

## 12/11/2026 — Maquette V19, lot 1 (3e partie) : grand lecteur ordinateur (Claude, `audiofix444`)
- Ordinateur (≥ 981 px, seuil du lecteur du site) : plus d'animation fréquentielle ; titre, album, barre, temps et commandes forment un bloc (`.now-playing-side`, ajouté au gabarit de `transport-builder.js`, neutre sur téléphone : `display: contents`) centré sur la pochette. Mesuré = maquette au pixel : pochette 101–659 / 153–711, bloc 287–577, trait de barre 409, temps 427, commandes 476–577 (722 / 857 / 992 / 1158 / 1293).
- « À suivre » dans la même page (`now-playing.js`, `placeNowPlayingQueueSheet`) : sur ordinateur, la file est rangée dans le panneau qui défile, sous la pochette (titre « À SUIVRE » à 799) ; le bouton « À suivre » y descend (point + gras quand on y est), un 2e clic remonte ; barre du haut (←, cœur, « À suivre ») collée en haut avec fond flou une fois défilée ; plus de cadre ni de traits. Remise à sa place (fenêtre) en fermant le lecteur ; téléphone inchangé.
- Pièges : la pochette (débordement masqué) comptait pour 0 dans la rangée de grille quand la place manquait → rangées `max-content` ; zone collante comptée avec la marge intérieure du panneau (45) → `top: -45px` ; cœur en `position: fixed` faux car le panneau garde une transformation → position calculée au défilement.
- Reste différent de la maquette : l'en-tête de la file n'affiche pas « 3 titres · 8 min » (le site affiche le nombre dans le bouton).

## 12/11/2026 — Maquette V19, lot 2 : gestes (Claude, `audiofix445`)
- Glisser d'onglet au doigt (`bibliotheque.js`) : réglages Android de la maquette V14 (zone morte 16 px, geste 2:1, moitié d'écran ou ≥ 25 px à ≥ 500 px/s, vitesse des 80 dernières ms au lever du doigt — doigt resté immobile = vitesse nulle), lancé (≥ 2 500 px/s, ≥ 120 px) jusqu'au premier / dernier onglet ; capté sur toute la page sauf onglets, lecteur et bord gauche (`body.home-screen { touch-action: pan-y pinch-zoom }`) ; une rangée qui défile de côté garde son geste.
- Changement d'onglet comme le retour (V19) : copie de l'écran quitté (`.bib-snap`) qui part au-dessus, nouvel onglet déjà dessous, décalé de 28 % et assombri (0,78), jamais transparent ; 0,26 s.
- Point rouge unique (`.bib-tabdot`) qui glisse depuis l'onglet quitté et suit le geste.
- Trackpad deux doigts (`wheel`) : ← / → onglets, → retour d'album / playlist (même dessin que le bord gauche, aussi sans écran gardé dessous), grand lecteur fermé vers le bas (page du lecteur en haut) ou vers la droite ; élan absorbé tant qu'il décroît ; lancé jusqu'au bout. Souris : rien. `overscroll-behavior-x: none` : pas de « page précédente » de Chrome.
- Pièges : rangée d'onglets devenue `position: relative` → calcul de défilement de l'onglet visible faussé de 16 px (attrapé par les captures) → positions par rectangles, arrondies comme avant ; compteur « Playlists » doublé par la copie d'écran → copie exclue.
- Vérifié : trackpad simulé (1 geste, 2 enchaînés, retour, petit, vertical, lancés), doigt simulé (lent, moitié, vif, diagonale, lancés), retour d'album et fermeture du lecteur au trackpad, **Safari iPhone (simulateur)** : glisser → Albums, rangée de playlists qui défile sans changer d'onglet, lancé → Favoris (contenu visible), lancé inverse → Accueil. Tests : `npm test`, 59 captures identiques, nouveau test « lancé ». **Non vérifié** : vrai trackpad, Safari Mac (son propre retour à deux doigts), vrai Android.

## 2026-11-13 — Barre de lecture du grand lecteur sur ordinateur (audiofix446)
- Signalé par INFRA : en plein écran sur ordinateur, pas de barre visible, impossible d'avancer ou de reculer.
- Cause prouvée : depuis le lot 1 (`audiofix444`), le conteneur `.now-playing-progress-wrap` est un bloc ; la barre
  est un `<button>` (inline-block) qui se réduisait à 0 px de large (mesuré : 0 × 34 à 1440 px). Téléphone non touché.
- Correction : `.now-playing-side .now-playing-progress { display: block; width: 100%; }` ; écart barre → temps
  remis à 16 px comme la maquette V19 (`margin-top` −7 → −2, le −7 compensait l'ancien vide).
- Vérifié : test `grand lecteur : la barre de lecture a toute la largeur du bloc` (rouge avant, vert après, 3 appareils),
  clic à 75 % → 121 s / 160, glisser au quart → 41 s ; écarts identiques à V19 (37 / 16, ▶ à 526) ; capture
  de référence « grand-lecteur » ordinateur refaite (seul changement : la barre visible, bloc remis au centre).

## 2026-11-13 — Géométrie au pixel (maquette V20, audiofix447)
- Demande d'INFRA : « vérifie la géométrie de chaque chose dans chacun des supports… il faut que ce soit propre ».
- Mesure automatique (`DOCS/maquettes/sources_V17/audit-geometrie.js`, privé) : bords dessinés presque alignés (0,6 – 12 px)
  et axes d'une même rangée. Rapport : `DOCS/GEOMETRIE_V19_20261113.md` (local).
- Corrigé (téléphone et ordinateur) : tri / grille-liste (4 px avant le bord), loupe (2,4 px trop bas ; 3,6 px avant le
  bord sur téléphone), cœurs des lignes (3,2 px), croix du bandeau « écran d'accueil » (4,5 px), « ‹ Bibliothèque »
  (5,7 px), « Partager » (5,9 px), numéros des fiches (centrés → à gauche, 11,7 px), commandes du grand lecteur à
  écarts égaux (113/127/118/108 → 115,3 partout en lecture ; ⏮ ⏭ ▶ recentrés dans leurs boutons).
- Piège : un décalage par `position: relative` a sorti le cœur des fiches de sa position absolue (lignes 54 → 64 px,
  vu dans les captures) → décalages faits avec la propriété `translate`, qui ne touche ni la mise en page ni les
  `transform` existants.
- Vérifié : plus aucun écart à 1440 et 375 px (site local), Safari iPhone (simulateur) ; 19 captures de référence refaites
  après contrôle des zones changées ; `npm test`, 62 tests visuels verts.
- Suite (audiofix448) : cœurs des listes de la bibliothèque sur téléphone 11,85 px avant le bord (la ligne ne déborde
  pas comme sur ordinateur) ; vu sur Chrome Android (émulateur), passé au travers de la 1re mesure (fenêtre 12 px, élargie
  à 16). Décalage 15,05 px sur téléphone, 3,2 px sur ordinateur. Vérifié : Chrome Android (émulateur Android 15),
  Safari iPhone (simulateur) et ordinateur 1440 px : plus aucun écart (hors faux positifs : liens masqués pour les
  moteurs de recherche, onglets qui défilent, fin naturelle d'un titre).

## 2026-11-13 — QR rond, carte verre fumé, installation discrète (audiofix449, Claude)

- Demande d'INFRA : QR rond, yeux qui s'intègrent mieux ; validé le 13/11 : **yeux en cercles pointillés** + **carte
  verre fumé** (maquette `DOCS/maquettes/MAQUETTE_PARTAGE_INSTALL_DEF_20261113.html`, locale).
- QR (`src/js/share-qr.js`) : la matrice vient toujours de qr-creator (correction H), lue sur un rendu brut ; le code
  reste au centre, 2 modules vides autour, puis des pastilles décoratives (tirage fixe) remplissent le disque rouge ;
  repères = 20 pastilles en cercle + pupille pleine. Lu par le lecteur QR de macOS (CIDetector) sur capture du site,
  même réduit à 200 px. Le test `test-share-qr-ui.js` vérifie ce dessin au lieu de l'ancienne marge de 4 modules.
- Carte : noir 48 %, flou 28 px ; logo officiel recoloré au chargement (noir → blanc, point rouge identique) ;
  voile derrière 40 %. Géométrie mesurée : marges haut/bas 32,3 / 32,7 px, icônes→rond 29,3, rond→logo 29,5,
  croix et copier à 34,3 px des bords (copier décalé de −1,2 px), tout centré.
- Installation (`src/js/pwa-install.js`), choix d'INFRA : plus de bandeau automatique ni d'entrée dans la carte de partage.
  Petit pictogramme gris en haut à droite de l'accueil pendant les **deux premières visites** (une visite = une session),
  retiré dès la troisième et une fois installé. Un geste : fenêtre du navigateur (`beforeinstallprompt`, Chrome/Edge/
  Android), sinon le petit bandeau existant avec les étapes, seulement à la demande. Mac Safari : Fichier › Ajouter au
  Dock. Pictogramme centré sur la hauteur du logo, bord droit aligné sur la loupe (téléphone).
- Vérifié : `npm test` (24 contrôles), 62 tests visuels (8 références refaites : bandeau retiré, pictogramme ajouté),
  site local 1024 et 375 px. Non vérifié : iPhone réel, vraie fenêtre d'installation Chrome (simulée par événement).

## 13/11 — Carte de partage : elle reste affichée, on la quitte par la croix

Demande d'INFRA : « quand je reste appuyé, il faut qu'elle reste affichée ; on la quitte en allant sur la croix ».

- `src/js/share-qr.js` : la carte (`<dialog id="infraShareDialog">`) ne se ferme plus par le fond. Les écouteurs
  `pointerdown` / `pointerup` / `pointercancel` / `click` posés sur le fond sont retirés, et `closedby="any"` devient
  `closedby="closerequest"` (plus de fermeture « légère » du navigateur).
- Garde sur le doigt qui ouvre (`openingPointerId`, libérée 600 ms après le relâchement) : l'appui long fait apparaître
  la carte sous le doigt, et le relâchement tombe souvent pile sur la croix. Tant que c'est le même doigt, l'événement
  est avalé — relâcher ne ferme jamais, même après un appui de 3 secondes.
- Échap reste (convention clavier sur ordinateur). La croix reste le seul geste de fermeture au doigt.
- Vérifié (navigateur, 375×812, gestes simulés) : ouverture par appui long ; reste ouverte au relâchement sur la croix,
  à l'appui sur le fond, au glissement, après un appui de 3 s ; se ferme par la croix et par Échap. `npm test` vert.
  Non vérifié : iPhone réel.

## 13/11 — Carte de partage : verre selon le thème, et un vrai QR

Demande d'INFRA : « la carte, mets-la vraiment transparente — le verre fumé déteint avec le blanc
derrière ; fumé quand c'est noir, pas fumé sinon » et « le QR ne donne pas le lien, je veux un vrai
QR code ».

**Ce que le QR avait de faux.** Le lien encodé était bon (vérifié sur le site en ligne : le décodeur
du navigateur lit `https://infra-180.github.io/infra./`). Ce qui n'allait pas, c'est la lisibilité
par un appareil photo : repères des coins dessinés en cercles de pastilles (pas la forme normalisée
que cherche un lecteur), marge de silence de 2 modules seulement, et 37 modules (correction H) dans
un carré inscrit dans le disque, soit 4,9 px par module à l'écran.

- `src/js/share-qr.js` : repères normalisés (carré plein 7 modules, anneau rouge 5, centre 3,
  coins très légèrement arrondis), marge de silence portée à 4 modules sans décor, correction
  d'erreur M (29 modules au lieu de 37), pastilles un peu plus grosses (0,46 au lieu de 0,42).
  Le décor de pastilles reste au-delà de la marge, le disque rouge et le logo ne changent pas.
- Mesures (décodeur du navigateur, image dégradée exprès) : avant, lisible jusqu'à un flou de 2 et
  une réduction à 120 px ; après, flou 3 et réduction à 70 px. Soit environ 1,7× de marge en plus.

**Verre selon le thème.** `isDarkTheme()` lit l'encre du thème (`--ink`) : encre claire = fond
sombre. La carte reçoit `data-glass="fume"` ou `"clair"`.

- `public/assets/css/styles.css` : `[data-glass="clair"]` → verre blanc très transparent
  (`rgba(255,255,255,0.34)`), bordure et ombre encre, voile derrière allégé (`rgba(17,17,17,0.16)`
  au lieu du noir à 40 %). Le fumé d'origine reste pour les thèmes sombres.
- Le logo suit : version blanche sur le fumé, logo d'origine (noir, point rouge) sur le clair —
  avant, le logo blanc disparaissait sur un verre clair.
- Vérifié : thème blanc et thème bleu-fluo, écran 375×812, QR relu à chaque fois. `npm test` vert
  (`tools/test-share-qr-ui.js` mis à jour : il gardait l'ancien dessin validé). Non vérifié :
  iPhone réel, lecture par l'appareil photo.

## 13/11 — Carte de partage : rond gardé, QR lisible, verre système, fermeture hors du cadre

Trois retours d'INFRA dans la foulée : « ça ne s'est pas actualisé sur le site », « clair/sombre,
c'était le système, pas le thème », « on doit pouvoir quitter en appuyant hors du cadre », puis
« je veux que le QR reste rond, et même l'intérieur rond ».

- **Pas actualisé** : rien n'avait été publié (travail non commité), et la version des fichiers
  n'avait pas bougé — sans `npm run bump`, l'iPhone garde l'ancien `app.js` par le Service Worker.
  Versions montées : `audiofix450-20261113`, `infra-shell-20261113-audio450`,
  `bibliotheque-v39-20261113`.
- **Verre** : `isDarkTheme()` lit désormais `prefers-color-scheme` (mode clair/sombre du système) et
  non plus l'encre du thème du site.
- **Fermeture** : la croix, un appui hors du cadre et Échap ferment. Ne ferment pas : le relâchement
  de l'appui long (garde `openingPointerId`, même si le doigt retombe sur la croix) et un glissement
  sur le fond (`backdropDragUntil` avale aussi le clic qui suit le glissement).
- **QR rond gardé**, dedans compris. Ce qui le rendait illisible n'était pas la forme mais la taille
  des modules et les repères : correction H (37 modules) et repères en cercles de pastilles. Depuis :
  correction M (29 modules), **repères en cercles pleins** (noir 7 modules, rouge 5, noir 3) — la
  taille normalisée, en rond —, marge de silence de 2 modules, disque élargi (292 → 320 px, 299 sur
  un écran de 375), pastilles un peu plus grosses. Le décor de pastilles autour du code reste.
- Mesures (décodeur du navigateur sur image dégradée, lien du site) : avant, lu jusqu'à un flou de 2
  et réduit à 120 px ; après, flou 3 et réduit à 70 px. Le carré arrondi faisait un peu mieux
  (flou 4, 60 px) mais INFRA veut le rond : écart assumé.
- Vérifié : écran 375×812, mode clair et mode sombre du système, QR relu à chaque ouverture, les
  quatre gestes de fermeture. `npm test` vert. Non vérifié : lecture par l'appareil photo d'un
  vrai iPhone.

## 19/11/2026 — Section Samples (Claude)
- Maquette Samples v2 validée par INFRA (18/11). Onglet `samples` ajouté à `VIEWS` de `bibliotheque.js` ; rendu dans le panneau `.bib-panel` par `assets/js/samples.js`, chargé au premier besoin.
- Lecteur : iframe `youtube-nocookie` avec `enablejsapi`, pilotée par messages (`listening`, `loadVideoById`, `pauseVideo`) sans charger le script externe de YouTube. Fin d'un son → suivant ; erreur → suivant.
- Données publiques `data/samples.json` : titre, artiste, année, identifiant YouTube, `v: 1` pour une voix. Aucun chemin ni nom de fichier. Fabriqué hors dépôt (`INVENTAIRE_SAMPLES/_outils/`), seulement les liens connus ou « sûrs ».
- Les gestes de la bibliothèque (molette, glisser d'onglet, retour au bord) ignorent `.smp-sheet`.

## 19/11/2026 — Samples : deux sections et lecteur simple (Claude)
- INFRA ne trouvait pas le Mix (4e choix caché, la playlist s'ouvrait sur la vidéo YouTube entière) et le lecteur n'avait ni lecture/pause ni barre. Maquette « Samples et Mix » V1 validée.
- `samples.js` réécrit : sections Samples / Mix (choix retenu, `localStorage` `infra-samples`) ; « → morceau » retiré (le Mix le remplace) ; ordre BPM / aléatoire / morceaux retenu par écran ; lecteur avec titre de ce qu'on entend, barre sample | morceau (position lue dans les messages YouTube puis dans `<audio>`), lecture/pause, pictos sans rond.
- Styles injectés par `samples.js` (`#sx-style`) : `styles.css` est figé par empreinte et sa version n'a pas été changée (montée de version d'une autre session en cours, non commitée). Le service worker sert `samples.js` en « périmé puis rafraîchi » : la nouvelle version s'affiche au 2e chargement.
- Limite connue : iPhone ne laisse pas régler le volume d'un `<audio>` ni de YouTube depuis la page ; les fondus de 5 s y sont des coupures franches au même volume.

## 19/11/2026 — Mise à jour plus rapide du site (Claude)
- INFRA : « des fois ça met du temps ». Causes : (1) trois envois Samples sans `npm run bump` → le service worker ne change pas, `samples.js` servi « périmé puis rafraîchi » (2 rechargements) ; (2) vérification de mise à jour seulement au retour au premier plan ; (3) application seulement quand rien ne joue (règle du 08/11, gardée) ; (4) GitHub Pages ≈ 1 min par déploiement.
- Corrigé : vérification toutes les 2 min tant que la page est visible (`scripts.js`, seul `sw.js` est demandé) ; le lecteur des samples ouvert compte comme « occupé » (`theme-admin-pwa.js`, classe `smp-open`).
- **Règle : chaque envoi qui change un fichier public passe par `npm run bump`**, même un petit patch d'un seul script.

## 19/11/2026 — Samples : vraie durée, parties, samples à la suite, entrée pile et forte (Claude)
- INFRA : « me faire exactement commencer le sample… la musique, elle soit forte ». Ton morceau entre PILE à la
  seconde où le sample y apparaît (`at`), à plein volume, en 0,35 s (avant : 5 s plus tôt en fondu lent).
  Préparé muet 3 s avant, recalé, déclenché par minuterie. iPhone : coupe nette (volume bloqué).
- Données (`INVENTAIRE_SAMPLES/_outils`, hors dépôt) : `temps.py` v2 lit les clips de l'ARRANGEMENT (plus ceux
  des cases de session) et le passage réellement entendu de chacun ; passages réunis si < 2 s d'écart ;
  parties dans l'ordre d'écoute (3 au plus, 45 s au plus, 30 s chacun si plusieurs samples dans le morceau) ;
  `fort.py` mesure sur le morceau publié (12 s lues en flux, rien enregistré) le moment où le son devient fort
  quand l'entrée est en fondu → champ `go` (≥ 0,5 s de décalage) ; `publie.py` écrit `p` (parties) et `go`.
- Lecteur : en Mix, un « enchaînement » par morceau = ses samples triés par entrée, chacun en parties
  (`chainOf`, `segs`) ; saut dans la même vidéo par `seekTo`, autre sample par `loadVideoById` ; barre et
  légende par sample ; ton morceau entre à l'entrée du premier.
- Finition (audit de 5 agents, `DOCS/AUDIT_FINITION_20261119.md`, local) : lignes non sélectionnables dès le
  chargement (`track-actions.js`), menu sûr (fond, Échap, clavier), lien `#titre-N` qui amène au morceau,
  cache hors ligne de l'onglet Samples.

## 19/11/2026 — Synchro sans Musique, limites Cloudflare, partage d'Apple (Claude, audiofix466)

- Partage : dans la carte, le bouton du haut ouvre le partage d'Apple (`navigator.share` : Messages, AirDrop…)
  quand l'appareil le propose (iPhone, Safari Mac), sinon il copie le lien ; le lien du bas copie toujours.
  Aucun nouveau bouton ailleurs (INFRA : « le partage, mais pas partout »).
- Hors dépôt public (`_private/`, désormais avec un historique Git local sans remote) :
  - la synchro lit la bibliothèque et les pochettes par le framework Apple `iTunesLibrary`, sans ouvrir
    Musique (mêmes 303 pistes, mêmes playlists dans le même ordre, pochettes identiques à l'octet) ; l'ancien
    lecteur ne sert qu'en secours si Musique est déjà ouverte ;
  - la publication automatique ne pousse plus que son propre commit (sha exact), et attend si d'autres commits
    locaux le précèdent ;
  - Worker : limites par visiteur (musique 600/min, téléchargements 30/min, Sphragis 20/min, compteurs Cloudflare
    sans écriture KV) ; les sessions de télémétrie schéma 2-4 passent par le budget quotidien ; tableau de bord
    rafraîchi toutes les 5 min, onglet visible seulement.

## 19/11/2026 — « ⋯ » du grand lecteur, fondu entre deux samples (Claude, audiofix467)

- Grand lecteur : « ⋯ » à côté du cœur (téléphone : à droite du cœur ; ordinateur : juste avant le cœur, dans la
  barre du haut). Menu sombre : Télécharger le morceau · Aller vers le(s) sample(s) · Crédits · Partager… ·
  Copier le lien. « Aller vers » et « Crédits » seulement si le morceau a des samples (`samples.js` chargé à la
  demande, 2,5 s au plus). Crédits = samples utilisés, dans l'ordre où ils entrent (artiste — titre, année, voix),
  avec Retour. Code : `src/js/track-actions.js` (`showMenu` commun avec l'appui long / clic droit).
- Mix : fondu croisé d'1 s entre deux parties (deux samples, ou deux passages). La partie suivante se charge
  muette dans un 2e lecteur YouTube caché 4 s avant ; quand il répond, les deux lecteurs échangent leur rôle et le
  son passe de l'un à l'autre (puissance égale), l'image aussi. iPhone (volume bloqué) ou lecteur pas prêt : saut
  comme avant. Vérifié hors écran sur CANDANA (Milan Pilar → Michael Jackson).

## 19/11/2026 — Grande vérification par 6 agents, section Acapella, corrections (Claude, audiofix468)

- **Acapella** (INFRA : « une playlist acapella pour départager les deux ») : trois sections, Samples (299, sans
  aucune voix) · Acapella (123 voix seules) · Mix. Le bouton « voix » disparaît ; tri mémorisé par section.
- Samples / Mix : fermer pendant la préparation muette ou pendant la sortie de ton morceau l'arrête (avant, il
  continuait, parfois à plein volume) ; « pause » ne relance plus jamais la lecture (bouton bascule) ; la seconde
  de préparation (entrée − 3 s) n'est plus réappliquée après l'entrée (réseau lent : entrée 3 s trop tôt) ; un
  morceau qui finit avant la minute passe au sample suivant ; lecteur caché renommé `data-smp-alt` (collision
  avec le bouton Suivant), prêt seulement après chargement de la nouvelle vidéo, arrêté s'il ne sert pas.
- Menus : titres comparés sans casse (81 morceaux sans « Aller vers le sample » ni « Crédits ») ; numéro de
  morceau = position dans l'album (V-23π56 : STROMBOLI téléchargeait PANAREA) ; téléchargement vérifié avant de
  quitter la page (erreur, limite, hors ligne → petit message) ; clavier sans erreur après Crédits ; menu jamais
  ouvert sur un morceau qui a changé ; 1er toucher dans le menu après l'appui long accepté ; toucher le fond ne
  touche rien dessous ; glisser ou défiler derrière le menu bloqué ; Retour ferme menu et carte ; Échap sur la
  carte de partage ne quitte plus l'album.
- Hors ligne : les 33 pochettes gardées une fois, au calme (pas en économie de données) ; message « Hors ligne »
  quand un morceau ne peut pas se lancer. Mise à jour : si une lecture repart pendant l'activation, la page
  recharge dès que plus rien ne joue.
- Worker (a4e4b7f5) : musique 120 requêtes/min par adresse (mesuré : 10/min au plus en écoute), plage après la
  fin → 416, téléchargement protégé si R2 tombe, compteur de télémétrie par visiteur.
- Reste connu : publicités YouTube dans le Mix (non maîtrisable), données à revoir (CONTEMPLATION : entrée
  après la fin du morceau ; 3 samples sans temps).
- Mise en page (même lot) : ordinateur, le cœur et « ⋯ » se placent juste avant « À suivre » quelle que soit
  sa largeur (chevauchement dès 1680 px) ; de 981 à 1199 px, marges du grand lecteur réduites (commandes qui
  dépassaient à 1024) ; carte de partage : place du logo réservée (elle sautait à l'ouverture), plus de rond au
  survol du bouton du haut ; lecteur Samples : fondu à la fermeture ; grand lecteur sur téléphone : la page
  revient exactement à sa position à la fermeture ; service worker : un chargement audio interrompu ne lève
  plus d'erreur sur Safari.
- Non changé, à décider par INFRA : 1er Play d'un album ou d'une playlist à froid → Radio (notes
  contradictoires) ; lignes d'album de 94 px sur ordinateur (place réservée à la barre du morceau) ; colonne
  étroite des Favoris ; contrastes des gris (numéros, durées, onglets non choisis).

## 19/11/2026 · Samples : extraits sur R2 et lecteur Web Audio (Claude)

- Demande d'INFRA : pas de pub, lancement automatique, pas de vidéo affichée, de vraies transitions (iPhone compris). Choix validé : **extraits sur R2**, YouTube en secours.
- 446 passages (s0 − 4 s → s1 + 4 s) tirés des originaux locaux d'INFRA. AAC 256k, clé R2 `assets/music/streams/samples/<id>_<s0×10>-<s1×10>.m4a`, servis par la route `/audio/` existante du Worker (aucun changement de Worker).
- Fabrication locale et privée : `_private/samples-extraits/` (`build-extraits.js`, `covers2.js`, `upload-r2.sh`).
- `public/data/samples.json` passe en version 2 : `x` = liste `[fichier, début en temps YouTube, durée]` par passage, `c` = pochette `public/assets/samples/<y>.webp` (600 px).
  - **Attention** : `INVENTAIRE_SAMPLES/_outils/publie.py` refabrique ce fichier et effacerait `x` et `c`. Il faut l'adapter avant de le relancer.
- `samples.js` :
  - un seul `AudioContext` débloqué dans le geste (`audioSession.type = "playback"`) ;
  - extraits chargés par `fetch` + `decodeAudioData`, au plus 3 en mémoire, le suivant préchargé ;
  - fondu croisé à puissance égale : 2 s entre samples, 1 s entre passages, 0,35 s vers le morceau dans le Mix ;
  - pochette à la place de la vidéo ;
  - YouTube seulement si `x` manque ou si l'extrait ne se charge pas.
  - En Samples et Acapella, on entend le passage samplé, plus la vidéo depuis 0.
- Vérifié en headless (Chromium, WebKit) : démarrage au clic, fondus tracés, Mix vers le morceau, pause et reprise, secours YouTube sur 404. **Non vérifié sur un vrai iPhone.**

## 19/11/2026 · Lecteur Samples : lisibilité (v470, Claude)

- Onglets dans l'ordre **Samples · Mix · Acapella**.
- Sous la barre (Samples, Acapella) : « Passage 0:22 → 1:05 de l'original » (tous les passages s'il y en a plusieurs), puis un bouton « Entre à 0:00 dans MARJOLAINE › ». Ce bouton ferme le lecteur de samples et lance le morceau d'INFRA à l'entrée du sample (`at`), par `InfraLibraryPlayback.playPaths`.
- Clic sur un album en Samples ou Acapella : le lecteur s'ouvre **sans rien lancer** (`st.cued`). Le premier son est prêt, avec sa pochette ; Lecture ou un toucher dans la liste le lance. En Mix, l'enchaînement démarre toujours seul.
- Glisser vers le bas pour fermer, comme le grand lecteur : seulement quand le panneau est tout en haut, jamais depuis la barre ni les commandes ; fermeture au-delà de 110 px ou sur un geste rapide.
- Numéros, durées et comptes en noir (`var(--ink)`) au lieu du gris à 40 %, à la demande d'INFRA. Les titres de rubrique en capitales gardent leur gris.
- Vérifié en headless :
  - ordre des onglets ;
  - ouverture sans lecture, puis lecture ;
  - glisser (vrais événements tactiles, Chromium) ;
  - « Aller au morceau » (MARJOLAINE joue) ;
  - fondus et Mix inchangés.

## 19/11/2026 · Samples : démarrage immédiat, barres de défilement, NASCAR (v471, Claude)

- INFRA : « ça met énormément de temps à play, mets la même politique que la bibliothèque ». Cause prouvée : le lecteur téléchargeait et décodait tout l'extrait (≈ 1,7 Mo) avant le premier son, soit 8,6 s mesurées sur un réseau mobile lent simulé.
- Correction : le premier son est lu **pendant qu'il arrive**, comme la bibliothèque. On utilise un élément `<audio>` (CORS) branché dans Web Audio par `createMediaElementSource`, ce qui garde les fondus. Un petit lot de 3 lecteurs est déverrouillé dans le geste (son vide), pour l'iPhone.
- Le préchargement du son suivant attend 4 s, pour ne pas voler la bande passante au premier. Les sons suivants préchargés passent par les tampons, avec des fondus exacts.
- Mesuré sur le même réseau lent : le son part en environ 2 s, puis la lecture est fluide. Les fondus (Chromium, WebKit), le Mix et le secours YouTube sont inchangés.
- Plus de barre de défilement dans le lecteur Samples : on fait défiler sans barre.
- NASCAR (PBB) : le son venait bien du fichier des projets NASCAR (Bleach OST 2, « 20 - Torn Apart.flac », 2 min 44, référencé par les 6 versions du projet). Le lien YouTube pointait vers « Torn Apart - heavy metal » (4 min 27, autre version), remplacé par `6s-wjQ7hx_0` (CD 2006, 2 min 44).
  - 94 extraits viennent d'un fichier dont la durée diffère de la vidéo YouTube liée (liste `_private/samples-extraits/versions_differentes.json`). Le son reste celui des projets ; les liens YouTube de ces samples sont à revoir.

## 19/11/2026 · Télémétrie réparée (Worker 170036bc) et événements Samples (v472, Claude)

- Depuis le déploiement du Worker de ce matin (a4e4b7f5), chaque envoi `/log` plantait (1101), comme `/telemetry/status` et `/telemetry/budget`. Aucune session n'a été enregistrée de 06:03 à 20:10 UTC.
  - Cause : `callTelemetryBudget` appelait le Durable Object en RPC, car sur un vrai stub `typeof stub[method] === "function"` est toujours vrai. Or `TelemetryBudget` n'étend pas `DurableObject`.
  - Correctif : passer par `stub.fetch()` en premier. Si le budget est indisponible, la session est gardée au lieu de faire planter `/log`.
  - Vérifié : `/telemetry/status` répond 200, et une visite réelle est enregistrée (session4, audiofix470).
  - Les lots gardés dans IndexedDB par les téléphones (72 h, 4 au plus) devraient repartir à la prochaine visite. Ce n'est pas vérifié.
- Les événements `samples_*` étaient jetés par la page : ils n'étaient pas dans `RAW_EVENTS`. Sept d'entre eux sont maintenant envoyés seuls (`DIRECT_EVENTS`) : `samples_open`, `samples_section`, `samples_audio_slow` (avec `delta_ms`, aussi pour la lecture en flux), `samples_audio_fail`, `samples_unavailable`, `samples_goto`, `samples_swipe_close`.
- Piège noté : les tests du Worker simulent le stub avec de simples méthodes et n'ont pas vu le problème.
