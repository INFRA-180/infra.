# SAVOIR — Mix des Samples (son, transitions, file « À suivre »)

Écrit le 02/12/2026 (Claude, « local vs web », 3 agents). Niveaux : mémoire · résumé · lu · essayé. État du code : v503.

## Ce que c'est
Le Mix joue un extrait de sample (≈ 30 s), passe à ton morceau (≈ 1 min), puis au sample suivant. Tout le son passe par Web Audio.

## Carte du code
- `public/assets/js/samples.js` : lecteur plein écran (`buildSheet`, `paintRaw`, `shownList`, `play`, `step`), moteur (`bus`, `voiceNodes`, `levelOf`, `dbGain`, `engTick`, `engPreload`, `engHush`), effets (roll, brake, wash…).
- `public/assets/js/samples-mix-core.js` : choix de la transition (`autoPick`) et calcul des temps (`schedule`).
- `public/data/samples-mix.json` : volumes `g`/`tg`, grilles `sg`/`tgd`, sortie `out`. Fabriqué par `INVENTAIRE_SAMPLES/_outils/grille/grille.py`.
- Extraits : `INVENTAIRE_SAMPLES/_outils/extraits_v3/v3.py` (samples), `extraits_morceaux.py` (tes morceaux), `_private/samples-extraits/build-extraits.js` (29 anciens).

## Qualité du son — causes
1. **Volume monté puis raboté (lu, vérifié par l'agent principal).** `grille.py` vise −14 LUFS sans regarder les crêtes : 192 samples sur 254 montés, 66 au maximum (+6 dB). Mesure de l'agent : 104 dépassent le plafond numérique, jusqu'à 6 dB écrasés par le limiteur (seuil −1 dB, ratio 20, genou 0). Le limiteur du navigateur ajoute en plus son propre gain (norme Web Audio, lu). Spotify garde 1 dB de marge sous la crête et ne monte pas plus (lu). Les gains restent actifs en Samples simple après un passage par le Mix (`mixData` jamais vidé).
2. **Sources déjà compressées (mesuré par l'agent, non revérifié).** 131 extraits sur 250 viennent d'un MP3 ou de YouTube ; 84 n'ont plus d'aigus au-dessus de 17 kHz. Le format publié (AAC Apple 256 kb/s, 44,1 kHz, stéréo) est bon et n'est pas en cause.
3. **Tes morceaux encodés deux fois (lu par l'agent).** Les extraits `tx` sont découpés dans le flux publié AAC 320 puis réencodés en 256.
4. **Passe-bas permanent à 20 kHz (lu)** : rabote un peu l'extrême aigu (calcul, faible).
5. **Fréquence du contexte audio non imposée** : rééchantillonnage possible 44,1 → 48 kHz (supposé, non mesuré).

## Transitions — défauts (lu par l'agent ; points 1 et 2 relus par l'agent principal dans `schedule`)
1. Depuis les extraits V3 il n'y a plus de marge avant le début joué (233/254 selon l'agent) : `pre = 0`, le son entre à plein volume en 0,08 s pendant que l'autre sort sur 2 à 4 mesures → bosse de volume, pas un vrai fondu croisé.
2. Courbes d'entrée et de sortie de durées différentes : jamais à puissance égale.
3. Calage de tempo par vitesse (±6 %) sans garder la hauteur : glissement de hauteur audible.
4. « Roll » : boucles sans micro-fondu (clics), nœuds jamais arrêtés après Suivant / glisser / pause.
5. Parties d'un même sample : fondu centré sur la fin du tampon, coupé à mi-course.
6. Coupes hors temps quand la grille manque (51 samples sans grille sûre).
7. Réseau lent : silence puis entrée sèche (supposé).

## File « À suivre » — cause (lu, vérifié par l'agent principal)
`paintRaw` redessine toute la liste depuis la première ligne ; seul le gras change. `scrollIntoView({block:"nearest"})` ne bouge pas tant que la ligne est visible. On voit donc les premiers et les déjà joués, jamais les suivants. Défaut secondaire : `viewOn` peut laisser le gras sur l'ancien son.

## Ce que dit le web (pages ouvertes par l'agent web, non rouvertes par l'agent principal = « résumé » pour lui)
- Compresseur du navigateur ≠ limiteur : gain de rattrapage automatique + 6 ms de retard (norme W3C Web Audio 1.1). Mieux : marge sur le bus, limiteur à anticipation en AudioWorklet.
- Fondu à puissance constante entre deux sons différents (Smus, Web Audio API, ch. 3).
- Safari étire mal la musique quand il garde la hauteur (bug WebKit 191053) ; pour de petits écarts, ne pas étirer.
- Horloge : programmer en avance sur `currentTime`, jamais `setTimeout` seul (web.dev audio-scheduling) — déjà le cas ici.
- Transitions DJ : échange des basses sur 8 mesures, départ sur le « un » d'une phrase ; tempos éloignés → écho puis entrée nette (Digital DJ Tips 10/2026 ; auto-DJ Queen Mary 2018).
- iPhone : `<audio>` branché dans Web Audio craque (bugs WebKit 221334, 301824) → tampons décodés.

## Ce qu'on ne sait pas
- Rien n'a été écouté : tout est lu ou calculé.
- Effet réel du double encodage de tes morceaux à l'oreille.
- Fréquence réelle du contexte audio sur le Mac et l'iPhone d'INFRA.

## À ne pas toucher
Format AAC 256 des extraits, fondus de 0,03 s aux bords, effets coupés hors transition, horloge Web Audio.
