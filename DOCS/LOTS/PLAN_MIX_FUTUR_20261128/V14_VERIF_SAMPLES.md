# V14 — Vérification des samples au son (29/11/2026, Claude, agent vérification)

Lecture seule (projets Ableton, ~/Music). Aucun son joué, rien en ligne, samples.json non touché.
Méthode : spectre en demi-tons (55 Hz–3,5 kHz), fenêtres de 5 s de l'original, recherche de la meilleure
corrélation dans la minute publiée (étirement + transposition balayés). Seuil donné par le même original
contre des minutes d'autres morceaux (« bruit »). Extraits du site : copies locales
`SITE/_private/samples-extraits/extraits/<x>.m4a` (aucun téléchargement).
Outils et résultats : `INVENTAIRE_SAMPLES/_outils/plan_20261129/` (`verif.json`, `propositions_retires.json`, `absents_du_site.json`, `outils/`).

## Étape 1 — les deux cas d'INFRA

### a) PECHES « Soleil qui se lève » — INFRA a raison : un seul sample s'entend
| Sample | Piste | Activée | Fader | Automation volume | Score au son | Bruit | Verdict |
|---|---|---|---|---|---|---|---|
| Shinrai no kizuna | SAMPLE 2 | oui | 0 dB | aucune | **0,82** (calé à 0 s, sans transposition) | 0,11–0,19 | **audible — prouvé** |
| Rainy Saturday Coffee Break (Junko Ohashi) | Sample 1 | oui | −11,4 dB | −18,5 → −11,4 dB sur 32 temps | 0,25–0,43 | 0,33–0,44 | **inaudible — prouvé au son** (non détectable, au niveau du bruit) |
| (même Junko, 84 clips) | 2e « Sample 1 » | **non** | 0 dB | — | — | — | coupé |

- Clips : gain 0 dB, aucun clip désactivé, aucune enveloppe de clip ; racks à chaîne : chaînes actives à 0 dB ;
  pas de solo ; tout part au Master. Le projet dit donc « Junko joue, 11 à 18 dB sous Shinrai » : il est
  **caché sous le mix**. Témoin : la boucle de batterie Pelotas du même projet sort à 0,94, le détecteur marche.
- Cause : la chaîne ne lit pas le volume (catalogue sans fader ni automation) → tout clip non coupé = « audible ».
- Seuil proposé « caché sous le mix » : piste ≤ −10 dB sous la piste du sample principal (confirmé ici, 1 cas ;
  à recouper à l'étape 2).

### b) CYBERPUNK « LIN » — le sample affiché n'est pas dans le morceau publié
- **Même enregistrement, prouvé** : le fichier local `05 - I Had No Right.mp3` (Tom Pohlman, 174 s) et l'extrait
  du site `0s7RHkUAveg_9-318` sont identiques (corrélation 0,98–0,99, même vitesse, même hauteur, même calage).
- **Absent de la minute publiée, prouvé** : Pohlman (local ou extrait du site), avec la transposition −5 attendue
  ou tout balayage : 0,10–0,28 pour un bruit de 0,11–0,20.
- **Aucun son du projet `Ligne.als` n'est dans la minute de LIN** (10 sons : batterie, tambourin, basse, voix
  « Neuralink »… tous au niveau du bruit), alors que le même détecteur trouve la batterie de Soleil à 0,94.
- L'inventaire du 18/11 rapprochait Ligne → LIN par **nom proche (supposé)** (le catalogue l'affiche ensuite « exact, vérifié session crédits ») ; Ligne dure 139 s, LIN 199 s ; le fichier
  Pohlman retrouvé a « même nom, taille différente ».
- Verdict : **le projet rattaché à LIN est probablement le mauvais** (ou LIN vient d'une version de Ligne non
  sauvegardée) — supposé fort. Le sample de LIN reste à identifier ; retirer « I Had No Right » de LIN.

