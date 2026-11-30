# Extraits V3 — fait (29/11/2026, Claude, agent EXTRAITS V3)

Lecture seule sur Music / Splice / projets. Aucun son joué, aucun git, rien envoyé en ligne, rien écrit dans `public/`.
Tout est dans `INVENTAIRE_SAMPLES/_outils/extraits_v3/`.

## En bref
- **226 samples sur 254 refaits depuis l'original local**, 28 gardent l'extrait actuel (repli).
- **221 fichiers .m4a**, 297 Mo (AAC 256 k, 44,1 kHz stéréo, faststart, fondus 0,03 s), noms `<y>_v3_<s0×10>-<s1×10>.m4a`.
- Durée présentée par sample (refaits) : **41 s en moyenne avant → 45 s après** ; plus court 25 s, plus long 92 s.
- Contrôle au son sur 5 cas : passage samplé retrouvé **à 0 ms près**, entièrement dans le nouvel extrait.
- `envoi_r2.sh` prêt, **non lancé**.

## Repère de temps (décalage)
Le décalage local − source est mesuré pour chaque sample : l'extrait actuel est retrouvé dans le fichier local
(énergies en 24 bandes, puis affinage sur l'onde). Résultat : presque tous les extraits actuels avaient déjà été
découpés dans les mêmes fichiers locaux, donc le décalage est nul (corrélation 0,95–1,0).
Seuls deux décalages : **LUNE DE SANG (−30 s**, le fichier local n'a pas les 30 premières secondes de la version
publiée) et DELOS (+0,12 s). Aucune différence de vitesse n'a été retenue (REVEILLE TOI : vitesse 1 ; CONNECTE au
×1,03 : pas trouvé, donc repli).
Dans `extraits_v3.json`, s0, s1, p, x sont **déjà dans le repère du fichier local** ; `decalage_s` est donné par item
et `sg` y est déjà décalé (bpm, t0, conf) quand la grille est fiable. Pour la mise en ligne : sg_nouveau.t0 = sg.t0 + decalage_s.

## Début de l'extrait
| Départ | fenêtres |
|---|---|
| début du fichier (passage dans les 2 premières mesures ou s0 ≈ 0) | 161 |
| phrase de 4 mesures avant s0 (grille fiable, conf ≥ 0,5) | 40 |
| phrase de 8 mesures (quand 4 mesures < 8 s) | 15 |
| attaque la plus forte entre s0 − 12 s et s0 − 3 s (sans grille fiable) | 18 |
| début + fin du fichier (fichier entier plus court que 30 s) | 1 |

Fin = max(dernier passage + 4 s, début + 30 s). Si le fichier finit avant, on recule d'une phrase.

## Plusieurs passages (champ p)
- **22 extraits continus** (premier → dernier passage ≤ 90 s), dont Soleil qui se couche · Kuroi yuki (0 → 44,6 s).
  Attention, le site lit `x[qi]` pour chaque passage : l'entrée x est donc **répétée** pour chaque passage.
- **9 gardent les coupes** (> 90 s) : PANAREA, IKÚ, CERES, OU JE VEUX, RM, 120u, Obscur, VOIR, Reflexion.

## Replis (28)
- Exclus par INFRA (4) : LIN, ERIS · Bloop, REUSSI · Sunshine (yymQaMrb2VA), Soleil qui se lève · Rainy Saturday.
- Autre version (`meme_version = non`, 6) : CONTEMPLATION, VAPEUR, MORPHEA, FLEXIBLE, TWINGO, REUSSI · Dirty Bay.
- Pas vérifiés ni fichier local (16) : H et 22 A 6 (Marvellus), OYÁ, MONETA, PLASMA, TELLER ULAM, SUPERNOVA, NOMMO,
  JULABES, 500, IMHOTEP, 14, Pedicure, Machinal, Choqué, Guernesey.
- Version « probable » mais introuvable au son (2) : CONNECTE et Connecté (HOURGLASS, corrélation 0,34).

Ajout : 14 samples sans vérification sur leur propre titre (versions INSTRU, X30 et SAOTOME de CYBERPUNK, SENTIR,
Chaire de poule V2, Atlanta INSTRU, Favora, Pas Bandit) utilisent le fichier vérifié du **même sample sur un autre
titre** (champ `verifie_via`), confirmé par corrélation (0,98–1,0).

## Contrôle au son (`controle.json`)
L'extrait actuel et le passage samplé seul sont cherchés par corrélation dans le nouvel extrait :
| Cas | passage attendu → trouvé | écart |
|---|---|---|
| Shajar al-Durr · The Astounding Eyes of Rita | 9,75 s → 9,75 s (extrait 30 s) | 0 ms |
| Soleil qui se couche · Kuroi yuki (2 passages, continu) | 5,7 → 5,7 s ; 37,3 → 37,3 s | 0 ms |
| LUNE DE SANG (décalage −30 s) | 0,6 → 0,6 s | 0 ms |
| X30 (RUE DE PARIS) | 10,23 → 10,23 s | 0 ms |
| CERES (2 coupes) | 10,08 → 10,08 s ; 12,39 → 12,39 s | 0 ms |
Vérification sur tous les samples refaits : chaque passage est entièrement dans son extrait (0 hors).

## Problèmes / à savoir
- 2 extraits < 30 s parce que le fichier local entier est plus court : VESTA (28,8 s), ORANGE (24,9 s).
- DELOS : corrélation moyenne (0,61), décalage +0,12 s, à écouter.
- `extraits_v3.json` contient aussi `fichier_local` (chemin privé) : ne pas le copier dans `public/`.
- Après l'envoi R2, il faudra mettre `s0, s1, p, x` et `sg` de `extraits_v3.json` dans `samples.json` / `samples-mix.json`.

## Fichiers
`v3.py` (fabrication), `controle.py`, `fin.py` (résumé + script d'envoi), `extraits_v3.json`, `controle.json`,
`resume.json`, `run.log`, `envoi_r2.sh` (à lancer depuis `SITE`, 221 envois, après accord d'INFRA).
