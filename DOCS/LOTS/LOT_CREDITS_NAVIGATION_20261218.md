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
