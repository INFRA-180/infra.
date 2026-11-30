# 3 — Web : transitions DJ et automix (état de l'art, 28/11/2026)

Agent 3 / 5 du plan « Mix du futur ». Recherche web seulement, aucun code touché.
Légende : **[source]** = lu dans une source citée · **[usage]** = valeur d'usage courant chez les DJ / en production, à régler à l'oreille · **[supposé]** = déduction de l'agent.

## Synthèse (à lire en premier)

- Un vrai DJ ne « fond » presque jamais deux morceaux au hasard : il **cale la sortie et l'entrée sur une phrase** (8, 16 ou 32 temps) et **choisit l'effet selon l'écart de tempo**.
- Les tempos proches (écart de 6 à 8 % au plus) se **mélangent** : fondu de puissance constante, échange des basses, filtre.
- Les tempos éloignés **ne se mélangent pas** : on **sort** du premier (écho, freinage, réverb, boucle), puis on **coupe net** sur le premier temps du second.
- Astuce clé pour le site : 90 → 140 BPM, c'est presque un rapport **3:2** (90 × 1,5 = 135, soit 3,7 % d'écart). On peut donc caler le battement sans déformer le son. Il faut tester les rapports 1, 2, ½, 3/2 et 2/3 avant de conclure que « ça ne se cale pas ».
- Les automix grand public (Apple AutoMix, Spotify Mix, djay) font tous la même chose : **analyse du tempo, des temps et de la tonalité → point de mix sur une phrase → étirement du temps ou synchro → un petit nombre de transitions types** (fondu, filtre, EQ, écho, montée). Seuls djay et rekordbox ajoutent la séparation de pistes (stems).
- Deux bases obligatoires avant tout effet : **égaliser le volume perçu** entre l'extrait YouTube et le morceau, et mettre un **limiteur de sécurité** en sortie.
- Point à vérifier côté code (agent local) : si les extraits YouTube passent par le lecteur YouTube intégré (iframe), **aucun effet Web Audio n'est possible sur eux** (on ne règle que le volume et la vitesse). Il faut un fichier audio servi par le site. **[supposé]**

## 1. Les techniques de transition des DJ