## Étape 2 — les 14 morceaux à plusieurs samples (30 samples)
Écart = niveau de la piste du sample − celui de l'autre sample du morceau (fader ou max de l'automation, groupe compris).
| Morceau | Sample | Écart | Son (bruit) | Verdict |
|---|---|---|---|---|
| PECHES · Soleil qui se lève | Shinrai no kizuna | +11,4 | 0,79 (0,21) | audible |
| | Rainy Saturday Coffee Break | **−11,4** | 0,43 (0,42) | **inaudible — caché** |
| BLACK STALLION · REUSSI | Slow Walkin | −1,4 | 0,71 (0,33) | audible |
| | Sunshine Of Your Love | **−18,9** | 0,29 (0,30) | **inaudible — caché** |
| | Sunshine Of Your Love (Mono) | −3,6 | 0,28 (0,31) | douteux |
| | Dirty Bay | +1,4 | 0,61 (0,48) | douteux (extrait ≠ fichier du projet) |
| ETOILES · MORPHEA | Lost In The Sky | +7,9 | 0,49 (0,33) | douteux |
| | Horns | −7,9 | 0,49 (0,49) | inaudible (extrait ≠ fichier du projet) |
| BALLADES · FLEXIBLE | Waterglide | +5,9 | 0,71 (0,49) | audible |
| | Zippo | −5,9 | 0,45 (0,26) | douteux (extrait ≠ fichier) |
| BALLADES · FRAZIER | Four Post Cards / Where Lovers Walk | 0 | 0,73 / 0,41 | audible / douteux |
| TROU NOIR · ECRAN TITRE | BIOS / Damn Right | +3,8 / −3,8 | 0,89 / 0,47 | audible / douteux |
| He 4.0026 · VESTA | Keyser Söze / Grant Steller | 0 | 0,92 / 0,57 | audible / douteux |
| 𒀭𒉣𒆠 + 𒁀𒆷𒂵 𒈜 · IEMANJA | Rue Modeste 4 / Time Station | 0 | 0,56 / 0,65 (bruit 0,62) | audible / douteux |
| D 2.0141 · CANDANA, H 1.008 · YOSHIMITSU, KALI · MOKONZI, NZAMBICI (×2) | tous | −7 à +7 | 0,51–0,88 | audible |

Seuil « caché sous le mix » ≤ −10 dB : **confirmé au son sur les 2 cas** (les deux inaudibles) ; aucun sample audible
au-dessous. Entre −5 et −10 dB : souvent douteux, à écouter.

