# F5 + F6 faits (28/11/2026, Claude, agent MOTEUR 2)

Branche `mix-f5` (worktree `.claude/worktrees/agent-ad5fd483e822becdf`), partie de `eadfd67`. Trois commits locaux, rien poussé, aucun bump, aucun Worker, aucun son joué. `npm test` vert (code 0, « Release audit passed for audiofix490-20261128 »). Ce fichier n'est pas commité.

## En bref
- **Auto par défaut.** Il choisit la transition selon le tempo, la sûreté des grilles et le moment fort `go`. Fondu, Reverb, Écho et Filtre restent au choix dans ⋯. « Hasard » a rejoint Auto, « Basses » est devenu Filtre. Les anciens réglages enregistrés sur l'appareil sont relus.
- **Sample → ton morceau a une vraie transition**, calée sur le 1er temps. Elle remplace l'entrée nette de 0,35 s. Si un effet est choisi à la main, il s'applique aux deux passages (sample → morceau et morceau → sample), comme INFRA l'a précisé.
- **Tempos proches (≤ 6 %)** : la vitesse de lecture du son qui entre est légèrement calée pendant le passage, puis revient doucement à 1.
- **Fin douce partout** (retour d'INFRA « faut pas que ce soit aussi brut ») :
  - les sons qui sortent s'éteignent en puissance égale jusqu'à −12 dB, puis jusqu'à −60 dB en rampe exponentielle (40 dB/s au plus, au moins 1,2 s) ;
  - les queues d'écho et de nappe s'éteignent sur 2 mesures ;
  - les filtres reviennent au neutre en rampe ;
  - rien n'est débranché avant −60 dB.
- **Comparer sample ↔ morceau** : les deux sens prennent maintenant 0,3 s, sans effet. Avant, le retour au sample prenait 2 s. Le saut tombe au même endroit musical.
- **Clic droit / appui long sur la barre du Mix** :
  - sur le nom de ton morceau → Crédits ;
  - sur le nom du sample → écouter l'original (Spotify, Apple Music, YouTube).

## Commits
1. `d097c97` : Auto, transitions calées dans les deux sens, fin douce, vitesse calée (F5, F6, tests).
2. `ea6d1ed` : comparer sample ↔ morceau en 0,3 s, au même endroit musical.
3. `8171411` : clic droit sur la barre → crédits ou original (V20).

## Les transitions et quand Auto les choisit
Toutes sont calées sur le 1er temps quand la grille est sûre (confiance ≥ 0,5). La durée suit le réglage « 2 · 4 mesures » au tempo du son qui sort, avec 12 s au plus. Avec « Aucune », c'est une coupe.

| Transition (`fx`) | Ce qu'on entend | Auto la choisit quand |
|---|---|---|
| `blend`, fondu calé + échange des basses | Le son qui entre monte une mesure avant, sans ses basses. Au 1er temps, les basses passent de l'un à l'autre en un temps. Le son qui sort porte la durée choisie. Vitesse calée. | Tempos mixables (rapport 1, 2, ½, 3/2 ou 2/3, à 6 % près) et les deux grilles sûres |
| `filter`, balayage de filtre | Un passe-bas se ferme sur le son qui sort, un passe-haut s'ouvre sur celui qui entre. | Mêmes conditions, quand le passage d'avant était déjà un `blend` |
| `roll`, boucle qui roule + montée | Le dernier temps est bouclé (1 → ½ → ¼ → ⅛ de temps), un passe-haut monte, un bruit filtré monte de 200 Hz à 9 kHz. Puis un demi-temps de silence, et ton morceau tombe sur `go`. | Vers ton morceau seulement, quand `go` arrive au moins une mesure après `at` (il y a un moment fort) et que le sample est un tampon |
| `echo`, écho de sortie calé | L'envoi monte sur le dernier temps. Le son est coupé sur le temps, puis il reste 2 ou 4 répétitions d'un temps (retour 0,6, passe-haut 400 Hz, passe-bas 5 kHz). L'entrée est nette, et la queue s'éteint en 2 mesures. | Écart de tempo moyen (de 6 à 12 %), ou tempo mixable mais grille peu sûre |
| `brake`, freinage | La vitesse tombe à 0,06 en 1 ou 2 temps, avec un passe-bas qui descend, puis entrée nette. | Grand écart (au-delà de 12 %), sample en tampon |
| `wash`, reverb en nappe puis coupure | Le son se noie dans une réverb de 4,5 s sur une mesure. La nappe reste seule 1 ou 2 temps, puis l'entrée est nette et la nappe s'éteint en 2 mesures. | Tempo inconnu, ou à la place d'un écho ou d'un freinage déjà joué |
| `fade`, `reverb` | Fondu et reverb d'avant, devenus asymétriques et calés. | Au choix seulement (ou `fade` en dernier recours si le tempo est inconnu et que `wash` vient d'être joué) |

Auto ne joue jamais deux fois de suite la même transition quand une autre convient. Un sample lu en flux (sans tampon) n'a ni boucle ni freinage : Auto passe alors à l'écho.

Sur les 254 vrais cas (passage sample → ton morceau), Auto choisit : écho 76, fondu calé 59, boucle 64, freinage 55.