| Technique | Comment ça sonne | Quand | Sources |
|---|---|---|---|
| Beatmatching + fondu long (« long blend ») | Les deux morceaux jouent ensemble 16 à 32 mesures, le nouveau monte doucement | Même tempo, tonalités voisines (Camelot ±1), énergie proche | [Mixgraph, s.d. consulté 11/2026](https://www.mixgraph.io/learn/dj-transition-techniques) |
| Échange des basses (bass swap) | Le nouveau entre sans basses ; au point de bascule, on retire les basses de l'un et on donne celles de l'autre en un geste | Toujours dans un long blend : deux basses ensemble = boue | Mixgraph ; [Crossfader, EQ](https://wearecrossfader.co.uk/blog/how-to-mix-with-eqs/) |
| Balayage de filtre | Sortant : passe-bas qui se ferme (il ne reste que le kick). Entrant : passe-haut qui s'ouvre (les basses arrivent en dernier) | Textures ou genres différents ; à ne pas abuser | Mixgraph |
| Écho de sortie (echo out) | Le sortant est coupé, son écho calé sur le tempo se répète et s'éteint sur 2 à 4 mesures ; le nouveau entre dessous | **N'importe quel écart de tempo ou de tonalité** ; fait baisser l'énergie un instant | Mixgraph ; [Digital DJ Tips 2025](https://www.digitaldjtips.com/?p=2799776) |
| Boucle + montée (loop roll / beat repeat) | On boucle 4 puis 8 temps, puis on raccourcit la boucle (½, ¼ de temps) avec un filtre qui monte et du bruit blanc ; ensuite on coupe et le nouveau tombe | Pour monter vers un pic ou changer de genre ; la mélodie disparaît, donc la tonalité compte peu | Mixgraph |
| Coupure sèche (cut) | Arrêt net du sortant sur un premier temps, le nouveau démarre au même instant | Changement voulu, tonalités qui clashent ; « moins doux mais plus puissant » | Mixgraph ; [forum DJTechTools](https://forum.djtechtools.com/t/transition-from-130-bpm-edm-to-60-80-bpm-hip-hop-how-do-you-do-it/25837) |
| Freinage (brake), arrêt de bande (tape stop), extinction (power-down) | Le disque ralentit jusqu'à l'arrêt : la hauteur descend avec le tempo | Grand écart de tempo, hip-hop, effet comique ou dramatique ; plus le tempo est rapide, plus le freinage doit être court | [Crossfader, freinage](https://wearecrossfader.co.uk/blog/vinyl-brake-tricks-did-you-know/) ; [Bonedo](https://www.bonedo.de/artikel/spinbacks-und-brake-effekte-im-dj-mix-richtig-einsetzen) |
| Retour arrière (spinback / backspin) | Le disque est « lancé » à l'envers, très vite, puis s'arrête | Sortie franche, hip-hop / bass music, écart de tempo quelconque | Bonedo ; Crossfader |
| Nappe de réverb (wash) / réverb figée (freeze) | Le sortant se noie dans une grande réverb qui reste seule, sans rythme, puis le nouveau tombe | Le passage le plus « sans tempo » : idéal entre 90 et 140 BPM | [usage] |
| Gate / stutter | Le son est haché en doubles-croches calées sur le tempo | Petit accent juste avant un drop | [usage] |
| Montée de bruit (riser / noise sweep) | Bruit blanc filtré qui monte sur 4 à 8 mesures, puis silence d'un temps et drop | Avant un « moment fort » (le `go` du site) | djay Automix « Riser » [MusicTech 2021](https://musictech.net/news/gear/algoriddim-free-dj-software-djay-pro-ai-automix-and-neural-mix/) |
| Double drop | Les deux drops tombent ensemble | Même tempo, même tonalité, même genre ; risqué | [usage] |
| Fondu dans une cassure (breakdown swap) | L'intro du nouveau entre sous la cassure du sortant, au moins 8 mesures | Musiques progressives ou mélodiques | Mixgraph |

Grand écart de tempo, ce que disent les forums ([DJTechTools 140→88](https://forum.djtechtools.com/t/how-do-i-transition-from-a-higher-bpm-140-to-a-much-slower-bpm-88/52941), [Crossfader 128→150](https://wearecrossfader.co.uk/blog/creative-trick-for-genre-transitions-128bpm-150bpm/), [Digital DJ Tips 2025](https://www.digitaldjtips.com/?p=2799776)) :
- un écho d'un temps est calé sur le morceau **sortant** : s'il dure trop longtemps sous un morceau plus rapide, il se décale. On garde donc l'écho long seul (4 à 8 répétitions), et on lance le nouveau sur un premier temps ;
- passer d'un morceau lent à un morceau rapide par-dessus l'écho du lent fait **taper les rythmes l'un contre l'autre** : mieux vaut couper d'abord ;
- variante « tempo qui tombe » : écho figé + retour du nouveau à sa vraie vitesse ;
- à défaut : coupure sur le premier temps, ou retour arrière.

## 2. Ce que font les automix modernes

| Produit | Ce qu'il fait concrètement | Source (date) |
|---|---|---|
| **Apple Music AutoMix** (iOS 26, macOS Tahoe) | Analyse audio par apprentissage automatique, puis **étirement du temps + calage des temps**. Activé par défaut. Réglage : Réglages > Apps > Musique > Transitions (AutoMix / fondu / aucune). Calage pas garanti pour chaque paire. Ne marche pas sur les albums, seulement sur les playlists. On ne peut pas régler la grille. Des sources supposent une **grille de temps et une tonalité précalculées** pour tout le catalogue | [9to5Mac 16/06/2025](https://9to5mac.com/2025/06/16/automix-apple-music-ios-26/) ; [MacRumors 12/06/2025](https://www.macrumors.com/2025/06/12/ios-26-automix-apple-music/) ; [Mixmag 2025](https://mixmag.net/read/apple-music-launches-new-automix-feature-that-blends-tracks-together-using-ai-tech) |
| **Spotify Mix** (Premium, août 2025) | Transitions **figées dans la playlist**, pas en direct. Mode Auto ou Personnalisé. Préréglages **Fondu, Montée (Rise), Fusion (Blend)**. Réglages de volume, EQ et effets. Point de transition choisi sur la forme d'onde et la grille. Affiche BPM et tonalité Camelot. « Marche mieux en house/techno ». Le simple fondu enchaîné de Spotify ne cale pas les temps | [TechCrunch 19/08/2025](https://techcrunch.com/2025/08/19/spotifys-latest-feature-lets-you-add-your-own-transitions-to-playlists) ; [Tom's Guide 2025](https://www.tomsguide.com/entertainment/music-streaming/spotifys-new-mixing-feature-lets-you-dj-your-own-playlists-heres-how-it-works) |
| **djay (Algoriddim) Automix AI** | Transitions : Automatique, Fondu, **Filtre, EQ, Écho, Dissolve** (le sortant « s'évapore »), **Neural Mix** (par stems), Trémolo, **Riser**. Durée : automatique, ou en **mesures ou secondes**. Tempo : Off / **Sync** / **Sync + Tempo Blend** (le tempo glisse doucement de l'un vers l'autre) / Auto (si l'écart est trop grand, il se cale sur le morceau en cours). Points d'entrée et de sortie automatiques ou manuels. Neural Mix sépare en temps réel voix, batterie, basse et harmonies | [Manuel djay Mac (consulté 11/2026)](https://help.algoriddim.com/user-manual/djay-pro-mac/settings/automix) ; [Manuel Neural Mix](https://help.algoriddim.com/user-manual/djay-ios/neural-mix) |
| **rekordbox 7** | Automix fondé sur l'**analyse des phrases**, des temps, de la tonalité et du BPM. Stems en 4 pistes (voix, instrumental, basse, batterie) depuis la 7.2.8 (12/2025). Automix avec Spotify depuis la 7.2.16 (07/2026) | [Notes de version rekordbox](https://rekordbox.com/en/support/releasenote.php) ; [v7.2.16, 07/2026](https://rekordbox.com/en/2026/07/rekordbox-v7216-release-information/) |
| **Serato DJ Pro / Traktor** | Pas de vrai fondu automatique : lecture automatique (Serato Autoplay, Traktor Cruise). Traktor peu changé en 2025 | [DJ.Studio (concurrent, 2026)](https://dj.studio/blog/dj-software-ai-music-suggestions) ; [Digital DJ Tips 2026](https://www.digitaldjtips.com/best-dj-software-2026/) |
| **Mixed In Key** | Roue Camelot : même tonalité ou ±1 = sûr ; **+2 = « Energy Boost »** (montée d'énergie voulue). Énergie notée de 1 à 10, à prendre comme un guide | [Mixed In Key, workflows](https://mixedinkey.com/workflows/change-energy-with-camelot-wheel/) |
| Pacemaker | Rien de récent trouvé (l'app a perdu Spotify en 2020 et semble à l'abandon) | non vérifié |

Recherche universitaire (rien de neuf trouvé à l'ISMIR 2024-2025) :
- [DJtransGAN, ICASSP 2022](https://arxiv.org/abs/2110.06525) apprend sur de vrais mix des **courbes de fader et d'EQ** en forme de passe-bas ;
- [Kim, Yang, Nam, DAFx 2022](https://mac.kaist.ac.kr/pubs/KimYangNam-dafx2022.pdf) mesure les courbes de gain et d'EQ dans de vrais mix : les DJ **déplacent l'énergie bande par bande**, pas d'un bloc ;
- [Fondus par graph cuts, 2023](https://arxiv.org/pdf/2301.13380) : point de bascule différent selon la fréquence.

À retenir : un fondu réaliste = **chaque bande (grave, médium, aigu) change de morceau à un moment différent**, les graves en dernier et d'un coup.

## 3. Paramètres concrets (réutilisables tels quels)

- **Fondu de puissance constante** : `gA = cos(t·π/2)`, `gB = sin(t·π/2)`, avec t de 0 à 1. À poser avec `setValueCurveAtTime`. **[usage]**
- **Durées** : coupure = 0 ; écho = 1 à 2 mesures de déclenchement + 2 à 4 mesures de queue ; filtre = 2 à 8 mesures ; long blend = 16 à 32 mesures (trop long pour des extraits de 30 à 45 s). Pour le site : **4 mesures au maximum, 2 par défaut**, l'arrivée toujours sur un premier temps de phrase. **[source Mixgraph + usage]**
- **EQ 3 bandes façon table de mixage** : coupures vers 70 à 100 Hz (grave) et 1 à 2,5 kHz (médium), relevées par les forums ([DJTechTools](https://forum.djtechtools.com/t/djm-800-900-eq-points/36568), non officiel). En mode isolateur, la coupure est totale (−∞). Pioneer annonce +9 dB à −∞ ([DJM-250](https://www.pioneerdj.com/en-gb/product/mixer/djm-250/black/overview/)). En Web Audio, on peut faire une étagère grave (`lowshelf`) à 150 Hz de −26 à −40 dB. Pour un vrai isolateur : séparer les bandes par des filtres Linkwitz-Riley (2 biquads Butterworth en cascade, Q 0,707) à environ 200 Hz et 2,5 kHz, puis un gain par bande. **[usage]**
- **Échange des basses** : rampe de 1 temps, à un premier temps de mesure. **[usage]**
- **Filtre en balayage** : `BiquadFilterNode`. Passe-bas 20 kHz → 200-300 Hz, ou passe-haut 20 Hz → 1-2 kHz, en **rampe exponentielle** (l'oreille entend en logarithmique). Q de 0,7 (neutre) à 4-8 pour le son « filtre DJ » qui siffle. **[usage]**
- **Delay calé sur le tempo** : un temps = `60 / BPM` s. 1/4 = 1 temps ; 1/8 = 0,5 ; **1/8 pointée = 3/16 = 0,75 temps** ; 1/16 = 0,25. Retour (feedback) : 0,4-0,5 pour un accent, **0,6-0,75 pour un écho de sortie** (Digital DJ Tips : retour à fond, 4 répétitions puis entrée à la 5e). Rester sous 0,9 pour éviter l'emballement. Dans la boucle de retour : passe-haut 300-500 Hz et passe-bas 4-6 kHz (son « dub » qui s'assombrit). **[source + usage]**
- **Réverb** (`ConvolverNode` avec une réponse impulsionnelle fabriquée : bruit à décroissance exponentielle) : nappe = 3 à 6 s, pré-delay 20 à 40 ms, passe-haut 200-300 Hz avant la réverb pour ne pas noyer les basses. Effet figé (freeze) = réponse de 10 à 20 s, ou un court grain mis en boucle. **[usage]**
- **Freinage / arrêt de bande** : `playbackRate` de 1 vers ~0, sur ½ à 2 temps (Serato règle « environ un temps »). Rampe exponentielle ou en courbe pour imiter l'inertie du plateau. Ajouter un passe-bas qui descend avec. **[source Crossfader + usage]**
- **Retour arrière** : copie inversée du tampon audio, lue à une vitesse ×2-3 qui retombe à 0 en 0,5-1 s, avec la réverb. **[usage]**
- **Boucle qui roule (loop roll)** : `loop = true`, `loopStart`/`loopEnd` calés sur 1 → ½ → ¼ → ⅛ de temps, chaque palier sur 1 mesure, avec un passe-haut qui monte. **[usage]**
- **Montée de bruit** : bruit blanc → passe-bande ou passe-haut de 200 Hz à 8-10 kHz sur 4 à 8 mesures, gain de −30 à −12 dB, puis **un temps de silence** et le drop sur `go`. **[usage]**
- **Volume perçu** : Spotify vise −14 LUFS ([Spotify](https://artists.spotify.com/help/article/loudness-normalization)), Apple Music −16 LUFS avec Sound Check, YouTube environ −14 ([iZotope](https://www.izotope.com/en/learn/mastering-for-streaming-platforms)). Pour le site : mesurer une fois par fichier (côté construction du site, ou à l'avance), stocker le gain, viser **−14 LUFS** ; à défaut, égaliser le volume moyen pondéré. Note : la normalisation de YouTube s'applique dans son lecteur, pas au fichier extrait. **[source + supposé]**
- **Limiteur de sortie** : `DynamicsCompressorNode` avec seuil −1 dB, ratio 20, attaque 3 ms, relâchement 100-250 ms, contre la saturation quand les deux sources et les queues d'écho s'additionnent. **[usage]**

## 4. Tempos très différents (sample à 90, morceau à 140)

1. **Chercher un rapport simple** entre `tb` et le BPM du sample : r ∈ {1, 2, ½, 3/2, 2/3, 4/3}. Si l'écart au rapport est ≤ 6 %, on peut caler les temps (90 × 3/2 = 135 → 140 = +3,7 %). Un 70 contre un 140 tombe pile (demi-tempo). **[supposé, pratique DJ courante]**
2. **Petit écart (≤ 3 %)** : `playbackRate` de l'AudioBufferSourceNode. La hauteur bouge un peu (3 % ≈ ½ demi-ton), à peine audible, et ça marche partout, iPhone compris. **[usage]**
3. **Écart moyen (3 à 8 %)** :
   - soit un étirement qui garde la hauteur : SoundTouchJS en AudioWorklet (LGPL), Signalsmith Stretch (WASM), Rubber Band WASM (GPL, attention à la licence). [SoundTouch worklet](https://www.npmjs.com/package/@soundtouchjs/audio-worklet) ; [Signalsmith](https://npmjs.com/package/signalsmith-stretch) ; [comparatif Bungee](https://bungee.parabolaresearch.com/compare). Aucun banc récent sur Safari iOS trouvé, **à mesurer sur l'iPhone** ;
   - soit, plus simple, **pré-étirer à la construction du site** (fichiers déjà au bon tempo), ce qui revient au précalcul supposé chez Apple. `preservesPitch` existe sur `<audio>` dans Safari 17.2+, mais un bogue WebKit (311000, corrigé en Technology Preview 242) le cassait une fois branché sur un AudioContext. Ne pas compter dessus. [web-features](https://web-platform-dx.github.io/web-features-explorer/features/preserves-pitch) ; [WebKit 311000](https://bugs.webkit.org/show_bug.cgi?id=311000)
4. **« Tempo Blend » à la djay** : glisser `playbackRate` du sortant vers le tempo de l'entrant sur 2 à 4 mesures. Ça sonne comme un DJ vinyle qui pousse le pitch, et c'est réaliste jusqu'à environ ±8 %.
5. **Grand écart, rien ne se cale** : transitions **sans rythme**. Écho de sortie long (calé sur le **sortant**), nappe ou réverb figée, freinage ou arrêt de bande, retour arrière. Puis **coupure nette sur le premier temps** du morceau d'INFRA au point `at`. Ne jamais superposer deux rythmes non calés plus d'un temps.
6. **Atout propre au site** : le morceau d'INFRA **contient** le sample. Une transition « révélation » est donc la plus naturelle : le sample original joue, puis on bascule pile au moment `at` où le même motif apparaît dans le morceau (fondu de 1 à 2 temps, ou réverb sur l'original). C'est ce que fait un producteur qui montre son sample, et c'est plus fort qu'un effet. Si le sample a été transposé dans le morceau, un `detune` sur l'original pendant les derniers temps peut l'en rapprocher. **[supposé]**

## 5. Tableau de synthèse : technique → quand → paramètres → difficulté en Web Audio

| Technique | Quand | Paramètres de départ | Difficulté Web Audio |
|---|---|---|---|
| Fondu de puissance constante | Tempo calé (rapport ≤ 6 %) | cos/sin, 2 à 4 mesures, sur une phrase | Facile |
| Échange des basses (EQ) | Avec tout fondu calé | lowshelf 150 Hz −30 dB ou isolateur LR à 200 Hz / 2,5 kHz ; bascule en 1 temps sur un premier temps | Facile à moyen |
| Filtre en balayage passe-bas / passe-haut | Calé ou presque ; textures différentes | 20 k → 250 Hz / 20 → 1,5 kHz exponentiel, Q 0,7-6, 2 à 4 mesures | Facile |
| Écho de sortie | **Tout écart** | delay 1/4 ou 3/16 du tempo **sortant**, retour 0,65, HP 400 / LP 5 k dans la boucle, coupure sur un temps, 4 répétitions → entrée | Facile |
| Nappe / réverb figée | **Tout écart**, passage doux ou dramatique | Convolver 4-6 s (figée 15 s), pré-delay 30 ms, HP 250 Hz, sec → mouillé en 1 mesure | Moyen (réponse impulsionnelle générée) |
| Boucle qui roule + coupure | Montée vers `go`, tout écart | boucle 1 → ½ → ¼ → ⅛ temps, HP qui monte, coupure + silence d'un temps | Moyen (tampon décodé nécessaire) |
| Freinage / arrêt de bande | Grand écart, hip-hop | playbackRate 1 → 0 en ½-2 temps, LP qui suit | Facile (tampon) / impossible sur iframe |
| Retour arrière | Grand écart, sortie franche | tampon inversé ×3 → 0 en 0,7 s + réverb | Moyen |
| Montée de bruit | Avant `go` | bruit blanc, BP 200 → 9 kHz, 4 mesures, −30 → −12 dB, un temps de silence | Facile |
| Gate / stutter | Accent avant drop | gain carré en 1/16, profondeur 100 %, 1 mesure | Facile |
| Tempo Blend | Écart 3 à 8 % | rampe de playbackRate sur 2 à 4 mesures | Facile (la hauteur bouge) |
| Étirement qui garde la hauteur | Écart 3 à 8 %, son propre | SoundTouch ou Signalsmith worklet, ou pré-calcul à la construction | Difficile en direct / moyen en pré-calcul |
| Double drop | Même tempo, même tonalité | les deux `go` alignés | Facile techniquement, rarement juste ici |
| Mix par stems (voix de l'un sur le rythme de l'autre) | Le plus « futur » | stems séparés à l'avance en local (par ex. Demucs) | Difficile (fichiers × 4) |
| Égalisation du volume perçu + limiteur | **Toujours** | −14 LUFS par fichier, limiteur −1 dB | Facile (gain stocké à l'avance) |

## 6. Recommandation : les 6 transitions à coder en priorité

Socle commun à faire avant tout : volume perçu égalisé, limiteur, grille de temps (`tb`, `at`) avec arrivée **toujours sur un premier temps de phrase**, et choix du rapport de tempo (1, 2, ½, 3/2, 2/3).

1. **Fondu calé + échange des basses** (le « vrai DJ ») : quand le rapport de tempo tombe à ≤ 6 %. Petit recalage par `playbackRate` ou Tempo Blend, fondu de puissance constante sur 2 à 4 mesures, basses échangées d'un coup au premier temps de `at`.
2. **Écho de sortie calé sur le tempo** : le meilleur passe-partout pour les grands écarts. Delay 1/4 ou 3/16 du sortant, retour à environ 0,65, retour filtré, morceau d'INFRA qui tombe sur `at` après 4 répétitions.
3. **Balayage de filtre** : passe-bas sur l'original et passe-haut qui s'ouvre sur le morceau, résonance modérée. Remplace l'actuel « Filtre » par une version calée sur les mesures.
4. **Réverb nappe / figée → coupure** : transition sans rythme, idéale entre 90 et 140 BPM et sur les samples soul ou jazz, qui sonne « cinéma ».
5. **Boucle qui roule + montée de bruit → drop sur `go`** : la transition « producteur » qui fait monter l'énergie vers le moment fort.
6. **Freinage / arrêt de bande (et retour arrière en variante)** → coupure sur `at` : le geste hip-hop typique, pour les ruptures franches.

« Hasard » devient un **choix intelligent** :
- rapport calé → 1 ou 3 ;
- écart grand → 2, 4 ou 6 ;
- `go` proche → 5 ;
- et jamais deux fois de suite la même transition.

Le mix par stems est la suite logique, en option, après ces six transitions.
