# 1 · Télémétrie réelle du Mix (agent 1, lecture seule, 28/11/2026 ~17 h 40)

Source : export du Worker (277 événements, 28 sessions, du 21/11 21 h 27 au 28/11 17 h 38, heure de Paris). `/telemetry/sessions` et `/telemetry/incidents` : **vides**. Identifiants de session abrégés (4 derniers caractères).

## Synthèse

- **Presque aucune donnée sur 488-489** : un seul vrai passage d'écoute Mix est journalisé (session « android », 27/11 23 h 33, 4 min). **Aucune session iPhone depuis le 27/11 13 h 08** (avant la 488). L'essai iPhone de la 488/489 n'a pas encore eu lieu (ou n'est pas remonté). Prouvé.
- Ce qu'on voit quand même : un **silence mesuré de 1,5 à 4,7 s** au premier glisser après chaque ouverture d'album (6 fois sur 6), une **entrée du morceau en retard (0,54 s), non préparée**, des **faux « verrouillages »** à chaque ouverture, et un journal qui **perd des événements** (23 sur 71).
- Sur iPhone (479-487) : ton morceau mettait **1,1 à 2,3 s** à démarrer à chaque entrée (lecteur du site, pas préchargé). La 489 (extrait R2 « tx ») est faite pour ça, mais **pas encore mesurée**.

## 1. Sessions par version (Samples / Mix)

| Version | Appareil | Quand (Paris) | Durée | Contenu utile |
|---|---|---|---|---|
| 473 | Mac | 21/11 21 h 27 | 10 min | Mix : 5 entrées de morceau, 9 événements perdus |
| 475 | Mac | 23/11 06 h 43 | 13 min | 2 entrées de morceau |
| 479 | iPhone (PWA) | 25/11 18 h 14-18 h 20 | 5 min | Mix : 5 entrées, sauts répétés |
| 479 | Mac | 27/11 07 h 48 | 4 min | Mix écouté en entier (2 passages morceau → sample) |
| 479 / 487 | iPhone | 27/11 12 h 37 et 13 h 06-13 h 08 | 2 min | Mix : 4 entrées, puis mise à jour 479 → 487 pendant l'usage |
| **488** | « android » (Chrome mobile) | **27/11 23 h 33** | 4 min | **14 `samples_pass`**, 1 entrée de morceau, 23 événements perdus |
| 489 | Mac | 28/11 17 h 38 | 2 s | rien (ouverture/fermeture) |

Supposé : la session « android » n'est pas INFRA sur son iPhone (INFRA = iPhone + Mac). Possiblement un essai d'agent en émulation mobile ou un autre visiteur : rythme très régulier (ouvrir → glisser 1-2 s après → glisser → fermer, 5 albums en 80 s). **À confirmer avec INFRA** avant d'en tirer des conclusions d'écoute.

## 2. Les 14 `samples_pass` (488, 27/11 23 h 34-23 h 36)

| Type | Nb | late_ms | gap_ms | pre | buf | Remarque |
|---|---|---|---|---|---|---|
| first (ouverture) | 5 | 0 à 27 | 0 | false ×4, true ×1 | buf | ctx « suspended » 1 fois |
| seek (1er glisser après ouverture) | 6 | 25 à 92 | **1 479 à 4 679** | true ×5, false ×1 | buf ×5, stream ×1 | **silence mesuré à chaque fois** |
| seek (glisser suivant, même album) | 2 | 31 | 0 | true | buf | normal |
| in (sample → ton morceau) | 1 | **539** | 0 | **false** | **stream** | `samples_mix_in` pre=false, juste après un glisser |
| smp / seg / out (effets du Mix) | **0** | — | — | — | — | aucun `samples_mix_fx` : aucun effet joué |

