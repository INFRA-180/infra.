---
date: 2026-12-13
type: registre + brainstorming
état: EN LIGNE v515 (audiofix515-20261213, 5785dd56, déploiement 49120521556 vert, relu en ligne le 13/12)
agent: Claude
base: v514 (origin/codex/beta-site 9681faf0) — le codex/beta-site local a 5 commits de retard
---

# Lot « Samples V2 » — registre et brainstorming du 13/12/2026

## Registre des demandes d'INFRA

| # | Demande | Où | État |
|---|---------|----|------|
| 1 | Présentation de la section Samples : « c'est parfait », on garde | les deux | VALIDÉ (ne pas toucher) |
| 2 | 5 mix préparés au lieu d'un seul « Tout le Mix » ; le réglage « 4 mesures · Auto » reste à droite | les deux | VALIDÉ (les 5 mix ci-dessous) |
| 3 | En descendant à la souris ou au trackpad, la page part un peu à gauche ou à droite : vérifier les gestes | Mac | VALIDÉ A (coupé dans Samples, plus strict ailleurs) |
| 4 | Page d'un album : un bouton ▶ par sample, voir qu'il joue, avec sa durée, sans ouvrir le plein écran ; toucher la pochette = plein écran | les deux | VALIDÉ A (le sample seul) |
| 5 | Une seule police sur tout le site : Antique Olive simple partout, gras si besoin, plus de Nord pour les titres | les deux | VALIDÉ (licence à vérifier) |
| 6 | Dire ce qui est automatique et ce qui est fait à la main | — | répondu (§ 5) ; « mode automatique, je valide » |
| 7 | Qualité de tes morceaux dans le Mix pas bonne : pourquoi ? Pourquoi ne pas couper sans dupliquer, en code ? | les deux | VALIDÉ A : lire le vrai fichier sans copie ; baisser les samples plutôt que tes morceaux ; écoute comparée avant de coder |
| 8 | Tout noter dans un .md et continuer le brainstorming | — | fait (ce fichier) |
| 9 | Maquette | les deux | VALIDÉE le 13/12 avec retouches : `DOCS/maquettes/samples-v2/` |
| 10 | Plus d'encadrés (pastilles arrondies, contours) ; une barre de lecture fine sous ce qui joue, samples et un peu partout | les deux | fait dans la maquette (v2) |
| 12 | Police : « vérifie bien qu'elle s'intègre en code » | les deux | analysé (§ 7) |
| 13 | iPhone, page d'un album : comment montrer le lien sample → ton morceau ? (doute, pas grave) | iPhone | brainstorming (§ 8) |
| 14 | Police : « une police similaire, lisible, pas ennuyeuse, libre de droits, et on fonce » | les deux | maquette § 5 : Bricolage Grotesque (recommandée, citée comme proche d'Antique Olive), Instrument Sans, Schibsted Grotesk — toutes OFL ; choix d'INFRA attendu |
| 15 | iPhone : maquette avant de valider le lien sample → morceau | iPhone | maquette § 4 : A rangé par morceau, B deux pochettes ; choix d'INFRA attendu |
| 16 | Le reste : validé ; « d'abord maquette », puis on envoie | les deux | en attente des choix 14 et 15 |
| 17 | « C'est parfait » : Bricolage Grotesque retenue | les deux | VALIDÉ (à confirmer en une ligne) |
| 18 | iPhone : version B (deux pochettes) préférée à A, plus lisible malgré la pochette déjà en haut | iPhone | VALIDÉ B |
| 19 | B : toucher une pochette = jouer là où le sample commence (pochette du sample : le sample ; pochette de l'album : ton morceau là où le sample entre) ; toucher l'autre pendant la lecture = bascule ; celle qui joue passe au premier plan, l'autre derrière (comme les piles) | iPhone | maquette faite (§ 4 de la maquette) |
| 20 | Barre de lecture sous la ligne : toujours là (navigation), touchable pour avancer / reculer, coupée en deux (le sample, puis ton morceau) | iPhone + Mac | maquette faite |
| 21 | Plein écran = toucher le texte de la ligne (A) ; à la fin du sample ton morceau enchaîne (A) ; barre en deux aussi sur Mac (A) | les deux | VALIDÉ, dans la maquette |
| 22 | « Bricolage Grotesque, c'est un nom bizarre » : remarque sur le nom seulement (il ne s'affiche nulle part) | — | noté |
| 11 | La police paraît coupée par endroits | les deux | cause prouvée : Antique Olive déclare une hauteur plus petite que ses lettres (majuscule accentuée 14,4 px pour 12 px déclarés à 16 px) → haut rogné dans les lignes « … ». Corrigé par `ascent-override: 96 %; descent-override: 24 %` dans le @font-face ; à reprendre tel quel sur le site |

À clarifier : « mode automatique, je valide » compris comme « l'automatisation actuelle convient ».
Autre lecture possible : « les choix A recommandés sont validés ». À confirmer par INFRA.

## 1. Gestes : la page glisse de côté en descendant (Mac)

- **Prouvé en lisant le code, pas encore mesuré.** `public/assets/js/bibliotheque.js`, écouteur `wheel` (vers
  la ligne 2100) : `leansX(e)` lance le changement d'onglet dès que |deltaX| ≥ |deltaY| sur **un seul**
  événement. Au début d'un défilement au trackpad ou à la Magic Mouse, le premier événement a souvent un deltaY nul
  et un petit deltaX. `tabSession` translate alors `main` de côté et bloque le défilement (`preventDefault`).
  Il ne rend la main qu'après 8 px verticaux. D'où l'aller-retour gauche-droite.
- `inSamples(e)` n'exclut que le lecteur de samples ouvert, pas la page Samples.
- Proposition :
  - **A (recommandé)** : dans Samples, plus de changement d'onglet au glissement. Ailleurs, rien ne bouge tant
    que le geste n'a pas fait environ 15 px de côté avec au moins deux fois plus de côté que de vertical.
  - B : seulement le seuil plus strict.
  - C : glissement d'onglet coupé partout.

## 2. Les 5 mix (VALIDÉ)

Une ligne de 5 piles (même dessin que la pile actuelle), le réglage « 4 mesures · Auto » reste à droite.
Calculés par le site à partir de `samples.json` (tempo `tb`, année `an`), rien à la main :

1. **Tout le Mix** — ordre au hasard (l'actuel).
2. **Montée** — du plus lent au plus rapide.
3. **Voyage dans le temps** — du sample le plus ancien au plus récent (53 samples sans année : à la fin ou
   écartés, à décider).
4. **Nuit** — tempos lents seulement (seuil à régler, vers 100 BPM).
5. **Énergie** — tempos rapides seulement (vers 120 BPM et plus).

Code : `samples.js`, `mixHead()` (vers la ligne 803) produit aujourd'hui une seule pile.

## 3. Bouton ▶ sur chaque sample d'un album

Aujourd'hui (`pairsHtml`, `pairClick` → `openPair`) : toucher une ligne ouvre toujours le plein écran.
Proposition :
- un petit ▶ par ligne, qui devient ‖ pendant la lecture ;
- un trait fin de progression et le temps « 0:12 / 0:45 » (la durée vient des fenêtres `w` ou de `s1 − s0`) ;
- un seul son à la fois, le lecteur du site se met en pause ;
- toucher la pochette (ou la ligne) = plein écran, comme avant ;
- iPhone : zone de toucher d'au moins 44 points.
- À choisir : A (recommandé) le sample seul · B le sample puis ton morceau (comme le plein écran).

## 4. Polices (VALIDÉ : Antique Olive simple partout)

État actuel (v514) :
- texte : **Avenir Next** (Mac et iPhone seulement ; Windows et Android → Arial) ;
- titres : **Antique Olive Nord Bold**, la seule police intégrée au site (`assets/fonts/antique-olive-nord.woff2`) ;
- **« Antique Olive » simple** utilisée à plusieurs endroits (`styles.css`, `samples-mix.css`, `samples.js`)
  mais **pas intégrée** : supposé visible chez INFRA parce qu'elle est installée sur son Mac, Helvetica/Arial ailleurs ;
- Georgia (page Sphragis), police système Apple (2 endroits), police à chasse fixe pour le code.

Décision d'INFRA : **Antique Olive simple partout**, en gras si besoin, plus de Nord.
À faire : vérifier la licence web d'Antique Olive (police commerciale) avant de l'intégrer. L'idée : intégrer
la normale et la grasse en woff2, retirer la Nord et Avenir. Question : on garde la police à chasse fixe pour le code ?

## 5. Automatique ou à la main

Automatique :
- Music → flux audio sur R2 + catalogue (veilleur launchd `watch-itunes-r2-catalog.js`) ;
- pages d'album, référencement, téléchargements, crédits ;
- nouveaux samples lus dans les projets Ableton par `_private/tools/auto/orchestre.py`, avec la page de
  validation, puis mise en ligne seulement après « Tout publier » ;
- volumes du Mix (`samples-mix.json`).

À la main (chiffres de la copie locale, qui a 5 commits de retard) :
- 53 samples sans année, 10 sans artiste ;
- 11 samples « à retrouver », 28 calages à vérifier, 19 extraits faibles ;
- environ 199 lignes dans `covers_missing.txt` ;
- quelques corrections dans `corrections.json`, le numéro de version (`npm run bump`).

## 6. Qualité de tes morceaux dans le Mix

Ce n'est **pas** le quota de 10 Go qui a guidé ce choix : les « minutes » de tes morceaux ne pèsent qu'environ 0,5 Go.
Trois causes, de la plus probable à la moins probable (supposées, à confirmer à l'écoute) :

1. **Le volume est baissé.** Le Mix met tous les sons au même niveau (−16 LUFS, `samples-mix.json`). Tes
   morceaux y sont baissés d'environ 5 dB en moyenne (−10,6 dB au plus). Un morceau plus bas paraît plus terne et
   moins bon, alors que le lecteur normal le joue à plein niveau. Cause la plus probable de l'impression.
2. **Ton morceau est encodé deux fois.** Le Mix ne joue pas ton fichier : il joue « la minute » coupée par
   `INVENTAIRE_SAMPLES/_outils/extraits_morceaux.py`. Ce script relit le flux publié (déjà en AAC 320 k), puis
   le **ré-encode en AAC 256 k**. Deux compressions à la suite et un débit plus bas : perte réelle, surtout
   dans les aigus et la reverb.
3. **La chaîne d'effets.** Le limiteur de sortie (seuil −1 dB) travaille pendant les croisements, et
   les effets (reverb, filtre) ajoutent leur couleur. Effet faible hors des transitions.

### Pourquoi ne pas couper sans dupliquer ?

C'est possible, et le code en a déjà le principe : sans `tx`, le site lit le fichier entier en flux (repli).
- **Idée A (recommandée)** : le Mix lit directement ton flux AAC 320 complet, positionné à l'entrée du sample
  (le serveur R2 accepte les lectures par morceaux, donc seule la partie jouée est chargée). Plus de copie,
  plus de ré-encodage, plus de fichiers `t/` à tenir à jour. À vérifier : temps de démarrage sur iPhone, et
  précision du calage des transitions (préchargement quelques secondes avant).
- **Idée B** : garder les minutes, mais coupées **sans ré-encoder** (copie directe du flux). Qualité
  identique à l'original, mais toujours des doublons.
- **Volume** : au lieu de baisser tes morceaux, baisser plutôt les samples, ou garder ton morceau à plein
  niveau hors des croisements.
- Avant de coder : une écoute comparée (même passage, lecteur normal / Mix) pour savoir laquelle des trois
  causes s'entend vraiment.

## Décisions du 13/12 (INFRA : « Oui, tout en A »)

- Gestes : A. Bouton ▶ : A (sample seul). Qualité : A (vrai fichier, sans copie). Volume : A (baisser les
  samples). Écoute comparée avant de coder : A.
- Reste ouvert : police à chasse fixe pour le code (gardée par défaut), licence web d'Antique Olive.

## Prochaine étape

Maquette (5 mix, bouton ▶ sur les lignes d'album, police Antique Olive) après le « go » d'INFRA ;
en parallèle, écoute comparée lecteur normal / Mix sur un même passage.

## 7. Police Antique Olive dans le code (13/12)

- **Lettres présentes** (mesure dans le navigateur, police du Mac d'INFRA) : tout le français, « π », « ’ », « … »,
  « « » », « · ». **Manquent** : la flèche « → » (très utilisée : « 1961 → 2026 »), le japonais, le grec (Μ, Σ, ω),
  le cunéiforme (𒀭𒉣𒆠), les lettres « fantaisie » (𝒿𝒶𝓂, 𝕊𝕖𝕝). Pour ces caractères, le navigateur prend tout seul une autre
  police, lettre par lettre : rien ne casse, seule la flèche se verrait. Proposition : dessiner la flèche (petit SVG ou
  caractère d'une police système fixée) ou la remplacer par « – ».
- **Hauteur des lettres** : corriger dans le @font-face (`ascent-override: 96 %; descent-override: 24 %`), sinon les
  accents sont rognés (prouvé le 13/12).
- **Intégration** : fichiers woff2 (normale + grasse) dans `public/assets/fonts/`, `font-display: swap`, réduits aux
  lettres utiles (≈ 30-40 Ko chacun, à mesurer), préchargés. Retirer Avenir, Georgia, la Nord et les polices système des
  feuilles de style et de `samples.js`.
- **Licence (à régler avant la mise en ligne)** : la police installée est la version Adobe « Antique Olive Std »
  (licence de bureau). Adobe Fonts semble l'offrir pour le web (abonnement Creative Cloud, police servie par Adobe,
  pas par le site). Héberger soi-même les fichiers demande une licence web achetée chez Linotype/Monotype ou un revendeur.
  Note : la Nord est **déjà** hébergée par le site (`antique-olive-nord.woff2`), même question.
  Sources : typewolf.com/antique-olive ; helpx.adobe.com/fonts/web/font-licensing ; community.adobe.com (2015).

## 8. iPhone : montrer « ce sample → ton morceau » (brainstorming)

Sur la page d'un album, toutes les lignes ont la même pochette pour ton morceau (celle de l'album) : la répéter
n'apprend rien. Pistes :
- **A (recommandé)** : regrouper par ton morceau, comme le mur des samples. Un titre de groupe « 01 MARJOLAINE · 120 BPM »
  (avec ▶ pour écouter ton morceau là où le sample entre), puis la ou les lignes de samples dessous (pochette, titre,
  artiste · année, ▶ durée, barre). On lit « ces originaux → ce morceau » d'un coup d'œil, sans flèche.
- B : deux petites pochettes côte à côte (le sample, puis ton morceau, point rouge entre les deux), titres dessous.
- C : garder la ligne actuelle « ↳ MARJOLAINE à 0:00 ».

## 9. Police libre (13/12)

Antique Olive abandonnée (licence). Candidates libres (SIL OFL : usage commercial et hébergement sur le site permis),
chargées depuis Google Fonts **dans la maquette seulement** ; sur le site, fichiers woff2 hébergés dans `public/assets/fonts/`
(téléchargement à demander). Aucune des trois n'a la flèche « → » dans le jeu chargé : la dessiner.
Sources : madegooddesigns.com/antique-olive-font-alternatives (Bricolage Grotesque, dont la description cite Antique Olive).

## 10. iPhone B : deux pochettes vivantes et barre en deux (brainstorming 13/12)

- Deux pochettes qui se chevauchent ; celle qui joue vient devant (petit glissement, comme les piles du Mix).
- Toucher la pochette du sample = le sample, au début du passage pris ; toucher celle de l'album = ton morceau, là où le
  sample entre. Pendant la lecture, toucher l'autre = bascule immédiate (même logique que le face à face actuel).
- Barre toujours visible sous la ligne, en deux parties de longueur proportionnelle : à gauche le sample, à droite ta
  minute ; un petit écart rouge entre les deux. Trait fin (3 px) mais zone de toucher de 44 pt ; elle s'épaissit
  pendant qu'on glisse le doigt, avec le temps affiché. Toucher ou glisser dans une moitié = cette voix, à cet endroit.
- Questions ouvertes : le plein écran (avant : toucher la pochette) → toucher le texte de la ligne ? ; à la fin du sample,
  enchaîner sur ton morceau ? ; même chose sur Mac ?

## 11. Code (13/12, « Oui, code » + « la qualité aussi »)

Branche `samples-v2-1213` (copie `.claude/worktrees/samples-v2`, partie de v514), 3 commits, `npm test` vert (27 contrôles),
version audiofix515-20261213. Vérifié au navigateur intégré, page muette (1280 et 390 px) : 5 mix, lecture sur place,
bascule pochette, barre en deux (toucher, glisser), plein écran par le texte, enchaînement, arrêt en quittant la page.
- Geste Mac : `bibliotheque.js` (seuil 12 px et 2× ; Samples exclu).
- 5 mix : `samples.js` (`MIXES`, `mixHead`, `forceSort`, tri `year`) ; Nuit descend en tempo, Énergie monte.
- Lecture sur place : lecteur ouvert caché (`st.inline`, classe `sx-inline`), `paintInline`, `bindPairBars`, `promote`.
- Qualité : `useTx` → vrai fichier par défaut, minute tx en secours 2 min ; `levelOf` : ton morceau à 1, sample g (− tg si tg > 0).
- Police : `assets/fonts/bricolage-grotesque-*.woff2` + OFL ; Nord supprimée ; 47 préchargements et `sw.js` mis à jour.
**À faire au moment de la mise en ligne** : le générateur privé des pages d'album
(`_private/tools/sync-itunes-r2-catalog.js`, lignes ~1974 et ~2090) précharge encore `antique-olive-nord.woff2` :
remplacer par `bricolage-grotesque-latin.woff2`, sinon les prochaines pages d'album le redemandent (404 sans gravité).
À écouter par INFRA : qualité et volume du Mix (vrai fichier, morceau non baissé) ; démarrage de ton morceau sur iPhone.

## 12. Ajout du 13/12 (en cours de code) : 6 mix, réglage en haut, alignement

INFRA : « sur Mac, rajoute un mix aussi des samples, t'en mets 6 ; 4 mesures Auto à côté de couper et mix en haut ;
aligner les mix par rapport aux albums ». Fait :
- 6e mix « Les originaux » : les samples d'origine seuls, au hasard, sans tes morceaux (lecteur des Samples, `solo`).
  **Interprétation à confirmer par INFRA.**
- « 4 mesures · Auto » dans la barre du haut, à côté de ✂ et ∞ (Mac) ; au-dessus des mix sur iPhone.
- Les mix prennent la même grille et la même taille de pile que les albums : alignés colonne par colonne (écart
  mesuré 0 px à 1280 px), automatiquement quelle que soit la largeur.

## 13. En ligne (13/12)

Oui d'INFRA → poussé `5785dd56` sur `codex/beta-site` (avance rapide depuis v514), déploiement vert, relu en ligne :
version audiofix515, 6 mix, police Bricolage servie (200), page D 2.0141 préchargeant la nouvelle police.
Générateur privé `_private/tools/sync-itunes-r2-catalog.js` mis à jour (préchargement Bricolage, 2 lignes).
À faire par INFRA : écouter le Mix (qualité, volume), démarrage de ton morceau sur iPhone, confirmer « Les originaux ».
Copie principale `SITE/` : 9 commits locaux d'une autre session (lot Applications, non poussés) → pas touchée ; elle est
en retard de ce lot, à réunir par cette session-là.

## 14. Ligne « Albums » (13/12, v516)

Demande d'INFRA : départager mix et albums par une ligne et un mot, sans rien déplacer. Ligne fine + « ALBUMS », hors du flux dans l'espace libre ; albums mesurés au même pixel (Mac 1280, iPhone 390). En ligne, vérifié (déploiement 49133413162).

## 15. Deux mix de plus, « Les originaux » en entier (13/12, v517, pas en ligne)

- Demande d'INFRA (transmise par la conversation Applications) : « ajoute deux mix … pour remplir le trou » ; puis « que le mix originaux soit le deuxième et que ce soit les morceaux entiers pour avoir une playlist des samples en entier ».
- Trou mesuré : écran 1512 px = 8 colonnes, 6 mix. Ajoutés : **Années 70** (1970-1979, la décennie la plus samplée, 46 sons) et **Groove** (100-119 BPM, entre Nuit et Énergie).
- Jamais de ligne à moitié vide : si les mix débordent, seules les lignes pleines restent (8 à 1512, 6 à 1280, 6 sur iPhone).
- **Les originaux** en 2e : vidéo YouTube du morceau d'origine, du début à la fin, puis la suivante (vérifié, son coupé : 3:09 entier).

## 16. Playlists de sons entiers (13/12, demande transmise par Applications, à cadrer)

Mots d'INFRA : « une playlist du coup, un mix, tous mes sons, et les sons mélangés bien entiers. Et du coup, dans le mode playlist, faudrait avoir ces playlists là aussi… si t'as juste envie d'écouter les sons, que de les samples, tu peux les rajouter dans la playlist. Dans l'onglet » (coupé). v517 en ligne (déploiement 49143713642, vérifié). Questions posées, rien codé.
- Suite (13/12, Mac) : « On va avoir des sauts sur les présentations aussi… dans le titre, que tu puisses les afficher sous forme… c'est une liste et c'est pas très lisible, peut-être avoir une vue ensemble plus rapide. Favori, il faut que tu refasses aussi la mise en page parce qu'il est trop centré… dans playlist, rajouter ça. »
  - R1 · Titres : une vue d'ensemble plus rapide que la liste (Mac) — maquette d'abord.
  - R2 · Favoris : mise en page trop centrée, à refaire (Mac) — maquette d'abord.
  - R3 · Playlists : y ajouter les playlists de samples (Les originaux, mélange tes morceaux + originaux en entier).
  - R4 · « des sauts sur les présentations » : sens à confirmer (la page qui saute ?).
  - Maquette `DOCS/maquettes/titres-favoris/index.html` (Mac, vraies données) : Titres A par album / B pochettes, Favoris pleine largeur, Playlists + « Les originaux » et « Tout mélangé ».
  - **VALIDÉ (13/12) : Titres A, par album** (« Oui, la A »). Favoris, Playlists : montrés, pas encore validés. Questions R4 (sauts), « Tout mélangé », ajout d'un sample à une playlist : restées sans réponse.
  - Demande (13/12) : « En titre, tu peux rajouter aussi l'année de l'album » → année dans Titres (en-tête de l'album et colonne album de la liste). Source : `metadonnees.json` (album-meta.js), écrite dans `data/tracks.json` (`year`) ; générateur privé corrigé (`albumYear`).
  - **Codé, v518, pas en ligne** : Titres « Par album | Liste » (pochettes 400 px, 3 colonnes Mac, 1 iPhone), Favoris pleine largeur aligné à gauche (Mac) + phrase d'aide quand c'est vide, carte « Les originaux » dans Playlists (lance les morceaux d'origine en entier).
  - Gardé tel quel : titre « Favoris » sans nombre ni durée (décision antérieure, protégée par `test-favorites-page-ui.js`).
  - **Pas fait : « Tout mélangé »** (tes morceaux + originaux en entier). Le lecteur joue « la minute » de ton morceau : 60 s codées en dur à ~20 endroits du moteur du Mix (fondus, barre, enchaînements). Le passer en morceau entier = un vrai chantier du moteur, à faire à part.
  - v518 en ligne (déploiement 49145317816, vérifié : version, `year` ×33, code Titres/Playlists).

## 17. Playlists refaites (13/12, à cadrer — rien codé)
Mots d'INFRA : « samples originaux, faut que tu marques samples originaux. Et plutôt, supprime mes 4 playlists d'origine… 8. 4 que mes musiques libres, genre nuit, lent, rapide, mélange. Ou par album… Et 4 autres mélangés avec les samples. Donc une que les samples, une autre tous les samples que toutes mes musiques. Bien sûr mise à la suite, mais tu pourrais mettre en aléatoire si tu veux. Et 2 autres libres, mais mélangés. »
- P1 · Renommer « Les originaux » → « Samples originaux ».
- P2 · Retirer du site les 4 playlists ☾ ☀ ❄ 𓅃 (à confirmer : suppression).
- P3 · 4 playlists de tes morceaux seuls (nuit, lent, rapide, mélange — ou par album).
- P4 · 4 playlists mélangées avec les samples : samples seuls ; tous les samples + tous tes morceaux à la suite (aléatoire possible) ; 2 libres mélangées.
- Constats : tempo connu pour 238 morceaux sur 303 (via samples.json `tb`) ; 65 à mesurer. Les playlists « mélangées en entier » demandent que le lecteur joue tes morceaux en entier (minute codée en dur, § 16).
- **Décisions d'INFRA (13/12, QCM)** : retirer ☾ ☀ ❄ 𓅃 du site (ils restent dans Musique) ; tes sons **par tempo** (Nuit, Groove, Énergie, Mélange ; 65 tempos à mesurer) ; « à la suite » = **sample puis ton morceau**, paires au hasard ; 2 libres mélangées = **Voyage dans le temps + Années 70**.
- Nom (13/12, INFRA : « plutôt sample + INFRA ») : la playlist « l'original puis ton morceau » s'appelle **Samples + INFRA**.
- « Oui, code » (13/12). Fait : tempo de **271 morceaux sur 303** lu dans les projets Ableton (`INVENTAIRE_SAMPLES/_outils/tempos_morceaux.py` → `tempos_morceaux.json`), écrit dans `data/tracks.json` (`bpm`) ; générateur privé corrigé (`trackBpm`).
- INFRA : « télécharge toutes les musiques qu'on n'a pas retrouvées en local » (32 morceaux sans projet : tout ALEXANDRIA, 5 de سَلام…). Essai d'une mesure du tempo à l'oreille de la machine (ffmpeg + Node, rien installé) : **8 justes sur 16** morceaux connus (erreurs de double/moitié et d'autres) → pas fiable, pas utilisé, outil supprimé. Ces 32 vont seulement dans « Mélange ».
- INFRA : « dans les playlists… quand t'as un sample, l'affichage sample, sinon classique » puis « dans les samples, pas d'affichage dédié en mode playlist… lecture simple, sans prise de tête ». À trancher : un original entier n'existe que sur YouTube (vidéo).
- INFRA (QCM) : sample en playlist = **l'original entier, son seul** ; 32 tempos = **installer un vrai outil**. librosa installé à part (`.venv-tempo`) et essayé sur 16 morceaux connus : 9/16 puis 11/16 bonnes catégories (erreurs de double/moitié) → pas fiable, **retiré** ; les 32 restent seulement dans Mélange.
- **Codé, v519, pas en ligne** : onglet Playlists = 8 cartes (☾ ☀ ❄ 𓅃 cachées du site, pages gardées) — Nuit 126, Groove 39, Énergie 106, Mélange 303 (lecteur du site, au hasard) ; Samples originaux 254, Samples + INFRA (originaux d'un morceau puis ton morceau, au hasard), Voyage dans le temps (par année), Années 70 (46). Enchaîneur dans bibliotheque.js : original en son seul (lecteur des samples caché, titre · artiste · année · « sample de » dans la barre du site, pause / suivant / précédent), puis ton morceau dans le lecteur normal ; crochet `InfraPlaylistOrchestrator` à la fin d'un titre (audio-element.js). iPhone : si l'original ne démarre pas en 12 s (YouTube veut un toucher), on passe à ton morceau.
- Trouvé en passant : `samples_mix5` (mix lancés) était jeté par le journal ; ajouté avec `samples_playlist_play/end`.
- INFRA (13/12) : « les playlists… qu'on les voit en entier… trop grosses… tu mets 16 playlists… en gardant l'ordre, les premières comme t'as mis ». Fait (v519, pas en ligne) : cartes plus petites (8 par ligne ≥ 1100 px, 4 de 640 à 1099, 2 sur iPhone ; l'accueil montre les 8 premières sur une ligne) ; 8 ajoutées après les 8 validées : 2025 (176), 2026 (127), Courts (< 2 min 30, 81), Longs (≥ 4 min, 37), Nuit mélangée (117 + 110), Énergie mélangée (102 + 95), Années 80-90 (36 + 35), Depuis 2000 (117 + 113). Choix des 8 nouvelles par l'agent, à valider.
- **v521 en ligne** (13/12) : rebase par-dessus Applications v520 (conflits = numéros de version seulement), déploiement 49152154288 vert, vérifié en ligne (16 playlists, onglet Applications, `bpm` ×271, crochet dans app.js).
- INFRA : « que les playlists soient un peu plus grosses sur ordinateur pour que ça remplisse, qu'il n'y ait pas un blanc ». À trancher : 16 cartes = 2 lignes de 8 (petites) ou 4 lignes de 4 (grosses) ; 6 par ligne laisse 2 trous sur la dernière.
- INFRA (QCM) : **6 par ligne, 18 playlists**. Fait (v522, pas en ligne) : 6 par ligne ≥ 1100 px (3 lignes pleines), 3 de 640 à 1099, 2 sur iPhone ; accueil = les 6 premières ; ajoutées en 17 et 18 : Discographie (303, dans l'ordre des albums) et Groove mélangée (35 + 33).
- **v522 en ligne** (13/12, déploiement 49153428947 vert, vérifié : version, Discographie / Groove mélangée, 6 par ligne). Applications prévenue : ses 4 premières cartes doivent être `li.bib-smp-pl` (les anciennes restent cachées dans index.html).
- INFRA (relayé par Applications, 13/12) : « quand tu vas dans une playlist… tu rentres dedans… tu vois la liste… et après t'appuies sur play ». Fait (v524, pas en ligne) : toucher une carte (Playlists ou Accueil) ouvre la page de la playlist (‹ Playlists, pochettes, titre, phrase, nombres, ▶ Lecture, puis la liste) ; rien ne joue avant ▶ ou une ligne ; une ligne lance la lecture à partir d'elle ; retoucher la ligne en cours = pause / reprise ; retoucher l'onglet Playlists ou ‹ Playlists = retour aux cartes. Playlists avec samples : chaque original a sa ligne (« original »), puis ton morceau.
- INFRA : « sur iPhone… la cover, faudrait la remonter… et mets en ligne ». Pochette alignée en haut du titre (< 960 px). v524 mise en ligne.
- INFRA (relayé, 13/12) : « quand je clique sur un morceau en mode playlist… il se met pas dans le lecteur complet du site… la barre en bas… avec la cover, le titre, l'artiste et l'album ». Constaté : pendant un original, la barre gardait le temps de ton morceau précédent (ex. 0:09 / 3:56) et son cœur, et deux lignes s'allumaient. Corrigé en v528 (pas en ligne) : temps et avancée de l'original, cœur caché, une seule ligne allumée. Plein écran (toucher la barre) : s'ouvre bien avec pochette, titre, artiste. Sens exact à confirmer avec INFRA (barre agrandie sur Mac ?).
- **v528 en ligne** (14/12, déploiement 49229136529 vert, vérifié en ligne). INFRA (QCM) : le manque était le grand lecteur Mac avec pochette ; il s'ouvre bien en local (vrai clic, originaux et morceaux) depuis le correctif plein écran d'Applications (cd2d9ae9, 13/12 21:56) : à confirmer par INFRA après rechargement.
- Signalé par Applications (test en ligne, v528) : lors d'une première visite, un original de « Samples originaux » jouait mais la barre restait sur « 335I » et le plein écran ne s'ouvrait pas. Cause : la barre « en attente » (dernier morceau) réécrivait son titre, et le plein écran se refermait faute de morceau du site chargé ; pause grisée. Corrigé en v529 (pas en ligne) : barre en attente coupée pendant un original, plein écran gardé ouvert (mini-player.js), lecture/pause réactivées. Vérifié en local, son coupé.
- **v529 en ligne** (14/12, déploiement 49274753594 vert) : vérifié en ligne, première visite : l'original s'affiche dans la barre et le plein écran. Trouvé au passage : en ligne, YouTube n'envoie pas « en lecture » (seulement le temps) → original vu en pause (bouton lecture affiché, pause sans effet, passage au suivant après 12 s). Corrigé en v530 (pas en ligne) : samples.js déduit « en lecture » d'un temps qui avance (sauf après pause ou fin). Vérifié en local en retirant ce signal, son coupé.
- **v530 en ligne** (14/12, déploiement 49277250817 vert). Vérifié en ligne, première visite, son coupé : original vu en lecture, barre juste, pause / reprise, pas de saut après 12 s.
