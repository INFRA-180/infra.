# F1 + F2 + F3 faits (28/11/2026, Claude, agent MOTEUR 1)

Branche : `worktree-agent-a29dceeaaf0bc59ae` (worktree `.claude/worktrees/agent-a29dceeaaf0bc59ae`), partie de `codex/beta-site` à eccc57a (489). Rien poussé, aucun bump, aucun Worker, aucun son joué. `npm test` vert (code 0, « Release audit passed »).
(Écrit dans le worktree : l'agent isolé ne peut pas écrire dans le dépôt principal. Ce fichier n'est pas commité.)

## En bref
- **Son** : limiteur en sortie ; volume égal prêt (lit `data/samples-mix.json`, absent = comme avant) ; reverb identique à chaque écoute ; écho et reverb coupés à la pause et à la fermeture ; plus de clic aux fondus (cancelAndHoldAtTime) ; glisser dans ton morceau sans déclic.
- **iPhone** : `resume()` gardé (1,5 s), Mix en pause si le contexte ne repart pas (une touche relance), contexte recréé au geste suivant ; Media Session du Mix (titre, pochette, boutons, position), rendue au site à la fermeture. **Non vérifié sur iPhone.**
- **Écran** : la page et la barre passent quand on entend le nouveau son ; barre jamais figée ; plus de recul en fin de liste ; « Fin du Mix · rejouer ».
- **Silence au 1er glisser (C1) : vrai silence, cause trouvée** : après une réouverture, le contexte repart (resume en cours) et le 1er son était programmé sur l'heure murale (`performance.now`) au lieu de l'horloge audio → départ en retard de plusieurs secondes ; et il attendait le téléchargement complet (flux refusé hors « running »). Corrigé (horloge audio partout, flux permis pendant la reprise, silence compté depuis l'ouverture). Prouvé en lecture ; à confirmer au journal.

## Commits (dans l'ordre)
1. `9d3313e` F1 : limiteur, volume égal, reverb fixe, effets coupés à la pause.
2. `803bdab` F1 : contexte audio gardé, Media Session du Mix, glisser sans déclic (+ horloge audio, bug 13).
3. `b101eb2` F2 : écran calé sur l'oreille, fin de liste dite (+ bugs 17, 18).
4. `d4eee1c` F3 : journal lisible (plafond, mode, réglages, passages enrichis).
5. `3076847` bugs 10 et 11.

## Les 24 bugs de `2_BUGS_CODE.md`
| # | Statut | Détail |
|---|---|---|
| 1 | reporté (agent 2, F5) | fondu asymétrique = transitions |
| 2 | fait (moteur) / données à faire | gain par voix `g` / `tg` (dB, bornés −12/+6), nœud de niveau avant le filtre (les effets le suivent). `public/data/samples-mix.json` n'existe pas encore : mesure ffmpeg des 501 extraits à faire (exemple de test : `tools/fixtures/samples-mix.example.json`). Chargé quand le moteur Mix sert (sections Mix et Samples) |
| 3 | fait | DynamicsCompressor −1 dB, ratio 20, attaque 3 ms, relâche 100 ms ; retour reverb gardé à 0,8 (son inchangé, le limiteur rattrape) |
| 4 | reporté (agent 2, F6) | calage des tempos |
| 5 | fait | écran gardé (`view`) jusqu'au milieu du passage (sample → sample, morceau → sample, parties) ; un geste le ramène tout de suite |
| 6 | fait | la barre suit le sample qui sort (`duo.outV`) jusqu'à l'instant T |
| 7 | fait | la barre suit la voix qui s'éteint (`duo.endV`) ; « Fin du Mix · rejouer » (bouton, rejoue du début) |
| 8 | fait | envois coupés en 40 ms + bus des retours d'effets fermé en 50 ms à la pause |
| 9 | fait | même coupure à la fermeture, avant `suspend()` |
| 10 | fait | `eng.gen++` à l'entrée de ton morceau (trackIn, jumpToTrack) |
| 11 | fait | à 8 s sans son : tampon décodé au lieu d'un fondu dans le vide (sauf ton morceau sans extrait) |
| 12 | fait | baisse 40 ms → recherche → remontée au « seeked » (1,5 s au plus) |
| 13 | fait | recalage seulement si > 1 s avant l'entrée, ou écart > 1,5 s |
| 14 | reporté | tâches de l'horloge audio qui attendraient son retour : touche le cœur de l'horloge (risque de blocage) ; à décider sur télémétrie iPhone |
| 15 | fait | garde de `resume()` : contexte toujours arrêté (page visible) → pause du Mix |
| 16 | reporté | arrêt mural d'une voix en flux pendant un contexte gelé : rare, à mesurer d'abord |
| 17 | fait | pause pendant le fondu de fin = fin du Mix |
| 18 | fait | `evFlush()` à la pause |
| 19 | reporté (données) | extrait PHI trop court : à recouper |
| 20 | reporté (agent 2, F5) | même correctif que le n° 1 |
| 21 | rien à faire | comportement normal |
| 22 | reporté (agent 2) | « Auto » remplacera « Hasard » |
| 23 | fait | convolveur branché seulement pendant un passage Reverb, débranché 3 s après |
| 24 | fait (non vérifié iPhone) | Media Session posée par le lecteur Samples/Mix ; reposée au retour sur la page et toutes les 5 s (le site repose la sienne) ; à la fermeture : infos du site restaurées, boutons renvoyés à son lecteur (`data-transport-*`), il repose ses commandes au morceau suivant. Rien dans app.js |

## Télémétrie (`1_TELEMETRIE.md`)
| Défaut | Statut |
|---|---|
| C1 silence 1,5-4,7 s | **vrai silence**, cause corrigée (voir En bref) ; `eng.lastEnd` = instant d'ouverture |
| C4 faux `samples_lock` | fait : toute reprise lancée par nous pose `ownSuspend` (avec garde, jamais bloqué) |
| J1 plafond 48 | fait (`src/js/audio-telemetry.js`, app.js reconstruit) : passages, entrées, réglages, échecs gardés en priorité (36 places au plus) ; `samples_seek` 1 par 2 s |
| J2 mode « album » | fait : `track()` pose le mode de la section (mix / samples / voix) |
| J3 `samples_mix_opt` vide | fait : doublon de la page Mix supprimé (champs `dur`/`reset` jetés), « reset » avec `opt` / `choice` / `fx` |
| J4 `samples_pass` pauvre | fait : `n`, `choice` (effet choisi), `bpm_gap` |
| J5 | rien côté site (Worker) |
| J6 saut « suivant » propre | reporté (la cause `skip` / `prev` de `samples_pass` suffit pour l'instant) |
| nouveaux | `samples_lock` cause `resume_stuck` (contexte bloqué) et `ctx_new` (contexte recréé) |

Champs utilisés : seulement ceux déjà gardés par le Worker.

## Autres points F1
- `latencyHint: "playback"` avec repli sans option (supposé sans risque ; à vérifier sur iPhone).
- Relance du contexte aussi au toucher n'importe où (lecteur ouvert) et à `pageshow`.
- « Fondu » reste l'effet par défaut ; entrée sample → morceau inchangée (0,35 s).
- Pour l'agent 2 : `mixInfo(sample)` rend la fiche brute de `samples-mix.json` (`sg`, `tgd`, `out`) ; `levelOf(item, sg)` le niveau d'une voix ; `holdView(snapView(), t)` garde l'écran jusqu'à t.

## Tests ajoutés (`tools/test-samples.js`)
Volume égal (exemple, bornes, valeur fausse, version inconnue) ; faux Web Audio : latencyHint, limiteur branché, bus d'effets, horloge audio contexte suspendu, garde de `resume()` (ownSuspend libéré, blocage noté, recréation au geste seulement), cancelAndHoldAtTime et repli ; Media Session (boutons du Mix puis rendus) ; plafond du journal ; mode et choix notés.

## Non vérifié
Ce qui s'entend ou s'affiche n'est vérifié qu'en lecture et en tests Node (aucun navigateur, aucun son) : écran gardé (F2) sans test automatique (il faut le lecteur ouvert). À essayer par INFRA sur iPhone : écran verrouillé (Media Session), retour d'arrière-plan, passages, fin de liste ; puis relire `samples_pass` / `samples_lock` au journal.
