# 5 · Analyse locale — précalculer la musique pour des transitions réalistes (28/11/2026, Claude, agent 5)

Lecture seule : rien installé, rien téléchargé, aucun son joué, aucun fichier existant modifié.

## Synthèse (à lire d'abord)

1. **Aujourd'hui le Mix connaît le tempo, pas la place des temps.** `samples.json` donne `tb` (BPM du morceau) et parfois `bpm` (sample) : le moteur en déduit la *durée* d'une mesure, mais il ne sait pas *où* tombe le premier temps. Une transition « de 4 mesures » peut donc commencer au milieu d'une mesure : c'est le principal manque.
2. **Bonne nouvelle : une grande partie est déjà dans les projets Ableton.** Pour les morceaux d'INFRA, la grille est exacte : tempo fixe du projet + début de l'export (déjà calculé par `cale.py`). Pour les samples « warpés », les marqueurs de warp (déjà lus par `temps.py`) donnent la grille dans la source. Aucun modèle n'est nécessaire pour ça, seulement un petit calcul.
3. **Pour le reste (samples non warpés, vérification), un seul outil suffit : Beat This! (2024, licence MIT, petit modèle).** Il donne temps et premiers temps de mesure, sans dépendance fragile.
4. **Volume (LUFS) et volume minute par minute : ffmpeg déjà installé suffit** (filtre `ebur128`). Rien à installer.
5. **Tonalité (Camelot) : Essentia** (paquet tout fait pour Mac Apple Silicon). Utile pour éviter les chocs d'accords, secondaire.
6. **Structure (intro/refrain/drop) et stems (Demucs) : pas maintenant.** allin1 est fragile à installer et appris sur de la pop ; les stems multiplieraient par 4 le stockage R2. On obtient 80 % de l'effet avec les phrases de 8/16 mesures + un « coupe-basse » dans le navigateur.
7. **Ce qui demande l'accord d'INFRA** : créer un environnement Python isolé (numpy, torch, beat-this, essentia, pyloudnorm) et télécharger les poids de Beat This! (≈ 8 Mo petit modèle, ≈ 78 Mo grand). Voir § 7.

