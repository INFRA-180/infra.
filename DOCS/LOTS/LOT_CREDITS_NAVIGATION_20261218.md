---
date: 2026-12-18
type: LOT
état: en_cours
---

# Lot — Crédits : la page 14 sur le site (Claude)

Maquettes : `DOCS/maquettes/credits/` (non suivies), validée : `14_chemin.html` (12 symétrique + 13 navigation + écoute + Le chemin).

## Registre (phrases d'INFRA)
1. 17/12 « Oui » : garder la 14 pour la mettre sur le site. — fait, **en ligne v545** (`2625e516`)
2. 18/12 « c'était fait chez moi » : pas de nom de studio ; le studio, c'est chez INFRA, à Marseille. — fait : « Chez INFRA », « à Marseille, 234 jours de studio »
3. 18/12 « H2O, c'est pas de 2022 » : enlever la date de 2022 partout (aussi le panneau d'un morceau). — fait : retirée de credits.json et de llm/morceaux/he-4-0026/11.json ; règle des 180 jours dans `_private/tools/credits/build-credits.py` pour qu'elle ne revienne pas
4. 18/12 « Tu vérifies, vas-y » : go du plan (page 14 dans l'onglet Crédits, calculs dans le navigateur, écoute par le vrai lecteur, panneau d'un morceau inchangé sauf H2o, captures côte à côte avant « publie »). — fait, tests verts (npm test, code 0), 4 configurations sans erreur, sans son

## Règles
- Rien n'est commité ni poussé avant « publie » d'INFRA (un commit local part avec la publication auto).
- Le panneau V25/V26 d'un morceau ne change pas (sauf la date de H2o, demandée).
5. 18/12 « ça m'étonne que ce soit Jul… Freeze Corleone… vérifie bien » : vérifié, Freeze Corleone revient le plus (36 voix, featurings compris ; Jul 25). Cause : noms non regroupés et featurings rangés sous l'artiste principal ou la chaîne. — fait (regroupement dans credits-page.js) ; case « Freeze, 36 fois. » + nom entier dessous. INFRA parle de 4 albums : les données en montrent 3 entièrement ou presque avec lui (PBB 6/6, LDC13 5/7, ADC13 7/11) — 4e à demander.

## Écarts avec la maquette 14 (voulus)
- Studio « Chez INFRA » ; Freeze Corleone au lieu de Jul ; 130 artistes de voix (noms regroupés) au lieu de 148 ; 234 jours (date de 2022 de H2o retirée).
- Pas de lien « le récit » (le récit n'est pas sur le site). L'écoute passe par le lecteur du site ; le tiroir s'arrête au-dessus de lui.
- Les crédits des applications (13/12) restent sous la page.
6. 18/12 « Oui, publie » : — fait, en ligne audiofix545-20261218 (`88657b9e` H2o, `2625e516` page), déploiement vert, relu en ligne (Chrome/Safari, Mac/iPhone, sans son, aucune erreur). Reste : 4e album avec Freeze Corleone à demander ; écoute à vérifier à l'oreille par INFRA.
7. 18/12 « Taff les animations sur iPhone c'est pas très fluide » puis « Oui go » : (a) la fermeture redescend au lieu de disparaître ; (b) le calcul du jeu se fait en avance (1er « Le chemin » figeait l'écran) ; (c) fondu court entre deux fiches ; (d) la feuille suit le doigt vers le bas et se ferme (iPhone). — fait en local : fermeture visible, 1er « Le chemin » sans arrêt (0 au lieu de 0,6 s ralenti ×4), fondu 0,18 s, glisser vers le bas (lâcher court = remonte, long ou vif = ferme). En ligne v546.
8. 18/12 « Les animations globales pour aller de sections en sections » (iPhone, glisser entre onglets V19) : cause mesurée (iPhone simulé, ralenti ×4) = au lâcher, copie de toute la section quittée (Titres : 4 000 éléments) + construction de la nouvelle d'un coup ; Samples et Crédits chargés pendant le glissement. — fait en local, animation V19 inchangée : copie limitée à l'écran (textes identiques, vérifié sur 4 onglets), section voisine préparée dès que le doigt part, calculs Crédits gardés. Arrêt au lâcher : Titres→Favoris 0,33 → 0,22 s, Samples→Titres 0,25 → 0,13 s, Favoris→Crédits 0,15 s sans à-coup pendant le glissement. Reste : construire Samples / Titres / Favoris garde un court arrêt (garder les sections construites = gros chantier, à proposer). En ligne v546.
9. 18/12 « Fais le gros chantier, garde les sections toutes prêtes » : les onglets déjà construits ne se refont plus à chaque passage. — fait en local : Titres, Samples, Crédits, Applications gardés (un panneau chacun, caché) ; Titres ne met en page que les lignes à l'écran. Revenir : Crédits, Applications sans arrêt ; Titres 0,07 s, Samples 0,13 s (ralenti ×4). Favoris = autre page, construite la 1re fois. Recherche, playlists, page d'album de Samples, retour d'une page d'album vérifiés (Chrome/Safari, Mac/iPhone). En ligne v547.
10. 18/12 « dans les crédits toujours avoir possibilité d'écouter un son, que ce soit le samplé ou le sample » : chaque fiche (morceau, sample, artiste…) permet d'écouter le morceau d'INFRA et le sample d'origine. — fait en local : ▶ devant chaque ligne (morceau ou sample), « Écouter le sample » sur la fiche d'un sample, ▶ devant chaque sample d'un morceau ; le sample s'ouvre dans le lecteur des Samples, le tiroir reste dessous. Limite : les voix a cappella d'origine ne sont pas sur le site (samples.json n'en a aucune) : ▶ d'une voix joue le morceau d'INFRA. En ligne v547.
