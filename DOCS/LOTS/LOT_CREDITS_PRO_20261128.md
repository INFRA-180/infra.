---
date: 2026-11-28
type: LOT
état: en ligne v491 (681b8d3), 28/11 après le oui d'INFRA
agent: Claude (session « Crédits complets »)
---

# Lot Crédits pro (28/11/2026)

Vision (à valider) : **Mac et iPhone (les deux)** — chaque morceau a une fiche Crédits « pro » : ce qu'INFRA a fait
(arrangement, mixage, mastering, production), quand le projet a commencé (date et heure), avec quelle version
d'Ableton, les instruments, les plugins, les samples (lien vers la fiche Samples). Ouverte au clic droit / appui
long « Crédits », et dans une **section Crédits** du site.

## Registre

| # | Demande d'INFRA (28/11) | État |
|---|---|---|
| C1 | « Est-ce qu'on a mis clic droit les crédits sur une track ? » | **oui** (lignes, mini-lecteur, grand lecteur, albums) ; vérifié dans le navigateur local 28/11 |
| C2 | Montrer que c'est **INFRA** : arrangement, mixage, mastering, production | **fait** : « INFRA » en gras + rôles (morceau, album, onglet) |
| C3 | Les **samples** dans les crédits | **fait** : « Contient un sample de « … » » + « Voir dans Samples › » |
| C4 | **Version d'Ableton** | **fait** : 285 morceaux (outil `build-credits.py` corrigé) |
| C5 | **VST / plugins, instruments** | **fait** : chaîne de mastering visible, plugins repliés, instruments réellement joués (72 morceaux) |
| C6 | **Date et heure** de début du projet | **fait** : 285 morceaux (plus ancienne trace : dossier ou sons datés) + dernière session |
| C7 | **Lieu** si possible | aucune donnée dans les projets → « Marseille » |
| C8 | « en mode **pro** » | **validé** V26 (QCM 28/11 : « Oui, tel quel ») |
| C9 | Une **section Crédits** | **fait** : 7e onglet « Crédits » (QCM 28/11) |
| C11 | (via session Mix, 28/11) Mix : clic droit sur le nom du morceau sous la lecture → Crédits, avec **l'a cappella** et un **lien vers le morceau d'origine**, « seulement si on en a envie » | **fait côté crédits** : bloc « Voix » replié (121 morceaux, lien « Écouter l'original ↗ », aucun son) ; appel `InfraCredits.openTrack(slug, n)` ; point d'entrée dans le Mix = session Mix |
| C10 | Morceaux sans crédits | **14 relus** (ALEXANDRIA ×8, Mn 54.938, MgFeSiO, سَلام ×4) ; **18 restent** sans projet (AKIRA : 4 versions → choix d'INFRA ; 10 introuvables, peut-être sur le disque SAVE 1) |

## Qui fait quoi
- Cette session : données crédits (`_private/tools/credits/`, `public/data/credits.json`), `public/assets/js/credits.js`,
  entrées « Crédits » de `src/js/track-actions.js`, section Crédits.
- Ne touche pas : `public/assets/js/samples*.js`, `samples.json`, `INVENTAIRE_SAMPLES/_outils/` (session « Mix du futur »).

## Fait (28/11, local, non commité)
- Maquette V26 `DOCS/maquettes/MAQUETTE_CREDITS_PRO_V26_20261128.html` + `.md`, validée en QCM.
- Données : `_private/tools/credits/` — `sessions-audit.py` + `sessions-20261128.json` (heures, version, pistes, instruments), `voix-audit.py` + `voix-20261128.json`, `extras.py` → `source-extras-20261128.json` (14 projets relus en lecture seule), `build-credits.py` étendu → `public/data/credits.json`.
- Site : `credits.js` (V26 + page de l'onglet), `bibliotheque.js` (vue `credits`), `styles.css`, `index.html` (onglet), test `test-bibliotheque.js` (7 onglets).
- Vérifié dans le navigateur local : onglet, crédits d'album, de morceau, clic droit, largeur iPhone. Pas d'essai sur un vrai iPhone.
- Limites : instruments seulement si la piste joue vraiment ; liens des voix : 26 prouvés, les autres trouvés automatiquement ; « Depuis 2022 » vient du plus vieux projet (H2o, prises de 2022 reprises).
- **Fait (v492, INFRA « oui, branche-le »)** : la session (début, dernière session, Ableton, pistes, instruments joués) vient du catalogue commun. Reste au catalogue : ordre des effets par piste, chaîne du Master, sons Splice — demandé à la session Catalogue. Avant : `SITE_INFRA./CATALOGUE_MUSIQUE/catalogue.json` (354 projets, session « Catalogue Ableton », 28/11) au lieu des fichiers figés du 28/11, pour que les crédits se mettent à jour seuls.
- **v495 (28/11, « go » d'INFRA)** : AKIRA ← AKIRA 4 VOIX, EVOLUTION ← MITSUBISHI EVOLUTION, ΜΑΣΣΑΛΙΑ ← LA BONNE MERE, FREQUENTATION ← MAL FREQUENTER (choisis par INFRA, durée identique à la seconde). Catalogue relu au nouveau format (confiance, « MIDI »), doublon CONNECTE réglé. **Reste 14** sans projet : PKK, غَضَبٌ, Haut Do Brasil, LIME, 335I, ASTATE, URANUS, CENTAURUS A, LITCHI, DECOLLAGE, GAMETE, Crypto, Design 2, 花咲耶姫 → **chercher sur le disque SAVE 1** (INFRA d'accord ; disque non branché le 28/11).
- **v497 (29/11, oui d'INFRA)** : faux crédits de LIN (cyberpunk 3) et SENTIR (trou noir 1) retirés — projet trop court, vérifié à l'écoute par la session Mix ; un morceau relié seulement à un projet douteux du catalogue ne publie plus de crédits ; Splice découpé reconnu (catalogue). Restent 16 sans projet (les 14 + LIN, SENTIR).
- 29/11 : SENTIR (trou noir 1) ← SENTIR-1.als, choisi et vérifié à l'écoute (catalogue « exact », 191 s) ; MOREMI AJASORO 3 était déjà juste. **en ligne v499** (fea7bd85, 29/11, déploiement vert, vérifié en ligne). Restent 15 sans projet (les 14 + LIN) → disque SAVE 1.