Prouvé (lu ici) · Supposé (web, non mesuré sur les données d'INFRA) · Non vérifié : signalé dans chaque tableau.

## 1. Ce qui existe localement (prouvé)

| Élément | Constat |
|---|---|
| `samples.json` | 31 albums, 238 morceaux, **254 items**. Champs présents : `at`, `tx`, `tb`, `s0`, `s1`, `x` (254), `bpm` (134), `dt` (118), `go` (103), `p` (33). 67 Ko. |
| `temps.py` | Lit les `.als` (XML gzip) : tempo du projet, `WarpMarker` (BeatTime/SecTime), `IsWarped`, automation de tempo (`tauto`), `PitchCoarse` → `dt`, `bpm0` calculé à partir des marqueurs de warp. |
| `cale.py` | Cale l'entrée par le son (corrélations faites par `corr*.py`) ; sait le **début de l'export** (`debut`) par morceau. |
| `fort.py`, `extraits_morceaux.py` | **Python pur + ffmpeg** (module `array`, RMS par 0,1 s) : aucune bibliothèque d'analyse. |
| Python | Système 3.15 (aussi 3.11, 3.14) : **ni numpy, ni librosa, ni torch, ni madmom, ni essentia, ni pyloudnorm**. `uv` installé (pratique pour un environnement isolé). |
| ffmpeg 8.1.1 | Filtres `ebur128`, `loudnorm`, `astats`, `silencedetect` présents. `rubberband` en ligne de commande (brew), pas dans ffmpeg. `sox` présent. |
| Audio local | Minutes des morceaux : `_outils/extraits_morceaux/` (≈ 250 fichiers, 499 Mo). Extraits des samples : `SITE/_private/samples-extraits/` (1 083 `.m4a`, non ouverts). |
| Machine | Apple M1 Max, 64 Go : largement suffisant, même pour Demucs. |
| Moteur `samples.js` | `smpTempo()` = `bpm[0]` sinon `tb` ; `transitionSeconds(dur, tempo, marge)` → durée en mesures. **Aucun usage de phase ni de premier temps.** |

## 2. Outils comparés (web, sources 2024-2026)

| Outil | Ce qu'il donne | Précision connue | Licence | Installation Apple Silicon | Vitesse | Apport au Mix |
|---|---|---|---|---|---|---|
| **Beat This!** (CPJKU, ISMIR 2024) | temps + premiers temps de mesure | Meilleur F1 publié sans post-traitement (supposé : article) ; plus faible sur genres rares et sur la continuité | **MIT** (code + poids) | `pip install beat-this` + torch ≥ 2 ; soxr, einops. Pas de madmom sauf option `--dbn` | Rapide ; petit modèle 8 Mo | ★★★ grille et phase des samples non warpés ; contrôle des grilles Ableton |
| madmom | temps, mesures (DBN), tempo, accords | Référence historique, un cran sous Beat This! | BSD (code), poids CC BY-NC-SA | **Fragile** : version PyPI incompatible Python récent / numpy 2 ; installer depuis GitHub, numpy < 2 | Moyen | ★ seulement comme dépendance d'allin1 ou de `--dbn` |
| BeatNet / BeatNet+ | temps, mesures, temps réel | Bon en temps réel ; inférieur hors ligne | CC BY 4.0 (code) | Dépend de madmom + torch | Temps réel | ☆ inutile : on précalcule |
| **allin1** (All-In-One, 2023) | temps, mesures, tempo **et segments** (intro, couplet, refrain, pont, outro) | Bon sur pop (Harmonix) ; non vérifié sur funk/jazz 70-80 | MIT | **Fragile** : madmom GitHub + NATTEN (0.17-0.19 seulement, casse avec torch ≥ 2.8 selon forks). Forks « all-in-one-mps / infer » sans NATTEN (tiers, non vérifiés) | Lent : lance Demucs en interne | ★★ structure ; à réserver aux morceaux d'INFRA, plus tard, dans un environnement séparé |
| **Essentia** (MTG) | tonalité (profils `edma`, `bgate`, `temperley`), tempo, loudness, danceability ; modèles TF en option | Tonalité : erreurs surtout majeur/relatif mineur (Camelot les rapproche) | **AGPL-3** (sans gêne pour un usage local : seules les données sont publiées) | Roue `cp312 macosx arm64` sur PyPI (récentes : macOS 15+, OK ici) ; `essentia-tensorflow` 108 Mo si modèles | Rapide (C++) | ★★ tonalité Camelot ; loudness en bonus |
| librosa | onset, tempo, chroma, nouveauté | Tempo/temps moyen (pas de premier temps) | ISC | Roue simple (numpy, scipy, soundfile) | Rapide | ★ outils de base (énergie, nouveauté pour les phrases) |
| pyloudnorm | LUFS intégré (BS.1770) | Conforme norme | MIT | Python pur + numpy | Instantané | ★ doublon de ffmpeg |
| **ffmpeg `ebur128`** | LUFS intégré, court terme (3 s), momentané (0,4 s), true peak, plage (LRA) | Conforme EBU R128 | LGPL/GPL | **Déjà installé** | Très rapide | ★★★ volume du sample et de la minute, courbe d'énergie pour points de sortie |
| Demucs htdemucs (PyTorch MPS) / **demucs-mlx** | stems voix / basse / batterie / autre | SDR ≈ 8-9 dB (htdemucs) | MIT | torch MPS, ou `demucs-mlx` (natif Apple, annoncé 2-3× plus rapide que MPS, auto-mesuré par l'auteur) | Plusieurs × temps réel | ★ « vraie » coupe de basse/voix ; coût R2 × 4 (§ 5) |
| libKeyFinder (Mixxx) | tonalité | Bonne réputation DJ, peu de bancs récents | GPL-3 | À compiler (CLI non packagée) | Rapide | ☆ Essentia suffit |

## 3. Ce que chaque information apporte à une transition réaliste

| Information | Pourquoi un DJ la veut | Source la plus sûre ici |
|---|---|---|
| **Premiers temps de mesure** (downbeats) autour de l'entrée et de la sortie | Démarrer et finir le fondu sur un « 1 » des deux côtés | Ableton (morceaux, samples warpés) → Beat This! sinon |
| **Offset de phase** | Décaler le départ pour que les « 1 » tombent ensemble | Calculé à partir des downbeats |
| **Phrases 8/16/32 mesures** | Une transition qui commence sur une phrase sonne « voulue » | Downbeats + saut d'énergie (`ebur128` court terme) |
| **Point de sortie idéal** du morceau dans sa minute `tx` | Sortir sur une fin de phrase, pas en pleine montée | Fin de phrase la plus proche de la fin de l'extrait, avec marge pour la durée de transition |
| **LUFS** du sample et de la minute | Égaliser les volumes : pas de « trou » ou de sursaut | ffmpeg `ebur128` |
| **Tonalité / Camelot** | Éviter un choc d'accords pendant le chevauchement ; choisir l'effet (fondu court si incompatible) | Essentia |
| **Structure** (intro, drop, break) | Entrer sur un drop, sortir sur un break | Plus tard (allin1) ; approximé par l'énergie |
| **Stems** | Basse de l'un coupée pendant que l'autre entre | Remplaçable par un filtre passe-haut Web Audio sur le son qui sort (aucun coût) |

Limites à garder en tête (supposé) : les samples sont souvent des enregistrements joués (années 70-80) dont le tempo dérive ; une grille à tempo fixe y glisse de quelques dizaines de ms sur 30 s. D'où le stockage d'une **courte liste de downbeats** autour des points utiles, pas seulement « BPM + phase ».

## 4. Nouveaux champs proposés pour `samples.json`

Noms courts, comme l'existant. Temps en secondes **dans le fichier lu par le moteur** (extrait `x` pour le sample, extrait `tx` pour le morceau), arrondis à 0,01 s.

| Champ | Sur | Contenu | Exemple | Taille / item |
|---|---|---|---|---|
| `gb` | morceau (minute `tx`) | grille : `[1er downbeat, durée d'une mesure]` (tempo Ableton fixe, exact) | `[0.37,2]` | ≈ 15 o |
| `gs` | sample (chaque extrait `x`) | liste des downbeats dans l'extrait (≤ 24) ; ou `[t0,mesure]` si tempo stable | `[1.12,3.80,6.47,…]` | ≈ 60-150 o |
| `ph` | les deux | indices des downbeats qui ouvrent une phrase (8 ou 16) | `[0,8,16]` | ≈ 15 o |
| `out` | morceau | point de sortie idéal dans `tx` (fin de phrase) | `48.37` | ≈ 10 o |
| `in` | sample | point d'entrée idéal (1er downbeat fort après `s0`) | `2.05` | ≈ 10 o |
| `lu` | les deux | LUFS intégré `[sample, minute]` | `[-14.2,-9.8]` | ≈ 15 o |
| `k` | les deux | Camelot `[sample, morceau]` | `["8A","11B"]` | ≈ 15 o |
| `gq` | les deux | confiance de la grille (0-1 ; source a=Ableton, m=modèle) | `"a"` / `0.82` | ≈ 8 o |

**Taille estimée** : ≈ 150-250 o par item × 254 + extraits multiples (289) → **+45 à +70 Ko** brut (samples.json passe de 67 Ko à ≈ 120-140 Ko), **≈ +15-20 Ko compressé** à l'envoi. Négligeable.

Option sans toucher `samples.json` : un fichier `mixgrid.json` séparé chargé seulement en mode Mix (même contenu, clé `album|titre|entrée`). À trancher au PLAN.

## 5. Coûts (stockage, temps de calcul qualitatif)

| Étape | Calcul sur le M1 Max | Stockage ajouté |
|---|---|---|
| Grilles Ableton | instantané (déjà dans `temps.json` / `cale.json`) | 0 |
| Beat This! sur ≈ 540 extraits d'≈ 1 min | court (petit modèle, CPU ou MPS) | ≈ 8-78 Mo de poids, local |
| ffmpeg `ebur128` | court | 0 |
| Essentia tonalité | court | ≈ 20 Mo (roue) |
| allin1 (structure) | long (Demucs interne) | ≈ 1-2 Go d'environnement + poids |
| Stems Demucs publiés | long ; **R2 ≈ 4 × 2,2 Mo × 540 ≈ 4,8 Go**, 4 décodages simultanés dans le navigateur (iPhone fragile) | lourd → **déconseillé** |

## 6. Recommandation et pipeline (un nouveau script `_outils/grille.py`, sortie `grille.json`, puis `publie.py`)

Outil recommandé : **Ableton d'abord, Beat This! (petit modèle) en complément et en contrôle, ffmpeg pour le volume, Essentia pour la tonalité.** Pas de madmom, pas d'allin1, pas de Demucs pour ce lot.

1. **Grille des morceaux (sans modèle)** : depuis `temps.json` + `cale.json` : mesure = 4 × 60 / tempo ; 1er downbeat du morceau publié = `(−debut) mod mesure` ; ramené dans la minute `tx` (`début tx`). Marquer `gq="a"`. Exclure les projets à automation de tempo (`tauto > 1`) → étape 3.
2. **Grille des samples warpés (sans modèle)** : marqueurs de warp (BeatTime → SecTime, déjà lus par `temps.py`) → downbeats dans la source YouTube, ramenés dans l'extrait `x` (`s0 − x[1]`). Le 1er temps du clip Ableton = un « 1 » choisi par INFRA.
3. **Beat This! sur le reste** (samples non warpés, morceaux à tempo variable) et **sur tout en contrôle** : écart > 60 ms avec Ableton → signalé « à l'oreille » (même logique que les verdicts de `cale.py`), jamais corrigé en silence.
4. **Phrases** : à partir des downbeats, découper en 8 mesures ; choisir le départ de phrase qui coïncide avec le plus fort saut du volume court terme (`ebur128`, 3 s) ; sinon multiple de 8 depuis l'entrée `at` (INFRA pose ses samples sur des « 1 »).
5. **Points d'entrée / sortie** : `in` = downbeat le plus proche de `go` (sinon `at`) ; `out` = dernière fin de phrase laissant la place à la durée de transition choisie (2 ou 4 mesures) avant la fin de `tx`.
6. **Volume** : `ffmpeg -i extrait -af ebur128=peak=true -f null -` → LUFS intégré de chaque extrait et de chaque minute (`lu`).
7. **Tonalité** : Essentia `KeyExtractor(profileType='edma')` sur chaque extrait → Camelot (`k`) ; confiance basse → pas de champ.
8. **Publication** : `publie.py` ajoute les champs (comme `tx`), test du moteur sur 5 cas écoutés par INFRA (vérifier dans l'app, pas seulement le code).
9. Plus tard, si INFRA le veut : structure par allin1 (fork sans NATTEN) seulement sur ses morceaux ; stems seulement si le « coupe-basse » Web Audio ne suffit pas à l'oreille.

Côté moteur (pour le rapport 2/4 et le PLAN) : planifier le début de chaque fondu sur un downbeat commun (`AudioBufferSourceNode.start(when, offset)` avec l'offset de phase), égaliser par `lu` (gain = 10^((cible − lu)/20)), filtrer la basse du son qui sort.

## 7. Ce qui demande l'accord d'INFRA (rien n'a été fait)

| Demande | Détail | Recommandé |
|---|---|---|
| A. Environnement Python isolé | `uv venv` dans `_outils/.venv` (hors git) : numpy, soxr, einops, torch, beat-this, essentia | Oui |
| B. Téléchargement de poids | Beat This! `small0` (≈ 8 Mo) ou `final0` (≈ 78 Mo), MIT | Oui, petit d'abord |
| C. Écoute de contrôle | 5 transitions avec la nouvelle grille, avant publication | Oui |
| D. allin1 + madmom + NATTEN | Structure ; installation fragile, gros | Plus tard |
| E. Demucs / stems sur R2 | ≈ 4,8 Go, charge iPhone | Non pour l'instant |
| Règle | Aucun calcul pendant qu'INFRA essaie l'app (LECONS 13/11) | — |

## Sources

- Beat This! : https://github.com/CPJKU/beat_this · https://pypi.org/project/beat-this/ · article https://huggingface.co/papers/2407.21658 · https://ismir2024program.ismir.net/poster_10.html
- All-In-One : https://github.com/mir-aidj/all-in-one · https://pypi.org/project/allin1/ · forks https://pypi.org/project/all-in-one-mps/ · https://pypi.org/project/all-in-one-infer/3.0.0/ · https://pypi.org/project/all-in-one-fix
- madmom (Python récent / numpy 2) : https://groups.google.com/g/madmom-users/c/uDTvNLXYHbI
- BeatNet+ : https://reference-global.com/article/10.5334/tismir.198
- Essentia : https://pypi.org/project/essentia · https://essentia.upf.edu/installing.html
- Demucs sur Apple : https://pypi.org/project/demucs-mlx/ · https://pypi.org/project/mlx-audio-separator/ · https://stemsplitter.github.io/research/model-comparison/
- Tonalité : https://www.github.com/mixxxdj/libkeyfinder · https://dev.to/birrings/mixed-in-key-vs-rekordbox-vs-serato-why-dj-platforms-disagree-on-key-60-of-the-time-22fj