Constats :
- **C1 · Silence au premier glisser après ouverture** — prouvé dans la mesure (6/6). Le `gap_ms` vaut à peu près « temps depuis l'ouverture + 0,4 à 1,7 s », comme si le premier son de l'album n'était **jamais compté comme audible** : `eng.lastEnd` reste celui de la fermeture précédente (l'horloge audio est gelée par `ctx.suspend()` dans `close()`, puis repart). Les glissers suivants : 0. **Supposé** : soit le premier son de l'album est vraiment muet (contexte qui repart après le départ prévu), soit c'est la mesure (`passLog` → `othersAudible` / `gainAt` ne voit pas la voix « first »). Les deux sont à trancher par un essai instrumenté.
- **C2 · Entrée de ton morceau non préparée** — prouvé (1/1) : `samples_mix_in` pre=false, puis passage `in` par flux avec 0,54 s de retard. Il survient dans la même seconde qu'un glisser : glisser près de la fin du sample déclenche `mixIn` sans que `trackReady` / la préparation (`preroll`, `duo.prepped`) aient eu le temps. Version 488 : pas encore d'extrait « tx » (489 le corrige peut-être, non vérifié).
- **C3 · Aucun effet de transition entendu dans la seule session 488** — prouvé : zéro passage smp/seg/out, zéro `samples_mix_fx`. On ne sait donc **rien** encore de Reverb, Écho, Filtre, Hasard en conditions réelles. Le seul `samples_mix_fx` existant (479, Mac, 27/11) ne garde ni l'effet choisi ni l'option.
- **C4 · Faux « verrouillage »** — prouvé (5/5 ouvertures) : `samples_lock` cause=ctx, ctx=running à chaque ouverture d'album. C'est la reprise du contexte que `close()` a lui-même suspendu (`onstatechange` dans `ensureCtx` ; `eng.ownSuspend` n'est pas posé pour ce suspend-là). Bruit qui ressemble à une coupure iPhone.

## 3. Défauts du journal (empêchent de voir les bugs)

| # | Défaut | Preuve | Code |
|---|---|---|---|
| J1 | Plafond 48 événements/session : 23 perdus en 488 (les plus anciens, dont le début d'écoute), 9 en 473 | `_session_dropped_events` | `capSessionEvents` (`src/js/audio-telemetry.js`, garde les derniers) + `samples_lock`/`samples_seek` qui le remplissent |
| J2 | Le champ `mode` (mix / samples) des `samples_seek` / `samples_toggle` est écrasé : partout « album » | export | pont `InfraTrackEvent` (app.js) ou `getPlaybackMode` |
| J3 | `samples_mix_opt` (choix d'effet / de durée) sans valeur à l'export : on ignore quels effets INFRA choisit | 473 : 2 événements vides | liste des champs gardés (client + Worker) : `opt`, `choice`, `fx`, `dur` |
| J4 | `samples_pass` n'a ni numéro de passage, ni effet choisi (`picked`), ni BPM, ni sens (vers sample / vers morceau) | export | `passLog` (samples.js ~l. 3036) |
| J5 | `samples_mix_fx` sans `fx` visible en 479 (champ non gardé avant le Worker du 27/11) | export | Worker |
| J6 | Aucun événement de saut « suivant » propre au Mix (`samples_jump`, `samples_goto` jamais vus) ; `skip`/`prev` n'existent qu'en `cause` de `samples_pass` | export | `step`, `play` |

## 4. Avant la 488 : ce que vivait INFRA (iPhone et Mac)

| Constat | Détail | Statut |
|---|---|---|
| Entrée de ton morceau lente sur iPhone | 9 entrées : 1,1 à 2,3 s avant le son (lecteur du site, `prepared:false`, jamais préchargé) ; Mac : 0,1 à 0,5 s | prouvé |
| `samples_mix_in` ≈ 2,9 s après la demande du morceau | constant (2,9-3,7 s), iPhone et Mac | prouvé ; conforme au réglage « T bis 3 » (supposé) |
| Mise à jour du site pendant l'écoute | 27/11 13 h 07 iPhone : session 479 coupée, 487 repart, mini-lecteur « session_missing » | prouvé (rechargement) ; gêne non vérifiée |
| Sortie de l'app en pleine lecture | 27/11 13 h 08 iPhone : `background_window` pagehide 5 s après l'entrée d'IMHOTEP, son en cours | prouvé ; voulu ou non : inconnu |
| Retour d'arrière-plan | 1 seul (Mac, 27/11, 0,1 s caché), sans saut ni arrêt | prouvé |
| Erreurs | aucune `script_error`, `samples_audio_fail`, `samples_audio_slow`, `samples_resync`, `stalled` | prouvé (sur un petit volume) |

## 5. Comment INFRA utilise le Mix (iPhone + Mac, 473-487)

| Habitude | Mesure | Statut |
|---|---|---|
| Durée d'écoute de ton morceau (iPhone) | 7 à 55 s avant de passer (ex. 25/11 : 56 s, 8 s, 27 s ; 27/11 : 29 s, 7 s) | prouvé |
| Durée d'écoute (Mac) | laisse jouer la minute entière (2 passages morceau → sample à 63 s) | prouvé |
| Glisser dans la barre | très fréquent : 3-4 glissers en rafale dans le même son (25/11 18 h 18 : 4 en 6 s) | prouvé |
| Pause / reprise | 1 à 3 par session, souvent juste avant de fermer | prouvé |
| Effets choisis | **inconnu** (champ perdu, J3) ; aucune trace d'un effet autre que Fondu | non vérifié |
| Durée en mesures choisie | **inconnue** (J3) | non vérifié |

Supposé : sur iPhone, INFRA « feuillette » (saute vite, glisse beaucoup) ; la transition la plus entendue est donc **le glisser et le saut** (fondus courts 0,06-0,3 s), bien plus que les effets du Mix.

## 6. Liste priorisée (bug → fonction visée)

| Prio | Bug / défaut | Statut | Fonction(s) |
|---|---|---|---|
| 1 | Faire faire à INFRA un essai iPhone de la 489 (aucune donnée réelle 488-489 sur iPhone) | prouvé (manque) | — |
| 2 | Silence 1,5-4,7 s au 1er glisser après ouverture d'album (vrai ou mesure faussée) | prouvé (mesure), cause supposée | `passLog`/`othersAudible`/`gainAt`, `engStart` (départ « first »), `close()` (`ctx.suspend`), `eng.lastEnd` dans `fadeOutVoice` |
| 3 | Entrée de ton morceau non préparée après un glisser près de la fin du sample (+0,54 s, flux) | prouvé 1/1 | `mixIn`, `trackReady`, `preroll`, `seekTo` (ne relance pas la préparation), `trackSeg`/`txOf` (vérifier en 489) |
| 4 | Plafond 48 : le journal perd le début des écoutes | prouvé | `capSessionEvents` ; réduire le bruit (`samples_lock` ctx après notre propre suspend, rafales `samples_seek`) |
| 5 | Faux `samples_lock` à chaque ouverture | prouvé | `close()` : poser `eng.ownSuspend` autour de `ctx.suspend()` ; `onstatechange` de `ensureCtx` |
| 6 | Choix d'effet et de durée invisibles (`samples_mix_opt`, `mode`) | prouvé | champs gardés client/Worker, `InfraTrackEvent` |
| 7 | Enrichir `samples_pass` (effet choisi `picked`, n° de passage, BPM écart) pour juger Reverb/Écho/Filtre/Hasard | proposé | `passLog`, `planOf` |
| 8 | Entrée lente du morceau sur iPhone (1,1-2,3 s) — à re-mesurer en 489 | prouvé avant 488 | `startTrack`, `trackSeg`, `engPreload` |