## Bugs de `2_BUGS_CODE.md` confiés à cet agent
| # | Statut | Détail |
|---|---|---|
| 1 | fait | Le son qui sort porte la durée choisie : les 4 mesures sont vraiment jouées. Le son qui entre monte sur sa vraie marge et atteint son début pile au 1er temps. |
| 4 | fait | Tempos calés : vitesse ≤ 6 % pendant les fondus, sinon transition sans rythme (écho, nappe, freinage, boucle). |
| 20 | reporté | Les jointures entre parties d'un même sample gardent le fondu d'avant (1 s, ou sans couture). Les parties se suivent dans le même son, et le calage n'y apporte pas encore assez pour le risque pris. |
| 22 | fait | « Hasard » rejoint Auto, qui choisit vraiment. |

## Fait, en détail
- **Cœur** (`samples-mix-core.js`, fonctions pures) : `tempoMatch`, `gridOk`, `downbeat`, `snapNear`, `autoPick`, `schedule` (calage en temps de la source), `speedOf`, `sampleToTrack`, `trackToSample`.
- **Moteur** (`samples.js`) :
  - `planOf` passe par `schedFor` pour sample → sample, morceau → sample et sample → morceau. Il prend les grilles `sg` / `tgd`, la sortie conseillée `out` (si elle tombe dans les 4 dernières mesures de la minute) et les bornes des extraits.
  - `placeSched` pose le passage sur l'horloge audio.
  - `schedTransition` + `enterFx` / `exitFx` jouent les transitions.
  - `softOut` donne la fin douce.
- **Entrée de ton morceau** (`entryOf`) : calée sur le 1er temps de `tgd` le plus proche, à 0,35 mesure au plus.
- **Vitesse calée** : `playbackRate` du tampon qui entre. La position de la barre et l'heure des passages suivants en tiennent compte (`played` / `unplayed`).
- **Voix** : un passe-bas (20 kHz, transparent) est ajouté après le passe-haut, pour le filtre et le freinage.
- **Reverb choisie à la main** : son envoi se referme maintenant en 0,3 s (rampe exponentielle) au lieu de 30 ms. Vérifié : le débranchement de la reverb (F1) arrive 3 s après la fin du passage, alors que sa réponse ne dure que 2,4 s. La queue n'est donc pas coupée.
- **Interface** (`samples-mix-ui.js`) : Auto, Fondu, Reverb, Écho, Filtre. Nouveaux pictos (Auto, et les transitions jouées dans le calque).
- **Télémétrie** : aucun nouveau champ. `fx` prend les nouvelles valeurs (`blend`, `filter`, `wash`, `roll`, `brake`) ; `choice` vaut `auto`.
- **iPhone** : tout passe par les gains Web Audio, jamais par `HTMLMediaElement.volume`.

## Tests
- `tools/test-samples-auto.js` (lancé par `test-samples.js`) :
  - rapports de tempo ;
  - choix d'Auto ;
  - calage : sortie et entrée sur un 1er temps, dans l'extrait, vitesse ≤ 6 % ;
  - table des vrais cas de `samples.json` + `samples-mix.json`, en 2 et 4 mesures ;
  - aller-retour sample ↔ morceau.
- `tools/test-samples.js` :
  - un réglage choisi (Reverb, Écho, Filtre, Fondu) donne le même `fx` dans les deux sens ;
  - Auto par défaut, anciens réglages relus ;
  - entrée calée sur la grille ;
  - sauts en 0,3 s ;
  - **aucune automation de fin qui saute de plus de 1 dB en 20 ms** (8 transitions × 3 tempos, simulation des paramètres Web Audio) ;
  - filtres sans saut tant qu'on les entend ;
  - le son qui entre est pile sur son 1er temps malgré la vitesse calée ;
  - crédits.
- Ces tests ont été cassés exprès (fin raccourcie, queue coupée, vitesse remise sans rampe) pour vérifier qu'ils échouent bien.

## Reporté / limites
- **Bug 20** : voir le tableau.
- **Vitesse calée sur un flux** (extrait encore en téléchargement) : pas appliquée. L'alignement reste approché, et la boucle et le freinage sont remplacés par l'écho.
- **Passage en retard** (réseau) : tout le passage glisse d'autant. Le calage avec le son qui sort se perd alors, sans coupure.
- **Comparer au même endroit** :
  - n'est possible que dans la minute de ton morceau (l'extrait `tx`) ;
  - hors de cette zone, le saut retombe sur l'entrée (vers le morceau) ou sur le début du sample (vers le sample) ;
  - pour le 2e sample d'un même morceau (son `at` est hors de l'extrait), le saut retombe sur l'entrée.
- **Crédits** : `credits.js` est livré par la session `credits-complets`. S'il manque, un message s'affiche. Le numéro de piste vient de `tracks.json` (`index`).

## Non vérifié
Rien n'a été écouté ni vu dans un navigateur (consigne : aucun son). Le comportement n'est vérifié qu'en lecture et par les tests Node. À essayer par INFRA, sur Mac puis sur iPhone :
- 5 passages sample → morceau en Auto (`roll`, `echo`, `blend`) ;
- un passage en Reverb choisie, dans les deux sens ;
- la comparaison en rafale (petite pochette).

Puis relire `samples_pass` au journal : `fx`, `late_ms`, `gap_ms`. Le décalage de 0,06 s des grilles (F4) reste à juger à l'oreille.
