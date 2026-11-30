# Agent terrain : état du site avant la refonte Samples / Mix (20/11/2026)

Lecture seule. Rien modifié, rien supprimé, rien commité. Seul fichier écrit : celui-ci.
Attention : `DOCS/LOTS/` est **suivi par Git** (donc public sur GitHub au prochain envoi). Ce rapport ne contient rien de privé.

## En bref

1. **Le site est en bonne santé** : audit complet vert (26 contrôles), lint vert, données Samples cohérentes (422 sons, 419 extraits, 0 pochette manquante).
2. **Aucun test ne couvre `samples.js`** (2 762 lignes, lecteur, Mix, moteur audio). C'est le premier risque avant la refonte.
3. **Pour les effets (reverb, écho, filtre)** : faisables sur les samples (ils passent par Web Audio), **pas sur ton morceau** (il passe par le lecteur du site, hors Web Audio ; sur iPhone même le volume est bloqué → coupe nette).
4. **Fondu de 10 s impossible tel quel** : les extraits n'ont que 4 s de marge de chaque côté.
5. **Documentation trop longue** : `REPRISE.md` = 28,9 Ko (7 fois la limite), `AGENTS.md` du dépôt = 5,3 Ko et périmé (version d'août, règle « pousser sans attendre » contraire à la méthode).
6. **6 événements de télémétrie Samples sont jetés** (non autorisés dans la liste blanche).

## 1. Tests lancés (prouvé)

- `npm test` **n'a pas été lancé** : son étape `pretest` fait un **build** (`vite build` réécrit `public/assets/js/app.js`), interdit ici. Lancé à la place, sans build :
  - `node tools/release-audit.js` → **code 0** : « Release audit passed for audiofix472-20261119 », 26 contrôles, `app.js` déjà à jour de ses sources, frontière publique OK.
  - eslint (même commande que `npm run lint`) → **code 0**.
  - `git status` identique avant / après (seuls les 3 fichiers des autres agents).
- Journaux : `/private/tmp/claude-501/-Users-infra-CODEX-APP-SITE-INFRA-/5b292120-7685-432d-ba11-3fff668ac2ea/scratchpad/test.log` et `lint.log` (temporaires).
- Couverture Samples : seul `tools/test-bibliotheque.js:25` vérifie que l'onglet « samples » existe. **Aucun test** de `samples.js` (tri, enchaînements, fondus, barre). `tools/check-data-schemas.js:98-112` ne contrôle que le titre d'album et l'identifiant YouTube (pas `s0`, `s1`, `at`, `x`, `p`, `tb`).

## 2. Données Samples (prouvé, calcul en lecture seule)

- `public/data/samples.json` v2 : 422 sons, 123 voix, 419 avec extrait R2, 419 avec pochette ; 0 pochette manquante, 0 pochette orpheline (387 fichiers, 15 Mo dans `public/assets/samples/`).
- **D4 toujours ouvert** :
  - IMPRESSION / CONTEMPLATION : entrée du sample à 152,7 s, morceau de 125 s → l'entrée tombe après la fin.
  - 3 sons sans aucun temps (exclus du Mix) : He 4.0026 / MARSELHA (Brian Eno – The Microsoft Sound), CERISES / Question avec réponse le zin (Remembrances…), PECHES / Soleil qui se leve (Laure).
- Marges des extraits : exemple Crystal Wave, `s0` 21,5 / extrait commence à 17,5 ; `s1` 65,2 / extrait finit à 69,2 → **4 s de chaque côté** (conforme au commentaire `samples.js:1977`).

## 3. Code Samples / Mix / Acapella

Fichier : `public/assets/js/samples.js` (chargé à la demande par `bibliotheque.js:568-588` et `src/js/track-actions.js:360-367`).

### 3a. Bugs probables

| # | Où | Quoi | Niveau |
|---|---|---|---|
| 1 | `samples.js:1781-1785`, `1762-1769` | `startTrack` ajoute un écouteur `playing` à chaque appel ; il n'est retiré qu'au prochain `playing`. Si le morceau ne démarre jamais (coupé avant), l'écouteur reste et peut recaler plus tard un autre morceau de la même phase. | supposé, rare |
| 2 | `samples.js:1211-1224` | « Aller au morceau » : même schéma, et l'écouteur `once` n'a **aucune garde** : si `playing` ne vient pas, le prochain morceau joué sera envoyé à la seconde `at`. | supposé, rare |
| 3 | `samples.js:2279-2284`, `2423-2425` | Un refus de lecture passager (autoplay iPhone, réseau) marque l'extrait `noX = true` **pour toute la session** → retour définitif à YouTube pour ce son. | prouvé (logique), effet iPhone non vérifié |
| 4 | `samples.js:2163-2184` | Le lot de lecteurs audio est « débloqué » pendant le geste pour 2 éléments ; un 3e créé plus tard (hors geste) peut être refusé sur iPhone → bug 3. | supposé |
| 5 | `samples.js:2203-2217`, `2275-2279` | Lecture en flux : `el.play()` part **tout de suite**, seul le volume attend l'instant prévu (`when`, jusqu'à 1,2 s d'avance). Le son entendu au début du fondu est donc décalé d'environ cette avance. Ne touche que le 1er son (les suivants sont préchargés). | supposé |
| 6 | `src/js/audio-telemetry.js:6-14` et `98-114` | `samples_part`, `samples_seek`, `samples_toggle`, `samples_sort`, `samples_mix_in`, `samples_jump` (envoyés en `samples.js:317, 1433, 1515, 1524, 1939, 2637`) ne sont **pas dans la liste blanche** → jamais reçus. On ne voit donc pas les transitions dans la télémétrie. | prouvé (code), envoi non observé |
| 7 | `samples.js:2620` | Chaque clic dans le lecteur appelle `ensureCtx()`, y compris la croix : relance l'horloge audio juste avant que `close()` la mette en veille (600 ms plus tard). Sans effet audible. | prouvé, mineur |

### 3b. Fuites (écouteurs, AudioContext, nœuds)

- **Pas de fuite prouvée.** Les écouteurs globaux (`message` 1532, `load` 1611, `play` 1656, `keydown` 1674, `click` 2651) sont posés une seule fois (garde `window.InfraSamples`, ligne 18). Le lecteur est construit une fois (`buildSheet`, 700).
- Un seul AudioContext, mis en veille à la fermeture (`close`, 925-931), jamais fermé : choix voulu.
- Voix tampon : le gain est déconnecté à la fin (2313-2315) ; la source ne l'est pas (ramassée seule, sans conséquence).
- Voix en flux : `release` (2218-2229) déconnecte gain et source ; au plus 3 éléments `Audio` gardés (2167).
- Écouteur `ended` du lecteur du site posé une seule fois (drapeau `__smpEnded`, 1771).
- Seule accumulation possible : les écouteurs `playing` (bugs 1 et 2).

### 3c. Code mort ou doublons (prouvé)

- `st.album` écrit (877), jamais lu.
- `pref.voix` lu et enregistré (66-68), jamais utilisé ailleurs (reste de l'ancienne version).
- CSS injecté en double : `.sx-word` (498 et 504), fond de `.smp-sheet.sx-fs.on` (511 et 512).
- Commentaire en double (1056-1057) ; en-tête (3) dit « deux sections » alors qu'il y en a trois.
- `public/assets/css/styles.css:6170-6256` : **18 classes `.smp-*` plus utilisées** par aucun script (`smp-mix`, `smp-mixbtn`, `smp-red`, `smp-bridge`, `smp-bt`, `smp-card`, `smp-ctr`, `smp-dot`, `smp-from`, `smp-full`, `smp-now`, `smp-prog`, `smp-scroll`, `smp-switch`, `smp-tools`, `smp-top`, `smp-video`, `smp-x`) : restes de l'ancien lecteur.

### 3d. Points fragiles pour les transitions avec effets (T6, T7)

1. **Pas de bus commun** : chaque voix va droit à la sortie (`g.connect(c.destination)`, lignes 2217 et 2295). Pour une reverb ou un écho, il faut un nœud intermédiaire (bus + envoi « effet » par voix).
2. **Ton morceau n'est pas dans Web Audio** : il est joué par le lecteur du site (`InfraLibraryPlayback.playPaths`, 1733/1781), son volume est changé par `el.volume` (1807-1813). Sur iPhone `canFade()` (1828-1841) renvoie faux → **coupe nette** (1920-1923). Donc :
   - effet sur la **sortie du sample** (traîne de reverb, écho, filtre qui se ferme) : **faisable**, y compris iPhone ;
   - effet ou fondu sur **ton morceau** : impossible sans brancher le lecteur du site dans Web Audio, ce qui touche au lecteur principal (règle « ne pas modifier audio » d'`AGENTS.md`, risque sur la lecture écran verrouillé, besoin de CORS). **À ne pas faire sans décision d'INFRA.**
3. **Durées en dur** : `OVERLAP` 2 s, `XF` 0,35 s, `SEGXF` 1 s, `SMPXF` 2 s, `TRACK` 60 s (48-53, 1983). Les options « 10 s / 5 s / aucune » demandent d'en faire des réglages.
4. **Marge des extraits = 4 s** : un fondu centré de 10 s demande 5 s de chaque côté → soit refaire les extraits avec ≥ 6 s de marge, soit commencer le fondu dans le sample lui-même. 5 s passe (2,5 s de chaque côté).
5. **Logique de transition éparpillée** dans au moins 7 endroits : `play` avec fondu (956-977), `mixIn` (1884-1940), `mixOut` (1942-1954), `nextSeg` (300-338), `swapToNext` (816-856), `engAuto` (2479-2498), `engTick` (2500-2545). Ajouter des effets « au choix » ou « aléatoire » proprement suppose d'abord **une seule fonction de transition**.
6. **Repli YouTube** (3 sons sans extrait, ou extrait en échec) : aucun effet possible (iframe) ; coupe ou fondu de volume seulement.
7. **Pause de la musique du site** par clic simulé sur le bouton (`pauseMusic`, 1635-1641, sélecteur `.global-transport.is-playing [data-transport-toggle]`) : dépend du HTML du lecteur principal.
8. **Lecture à l'arrière-plan** : transitions programmées par un minuteur de 100 ms (906, 2500) avec 1,2 s d'avance ; onglet caché = minuteurs ralentis. Le repli existe (`engEnded`, 2465) mais sans fondu.

### 3e. Points fragiles pour la barre de pictos (T2, T3)

- Les onglets sont du texte (610-620) ; clic géré en 2654-2661 ; valeurs `samples` / `mix` / `voix`. Remplacement simple, mais il faudra un `aria-label` et un `title` par picto (sinon plus aucun nom lisible).
- `role="tablist"` sans `aria-controls` ni flèches clavier.
- Couleurs en dur (`rgba(17,17,17,…)`, 484-500) au lieu des couleurs du thème : à vérifier avec les thèmes « blanc » / « rouge-fluo » de `styles.css:41-60` (non vérifié à l'écran).
- **Pas de menu ⋯ dans le lecteur Samples** : celui du grand lecteur (`src/js/track-actions.js:202-221`, `openMenu` / `showMenu`) est interne, non exporté → à exposer ou à copier pour T6.
- Le lecteur redessine toute la liste « À suivre » (jusqu'à 420 lignes avec image) à chaque son (`paint`, 1101-1146) : à surveiller si la page Mix devient plus riche.

## 4. Documentation

### Tailles (prouvé, `wc -c`)

| Fichier | Taille | Limite 4 Ko |
|---|---|---|
| `DOCS/LOTS/REPRISE.md` | 28 917 o | **dépasse ×7** (modifié par un autre agent en ce moment) |
| `AGENTS.md` (dépôt) | 5 341 o | **dépasse** |
| `../AGENTS.md` (conteneur) | 1 442 o | OK |
| `DOCS/IMPLEMENTATION_NOTES.md` | 228 501 o | (pas de limite, mais suivi par Git, donc public) |
| `_private/state/ÉTAT.md` | 69 960 o | lu « au début » selon `AGENTS.md` |

### Incohérences et infos périmées (prouvé)

- `AGENTS.md` (dépôt) :
  - « Version : 2026-08-02 », base `audiofix381`, « 31 albums, 283 pistes » → aujourd'hui `audiofix472`, 33 albums, 303 titres.
  - « Après chaque patch : commit et push automatique », « Ne pas attendre une validation » → **contraire** à `PREFERENCES.md` (« rien avant go », « rien sur GitHub sans demande ») et à la leçon du 19/11 (« commiter après le oui »).
  - « Un seul `<audio>` » → `samples.js:2168` crée jusqu'à 3 éléments `Audio` (choix v471, non reporté dans la règle).
  - Demande de lire `ÉTAT.md` (70 Ko) au début ; la méthode commune dit `REPRISE.md` d'abord.
- `../AGENTS.md` (conteneur) : cite `SITE_backup/`, `COULEUR/`, `ICONE/`, `INFRA. - MUSIC/`… → **aucun n'existe** dans `SITE_INFRA./` ni `SITE/` (les sauvegardes sont dans `BACKUPS/`).
- `REPRISE.md` : « Statut général » (fin de fichier) parle encore de la maquette QR du 13/11 ; en-tête `date: 2026-11-13` ; ligne 47 « fondu à puissance égale 5 s » alors que le code fait 0,35 s à l'entrée et 2 s à la sortie.
- `DOCS/IMPLEMENTATION_NOTES.md:1995` : « aucun nom de fichier » dans `samples.json` → il y en a maintenant (`x`, noms d'extraits, sans rien de privé).
- `DOCS/CURRENT_ARCHITECTURE.md` et `README.md` : ne mentionnent ni `samples.js` ni le moteur audio des extraits.
- `DOCS/RAPPORT.md` (7 août, `audiofix388`), `DOCS/MAINTENANCE_PLAN.md` (24 août), `DOCS/TELEMETRY_AND_UX_PLAN_2026-08-07.md` : périmés, et suivis par Git (publics).
- Les maquettes (`DOCS/maquettes/`, 30 Mo) sont **ignorées par Git** : leur seule copie de secours est `BACKUPS/SITE_20261119_*.zip` (vérifié : `MAQUETTE_SAMPLES_MIX_V1` y est).

## 5. Arborescence

- Propre dans l'ensemble. Pas de doublon de `samples.js` ; `public/` sans fichier mort repéré côté Samples.
- `_private/tools/` : 3 copies de sauvegarde (`report-audio-telemetry.js.avant-src-20261111`, `sync-itunes-r2-catalog.js.avant-src-20261111`, `sync-itunes-r2-catalog.js.avant-vite-20261110`) ; `_private/` a son propre Git local, donc Git sert déjà d'archive.
- `_private/.DS_Store` (ignoré par Git, sans gravité).
- `DOCS/` : 5 `SOURCES_*`, 4 `PLAN_*`, 4 `AUDIT_*` locaux (ignorés par Git), plus `POINT_V9`, `GEOMETRIE_V19`, `BIBLIOTHEQUE_V3` suivis : documents de travail anciens, pas rangés dans `DOCS/LOTS/`.
- Maquettes : **aucune suppression proposée** (V23, V24 et Samples-Mix V1 validées ; les autres sont l'historique).
- Hors dépôt : `INVENTAIRE_SAMPLES/_outils/__pycache__/` (cache Python).
- Non vérifié : outils de `tools/` utilisés une seule fois (`check-live-site.js` est appelé par le workflow de déploiement, à garder).

## 6. À faire, classé

### Urgent (avant de coder la refonte)

| Chemin | Action proposée |
|---|---|
| `tools/test-samples.js` (nouveau) + `tools/release-audit.js` | Test de base de `samples.js` dans un faux navigateur : tri BPM / aléatoire, `chainOf`, `locate`, `xToT`/`tToX`, choix des fondus. Sans lui, la refonte avance à l'aveugle. |
| `src/js/audio-telemetry.js:6-14`, `98-114` | Ajouter `samples_mix_in`, `samples_part`, `samples_jump`, `samples_seek`, `samples_toggle`, `samples_sort` (à garder compacts) pour voir les transitions. |
| `public/assets/js/samples.js` (transitions) | Regrouper les 7 chemins de transition en une seule fonction avant d'ajouter durées et effets ; ajouter un bus Web Audio (`eng.bus`) entre les voix et la sortie. |
| Question à INFRA | Les options « 10 s / 5 s / aucune » s'appliquent à quelle transition : sample → sample, morceau → sample, sample → morceau (aujourd'hui 0,35 s voulu « pile et fort ») ? Et effets sur ton morceau = toucher au lecteur principal : oui / non ? |
| `INVENTAIRE_SAMPLES/_outils/` (hors dépôt) | Si 10 s est retenu : refaire les extraits avec ≥ 6 s de marge (aujourd'hui 4 s). |
| `DOCS/LOTS/REPRISE.md` | Ramener à ≤ 4 Ko (quand l'autre agent a fini) ; déplacer l'historique 13-19/11 vers `IMPLEMENTATION_NOTES.md` ou un `SAVOIR_*`. |
| `AGENTS.md` (dépôt) | Ramener à ≤ 4 Ko ; mettre à jour la base (v472, 33 albums) ; remplacer « push automatique » par « commit et envoi après le oui d'INFRA » ; noter l'exception « lecteurs audio des extraits Samples ». |

### Utile

| Chemin | Action proposée |
|---|---|
| `samples.js:1762-1785`, `1211-1224` | Retirer l'écouteur `playing` aussi par minuterie ou au changement de phase (bugs 1-2). |
| `samples.js:2279-2284`, `2423-2425` | Ne marquer `noX` que sur une vraie erreur (404, décodage), pas sur un refus de lecture passager ; réessayer une fois. |
| `samples.js:2167`, `2184` | Débloquer 3 lecteurs au geste (pas 2), ou plafonner à 2. |
| `tools/check-data-schemas.js:98-112` | Contrôler aussi `s1 > s0`, `at` < durée du morceau, `x` de même longueur que `p`, `tb` numérique. |
| `INVENTAIRE_SAMPLES` → `public/data/samples.json` | Corriger CONTEMPLATION et les 3 sons sans temps (D4). |
| `src/js/track-actions.js:202-221` | Exposer le menu ⋯ (ex. `window.InfraTrackActions.showMenu`) pour le réutiliser dans le lecteur Mix (T6). |
| `samples.js:483-500` | Passer les couleurs de la barre de sections sur les variables du thème avant d'y mettre des pictos. |
| `DOCS/CURRENT_ARCHITECTURE.md` | Ajouter un court paragraphe : `samples.js`, extraits R2, moteur Web Audio, repli YouTube. |
| `DOCS/IMPLEMENTATION_NOTES.md:1995` | Corriger « aucun nom de fichier ». |
| `../AGENTS.md` (conteneur) | Remplacer `SITE_backup/` et les dossiers absents par `BACKUPS/` et `INVENTAIRE_SAMPLES/`. |

### Ménage (après accord, rien d'urgent)

| Source → destination | Action |
|---|---|
| `public/assets/css/styles.css:6170-6256` | Retirer les 18 classes `.smp-*` mortes (demande un `npm run bump`, `styles.css` est figé par empreinte). |
| `public/assets/js/samples.js:877`, `56-68`, `498/504`, `511/512`, `1056`, `3` | Retirer `st.album`, `pref.voix`, CSS et commentaires en double ; corriger « deux sections ». |
| `DOCS/RAPPORT.md`, `DOCS/MAINTENANCE_PLAN.md`, `DOCS/TELEMETRY_AND_UX_PLAN_2026-08-07.md` | Périmés (août) : les supprimer (Git les garde) ou les mettre à jour. À valider par INFRA. |
| `DOCS/POINT_V9_20261112.md`, `DOCS/GEOMETRIE_V19_20261113.md`, `DOCS/BIBLIOTHEQUE_V3_20261108.md` | Fusionner dans `IMPLEMENTATION_NOTES.md` ou un `SAVOIR_BIBLIOTHEQUE.md`, puis supprimer. |
| `DOCS/SOURCES_2026110*.md`, `DOCS/PLAN_*.md`, `DOCS/AUDIT_*.md` (locaux) → `DOCS/archives/` (nouveau, ignoré par Git) | Ranger hors de la racine de `DOCS/`. |
| `_private/tools/*.avant-*` (3 fichiers) | Supprimer : `_private/` a son Git local. |
| `_private/.DS_Store`, `INVENTAIRE_SAMPLES/_outils/__pycache__/` | Supprimer (caches). |
| `DOCS/maquettes/` | **Ne rien supprimer.** Garder la sauvegarde zip à jour, car ces maquettes ne sont pas dans Git. |

## Non vérifié

- Comportement réel sur iPhone (fondus, lecteurs débloqués, arrière-plan).
- Affichage des onglets Samples avec les thèmes de couleur autres que le blanc.
- Réception effective des 6 événements filtrés côté Worker (déduit de la liste blanche du code).