## Étape 3 — les 254 samples (`verif.json`)
- (i) Clips audibles dans le projet : **253 / 254** (seul ERIS · Bloop n'a aucun clip actif).
- (ii) Au son : **187 audibles (prouvé)**, **10 inaudibles** (son négatif + raison dans le projet), **57 douteux**
  (son négatif mais projet normal ; détecteur limité sur sample très filtré, haché ou noyé — souvent des morceaux à
  un seul sample à 0 dB : à écouter par INFRA, pas à retirer).
- Les 10 inaudibles : Soleil · Rainy Saturday et REUSSI · Sunshine (cachés) ; ERIS · Bloop (aucun clip) ;
  LIN · I Had No Right, CERISES · Seul (Kilimangiaro), CERISES · Yeux Orangea mos (POKKA POKKA), ABRICOTS · Chaire
  de poule V2 (Wandering Days) — projets rapprochés par nom proche ; IMPRESSION · CONTEMPLATION (Be Safe),
  IMPRESSION · VAPEUR (VAPOR DRIVE), MORPHEA · Horns — extrait du site ≠ fichier du projet.
- (iii) Extrait du site = fichier local : **211 oui, 5 probables, 6 non, 32 sans fichier local** retrouvé.
- (iv) Sons musicaux sur piste active dans le projet mais absents du site : **77** (`absents_du_site.json`) —
  36 avec un lien YouTube mais non publiés, 34 sans lien (dont 16 d'albums absents de Samples : ALEXANDRIA, سَلام),
  7 retirés exprès (parlé, lien non valide…). Liste brute : le catalogue ne sait pas si chaque clip est coupé.
- Propositions pour `retires.json` (non appliquées) : `propositions_retires.json` — 4 à retirer (Soleil · Rainy
  Saturday, REUSSI · Sunshine −18,9 dB, ERIS · Bloop, LIN · I Had No Right), 6 à vérifier avant.

## Cause racine dans la chaîne
1. **Le volume n'était lu nulle part** (inventaire → temps.py → publie.py) : « clip non coupé » = « audible ».
   Un sample 11 à 19 dB sous l'autre passe pour joué (Soleil, REUSSI).
2. **Rapprochement projet ↔ morceau par nom proche, jamais vérifié au son** (15 morceaux) : LIN est relié à
   `Ligne.als`, dont aucun son n'est dans le morceau publié ; 3 autres morceaux dans le même cas.
3. Liens YouTube choisis sur le nom : 6 extraits sont une autre version que le fichier du projet.
Correctif proposé : lire `vol_db` / `vol_auto_db` du catalogue v3 dans temps.py (seuil −10 dB vs sample principal)
et faire de ce contrôle au son (`plan_20261129/outils`) une étape avant publication.

## Suite (29/11)
Outils : `INVENTAIRE_SAMPLES/_outils/plan_20261129/lin/` (exports_vs_lin, sons_vs_lin, ligne_large) et `sentir/presence.py`.
Morceaux entiers locaux : `SITE/_private/runtime/downloads/<album>/streams/`. Score = corrélation du spectre (1 = identique) ; bruit = même test sur des morceaux sans rapport.

### LIN (CYBERPUNK) — vrai projet **non retrouvé**
- Le master `3 MASTERS & EXPORTS/Albums/TRILOGY/BIG MIX/03 - LIN.aif` (22/07/2025 13:22, 199 s) = le morceau publié (1,00). Il est rangé sous Ligne par le **nom seul**.
- **Les 486 exports du catalogue** comparés au morceau entier : aucun ne colle (meilleur : Ramier 0,23 ; bruit médian 0,14, 99e centile 0,22).
- **Les sons des 47 projets candidats** (non reliés ou moyen/faible, tempo 128-142 ou 64-71, ou 165-235 s ; C FINI 135 BPM / 216 s compris) : aucun au-dessus du bruit (meilleur écart +0,13, ESSAIE MTL, prises de voix seulement).
- Tempo réel du morceau publié : ≈ 140 BPM (détecteur de temps), pas 135. Ligne.als (135 BPM, 139 s) : aucun de ses sons, même avec vitesse 0,85-1,15 et ±7 demi-tons, tous au niveau du bruit (`lin/ligne_large.jsonl`).
- Ligne.als est le **seul** projet enregistré entre le 19 et le 24/07/2025 (enregistré le 20/07 01:53, export le 22/07). Supposé : LIN a été exporté d'un projet jamais enregistré (ou effacé depuis). Les vrais samples de LIN ne sont pas lisibles dans un projet.
- À faire : retirer « I Had No Right » de LIN (déjà proposé) ; demander à INFRA de quel sample vient LIN.

### SENTIR (TROU NOIR) — vrai projet **trouvé** : `1 PROJETS/Archives 2025/SENTIR-1 Project/SENTIR.als`
- Sentir.als (126 s, 145 BPM, Setho) est en fait **MOREMI AJASORO · SENTIR** (125,8 s) : Setho y est à 0,78 / 0,58 / 0,71 (bruit 0,28-0,34). Dans TROU NOIR · SENTIR, Setho = 0,29-0,41 (bruit 0,34) : **absent**.
- SENTIR-1 (108 BPM, 191 s = 191,1 s publié) au son dans TROU NOIR · SENTIR :
  - Sounds of Solaris : **0,90** à 2,9 s (bruit 0,40-0,56) ; 2e fenêtre 0,50 (bruit 0,25).
  - Batterie RKU 108 : **0,83 à 160,0 s**, exactement sa place dans le projet (bruit ≤ 0,39) → l'export commence au temps 0 du projet.
  - Voix « 05 - FEEL » (piste Vocal −9,2 dB) : 0,45 (bruit 0,27) — voix, pas un sample affiché.
- Vrai sample de TROU NOIR · SENTIR :

| Fichier | Passage s0-s1 (s du fichier) | Entrée at | Transpo | Piste |
|---|---|---|---|---|
| `iTunes/Music/Compilations/SAMPLE/Sounds of Solaris.mp3` — « Sounds of Solaris », A Kind of Likeness (fichier de 37 min) | 215,0–275,6 | 0,0 s | 0 (warp 69,4 → 108 BPM) | Sample 1, −1,9 dB |
| idem | 277,6–370,2 | 35,6 s | 0 | idem |
| idem | 277,6–452,9 | 88,9 s | 0 | idem |
- Aucun lien YouTube connu pour Sounds of Solaris. À faire (après accord d'INFRA) : relier TROU NOIR 1 → SENTIR-1, MOREMI AJASORO 3 → Sentir.als, et remplacer Setho par Sounds of Solaris dans TROU NOIR · SENTIR (Setho reste dans MOREMI AJASORO).

### Page d'écoute des douteux
`INVENTAIRE_SAMPLES/ECOUTE_DOUTEUX_20261129.html` (+ dossier `ECOUTE_DOUTEUX_20261129/`, 51 extraits m4a, 40 s max).
- 63 cas : 57 « douteux » + 6 « à vérifier » (en tête). Pour chacun : pochette, sample, ton morceau, deux lecteurs
  (extrait du fichier du projet ; sinon extrait du site local `_private/samples-extraits`) et ta minute qui démarre à l'entrée (at − tx[1]).
  Si l'extrait du site diffère du fichier, un 3e petit lecteur « extrait publié ».
- 12 cas sans fichier local exploitable → extrait du site (les mix longs Star Stories, jungle mix, Wet Land, HOURGLASS… : le fichier local ne couvre pas le passage).
- Réponses : localStorage + « Copier mes réponses » → JSON `{y: {verdict, note, morceau, sample}}` ; 3 samples présents dans 2 morceaux ont la clé `y|album|n`.
- Générateur : `_outils/plan_20261129/outils/ecoute.py` + `ecoute_tpl.html`. Rien ne joue tout seul.
