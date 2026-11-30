# F4 · Données du Mix du futur — fait (28/11/2026, Claude, agent DONNÉES)

## Synthèse
- `samples-mix.json` est prêt **en local** (non publié, pas copié dans `SITE/public/`) : 254 items sur 254, 27 Ko (≈ 26 Ko).
- Volume : `g` et `tg` pour les 254 items. Grille du morceau `tgd` : 251. Grille du sample `sg` : 237. Point de sortie `out` : 237.
- La grille des morceaux est sûre pour 173 items sur 254 (Ableton et Beat This! d'accord). Les 78 autres sont signalées avec une confiance plus basse.
- Constat nouveau : dans le fichier publié, les temps tombent **0,06 s après** la grille Ableton, et l'écart est le même pour tous les morceaux. La grille Ableton est recalée de cette valeur (`DECAL` dans le script), ce qui donne un seul repère.
- Aucun son joué, rien envoyé en ligne, aucun git, rien lu dans `/Users/infra/Music`. Seul ce rapport a été écrit dans `SITE/`.

## Fichiers (tous dans `INVENTAIRE_SAMPLES/_outils/grille/`)
| Fichier | Rôle |
|---|---|
| `grille.py` | le script (README en tête) ; relançable, reprend sur ses caches |
| `samples-mix.json` | la sortie, conforme au contrat du PLAN |
| `grille_detail.json` | détail par item : LUFS mesurés, source de la grille, écart Ableton/BT, scores, doutes (160 Ko, ne pas publier) |
| `verif.py` | contrôle à la main : grille contre les pics bruts de Beat This! |
| `cache/` (5 Mo) | `lufs.json` + activations Beat This! par fichier (`bt/*.npz`) |
| `.venv/` (663 Mo), `poids/` (8 Mo, `beat_this-small0.ckpt`) | environnement isolé (uv, Python 3.12, beat-this 1 + torch) ; rien d'installé globalement |

Le petit modèle a suffi : le gros (78 Mo) n'a pas été téléchargé.

## Commandes
```bash
cd /Users/infra/CODEX_APP/SITE_INFRA./INVENTAIRE_SAMPLES/_outils/grille
TORCH_HOME=$PWD/poids nice -n 10 .venv/bin/python -I grille.py      # reprend (les 2 caches) ; --refaire pour tout refaire
.venv/bin/python -I verif.py "V-23π56|LAVERNA|2fGvrA-RF2c"           # contrôle d'un item
```
Premier passage : environ 15 min, presque tout pour Beat This! sur 486 fichiers (sur le processeur, 4 fils). Avec les caches, le passage prend quelques secondes. Ne pas lancer pendant qu'INFRA essaie l'app.

## Méthode (ce que fait le script)
1. **Volume** : `ffmpeg ebur128`, LUFS intégré. Pour `g`, la mesure porte sur la partie jouée de chaque extrait x (s0→s1, ou les parties `p`), moyenne pondérée par la durée. Pour `tg`, elle porte sur toute la minute tx. Gain = −14 − LUFS, borné [−12, +6], arrondi à 0,1.
2. **Grille du morceau** : tempo `tb` + début de l'export (`cale.json` → `debut`, sinon `temps.json`). On suppose la mesure 1 du projet au temps 0, en 4/4. Le « 1 » Ableton est `(−debut + 0,06) mod mesure`. Beat This! est passé sur la minute tx et une grille fixe y est ajustée (peigne temps − contretemps).
   - On garde `tb` si Beat This! le confirme (écart ≤ 0,15 BPM, ou score à `tb` ≥ 95 % du meilleur score). Sinon on prend le tempo mesuré et la confiance est plafonnée à 0,6.
   - Confiance : 0,95 si Ableton et Beat This! s'accordent à 40 ms près sur les temps et sur le « 1 ». 0,8 si l'accord se fait sur le « 1 » mais pas sur la phase : la phase mesurée est gardée, avec le « 1 » d'Ableton. 0,6 à 0,75 si le « 1 » diffère : celui d'Ableton est gardé. 0,6 pour Ableton seul quand Beat This! est faible (0,4 si le début de l'export est approximatif). 0,35 à 0,6 pour Beat This! seul (sans début connu, ou tempo automatisé).
   - `t0` = le « 1 » le plus proche de go (sinon at).
3. **Grille du sample** : Beat This! sur le 1er extrait x. On cherche le tempo de 55 à 190 BPM, au pas de 0,01 BPM après affinage. Le « 1 » est le temps des 4 qui a l'activation la plus forte.
   - Tempo attendu : `bpm[0]` (marqueurs de warp), ou `tb / 2^(dt/12)` (clip non warpé transposé), ou `tb`. Il y a accord si le tempo mesuré tombe à 3 % de l'un d'eux, ×½ ou ×2 compris.
   - Confiance : 0,85 si la mesure est nette, en accord et avec un « 1 » net. 0,55 si la mesure est nette, sans accord, mais avec un « 1 » net. 0,25 à 0,45 si elle est faible. Pas de `sg` quand il n'y a pas de pulsation (sons d'ambiance).
   - `t0` est en temps source (`x[1]` + temps dans l'extrait), le « 1 » le plus proche de s0.
4. **out** : seulement si la confiance de `tgd` est ≥ 0,6. Les phrases de 8 mesures sont comptées depuis le « 1 » le plus proche de `at` (INFRA pose ses samples sur un « 1 »). On retient le dernier début de phrase de 16 mesures (sinon de 8) qui tombe au moins 8 mesures après go et au plus tard 4 mesures avant la fin de tx. L'énergie n'est pas utilisée (simple et prévisible).

## Couverture et confiance
| Champ | Items | Confiance |
|---|---|---|
| `g`, `tg` | 254 / 254 | — ; `g` bloqué à +6 dB pour **66** samples (extraits très faibles, jusqu'à −43 LUFS) ; `tg` de −8,6 à +4,4 dB |
| `tgd` | 251 / 254 | 0,95 : 150 · 0,8 : 21 · 0,75 : 2 · 0,6 : 72 · 0,4 : 6 |
| `sg` | 237 / 254 | 0,85 : 153 · 0,7 : 1 · 0,55 : 49 · 0,45 : 9 · 0,35 : 9 · 0,25 : 16 |
| `out` | 237 / 254 | (dérive de `tgd` ≥ 0,6) |

Origine de `tgd` : Ableton + Beat This! d'accord : 155 · phase Beat This! et « 1 » Ableton : 44 · Ableton seul (Beat This! faible) : 36 · Beat This! seul : 10 · « 1 » différent : 6 · aucune : 3.
Accord des temps Ableton/Beat This!, une fois recalés de 0,06 s : écart médian 0,02 s, 161 morceaux sur 216 à 40 ms près.

## Vérification à la main (`verif.py`, pics bruts de Beat This! comparés à la grille)
| Item | Connu | Grille | Constat |
|---|---|---|---|
| LAVERNA / Honest | tb 78, bpm [129, 78] | tgd 78 · 0,95 ; sg 90,5 · 0,55 | morceau : 93 % des temps à 70 ms, « 1 » d'accord. Sample : temps bons (86 %) mais le « 1 » est flou (24 %), et 90,5 ≠ 129 (warp) → **douteux** |
| SHKADOV / Vapor Frames | tb 71, dt −3 | tgd 71 · 0,8 ; pas de sg | morceau : Beat This! entend du double temps (143), la grille à 71 tombe sur un temps sur deux, le « 1 » est d'accord. Sample d'ambiance sans pulsation → pas de sg (voulu) |
| HONNETE (MOREMI AJASORO) | tb 99, bpm [91, 99] | tgd 99 · 0,95 ; sg 91,34 · 0,85 | très net des deux côtés (≈ 90 % des temps et des « 1 » à 70 ms) : **cas modèle** |
| MARJOLAINE / Crystal Wave | tb 120, bpm [143, 120] | tgd 119,82 · 0,6 ; sg 71,4 · 0,85 | temps bons, mais Beat This! place le « 1 » un temps avant celui d'Ableton (16 % d'accord) → **à l'oreille**. Sample à demi-tempo de 143 |
| ABRICOTS / Haut | tb 121, dt 1 | tgd 121 · 0,95 ; sg 111,3 · 0,85 | morceau et sample nets (« 1 » à 71 % et 80 %) |
| ETOILES / RHEA | tb 120 | tgd 123,1 · 0,4 ; pas de out | Beat This! trouve un autre tempo, le « 1 » ne tient pas (8 %) → **douteux** |

## Cas douteux (détail dans `grille_detail.json` → `doutes`)
- **Sans tgd (3)** : F = mω²r, TROU NOIR / SENTIR, LDC13 / Connecté. Aucun début d'export connu et pulsation trop faible.
- **Tempo Beat This! ≠ tb (41)**, souvent de 0,2 à 0,5 BPM (68 → 67,5 ; 76 → 75,5 ; 120 → 119,8). Hypothèse : tempo du projet fractionnaire, arrondi par `temps.py` (la valeur exacte est dans le `.als`, que je n'ai pas relu, lecture de `Music` interdite). Gros écarts à écouter : DELOS (94 → 97,7), RHEA (120 → 123,1), DIAMANT (129 → 133,8), H-He (96 → 99), Andreï Markov (127 → 130,3), CATALAN (65 → 66,6).
- **« 1 » Ableton ≠ Beat This! (12)** : MARJOLAINE, CANDANA, BRUCE LEE, FRIOUL, COCO, MONETA, GALLIUM, ERIS, CONNECTE, LIBERTA, NASCAR, Ndrangheta. Le « 1 » Ableton a été gardé, avec une confiance de 0,6 à 0,75.
- **Écart de phase > 0,15 s (8)** : YOSHIMITSU, MONETA, R-PROCESS, MICROGRAVITE, INVESTISSEMENT, 500, Effort, Ndrangheta. La phase mesurée a été gardée.
- **Sans grille Ableton (13)** : tempo automatisé (AIRE) ou début d'export inconnu ; ce sont les grilles par Beat This! seul.
- **Samples** : 74 grilles sans accord avec le tempo attendu (souvent des enregistrements joués, ou warp) → confiance ≤ 0,55. 17 sans `sg` (pas de pulsation).

## Limites / à décider
- Le décalage de 0,06 s vient-il de l'encodage du fichier publié ou d'un biais du modèle ? Non tranché. Il est le même pour morceaux et samples (les deux grilles viennent de Beat This!), donc sans effet sur leur alignement mutuel. **À vérifier à l'oreille** sur 2 ou 3 transitions.
- `sg` n'est mesuré que sur le 1er extrait x (33 items en ont plusieurs) : sur un vieil enregistrement, le tempo peut dériver d'une partie à l'autre.
- Prochaine étape (avec le oui d'INFRA) : copier `samples-mix.json` dans `SITE/public/data/`, ou l'ajouter à `publie.py`, puis écouter 5 transitions.
