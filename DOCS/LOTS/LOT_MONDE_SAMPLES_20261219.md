# Lot « Le monde des samples » (19/12/2026, Claude)

Maquette : `DOCS/maquettes/credits/15_monde.html` (voir le LISEZ-MOI du dossier, § 15). Rien de publié.

## Registre
| # | Demande d'INFRA | État |
|---|---|---|
| 1 | Pays le plus samplé dans les crédits | Maquette : Japon, 74 sur 261 |
| 2 | Montrer les albums 100 % samples arabes | Maquette : سَلام (Liban, Algérie), samples relus dans Ableton |
| 3 | Carte du monde : d'où viennent les samples, et les artistes (voix) | Maquette : carte Equal Earth, samples ou voix |
| 4 | Dans les crédits, dire tous les artistes | Maquette : tiroir « Tous les artistes » (~335, avec pays) |
| 5 | Ne pas se tromper : regarder les projets Ableton, les a cappella | ~37 samples absents du site retrouvés dans Ableton (à intégrer) ; recherches de pays : sûr / probable / inconnu |
| 6 | Carte « pas colonialiste », tailles justes, pas trop étendue | Equal Earth (2018, surfaces vraies), Antarctique retiré |
| 7 | Samples classés par genre, année, chronologie : crédits ou section Samples ? | Choisi : dans **Samples** (Par album · Par pays · Par date · Par genre · Comment ça marche) |
| 8 | Traits des samples vers Marseille, à afficher si on veut | Maquette 16 : bouton « Les routes jusqu'à Marseille » |
| 9 | Plusieurs maquettes, on choisit (carte, frise, sens inverse depuis mes sons) | 16 « Par pays » faite ; 17 « Par date », 18 « Par genre », 19 « Comment ça marche » à faire |
| 10 | Naviguer dans les crédits des samples, chemins qui se croisent, lisible et ludique | Tiroir commun (`fiche.js`) : tout mot souligné s'ouvre, pile + Retour, comme la page Crédits |
| 11 | Un sample, c'est aussi un artiste ; un truc qui apprend | Fiche sample en 5 étapes (disque, voyage, studio, ce qu'INFRA en fait expliqué simplement, morceau) |
| 12 | Mini-bio de l'artiste : qui, ce qu'il a fait, contexte, ce que dit la musique ; pourquoi INFRA l'a samplé | 10 bios d'exemple avec sources (`bios.js`) ; « pourquoi je l'ai samplé » = mots d'INFRA à écrire, jamais inventés |
| 13 | Mode Samples et mode A cappella sur la carte ; documenter les a cappella (morceau, album d'origine) | Fait sur la 16 ; 270 voix relevées (album d'origine pour une partie) |
| 14 | Un morceau = trois couches : le sample, INFRA (support, drums), la voix | Tiroir « Morceau d'INFRA » |
| 15 | Europe illisible (trop de ronds) | Raccourcis par continent + zoom (pincer, ⌘ + molette, glisser) ; ronds et noms à taille fixe à l'écran |
| 16 | Mode par continent | Boutons Le monde · Europe · Afrique · Amériques · Asie · Océanie |
| 17 | Naviguer par date | Maquette 17 : une colonne par décennie, une pochette par sample (années corrigées par la recherche : 61 années de mise en ligne remplacées) ; les années 70 en tête (94) |
| 18 | Naviguer par genre | Maquette 18 : genres en gros, du plus samplé au moins samplé (Jazz 49, Électronique 37, Library 22…) ; 245 samples avec genre ou label |
| 23 | Page d'un artiste = « son arborescence » : tous les morceaux d'INFRA où il est, chronologiquement | Fait : « Son arbre chez INFRA » (fiche artiste sample et fiche voix), groupé par album, par date de session |
| 24 | DEELA : petit wiki | Bio (Dazed 2026 lue par Claude, The Native 2021), Nigeria/Lagos puis Londres |
| 25 | Couverture : 303 morceaux, 283 avec sample (93 %), 234 avec voix ; samples : 96 % avec artiste, 91 % avec pays ; voix : 92 % avec pays | 62 morceaux sans voix (hors instrus) : à relire dans Ableton |
| 22 | « Explique mon champ lexical… une carte qui relie les titres de sons, les noms d'albums… des fois ça part dans l'univers, l'atomique, la déesse » | Maquette Crédits 16 · Le lexique (128 mots, 9 familles, 36 ponts) ; sens proposés à valider |
| 21 | Le sens des titres d'albums (déesses, éléments, comète) | Noté ci-dessous ; encart dans la maquette pour V-23π56, H 1.008, He 4.0026, D 2.0141 |
| 20 | Maquette « Comment ça marche » | Maquette 19 : trois couches, pas à pas, lexique |
| 19 | Pourquoi ces voix : un album de rappeuses ; Freeze et Jul dans d'autres univers | Mots d'INFRA ci-dessous, encart « Le mot d'INFRA » |

## Brainstorm (19/12) — où ranger quoi
INFRA : la section Samples sert à découvrir le sample, comment il a été samplé, et à l'écouter ; les Crédits, plutôt factuels et succincts ?

Proposition de Claude :
- **Crédits = la fiche** : qui, où, quand, avec quoi. Le monde y tient en **une case de faits** (pays le plus samplé, سَلام 100 % arabe, nombre de pays) et en **une liste** : tous les artistes avec leur pays, en texte. Pas de grande carte.
- **Samples = l'exploration** : la carte, les classements (pays, année, décennie, genre), la chronologie, et l'écoute (chaque rond, chaque ligne joue le sample et le moment où il est samplé). C'est là que la carte vit ; les Crédits y renvoient (« Voir la carte »).
- Raison : la carte donne envie d'écouter ; l'écoute et le « comment je l'ai samplé » sont dans Samples. Les Crédits restent lisibles d'un coup d'œil.

Nom de la vue : « Le monde » (carte), « Les routes » (traits vers Marseille), « La frise » (chronologie). En cartographie, une carte à traits d'origine vers destination s'appelle une **carte de flux**.

## Brainstorm — les routes vers Marseille
- Un bouton « Les routes » (éteint par défaut) : un trait fin et courbe part de chaque pays vers Marseille ; l'épaisseur = le nombre de samples (Japon → Marseille le plus épais).
- Les traits se dessinent une fois, doucement, puis restent fixes (pas d'animation en boucle).
- Toucher un trait = la liste des samples de ce voyage, avec l'écoute.
- Une phrase : « 261 sons, 40 pays, un studio à Marseille. »
- Les voix aussi peuvent avoir leurs routes (Paris, Atlanta, Memphis, Le Cap…) : villes déjà trouvées pour beaucoup d'artistes.

## Brainstorm — classer par genre, année, chronologie
- **Année** : déjà dans les données (`an`) pour la plupart des samples : frise par décennie (1961 → 2026), facile.
- **Genre** : n'existe pas dans les données. Il faudrait une recherche par sample (Discogs donne genre et style), avec la même règle sûr / probable / inconnu. Quelques noms de fichiers en donnent déjà (Citypop, Soul Jazz, Library).
- **Chronologie de l'écoute** : l'ordre où INFRA a samplé (dates des projets) contre l'année du sample : « en 2025, j'ai samplé 1973 ».

## Le parcours (flow), d'un clic à l'autre — maquette 16
1. **Carte** : un pays touché ouvre le tiroir à droite (iPhone : feuille du bas). En Europe vue de loin, le premier toucher zoome sur l'Europe.
2. **Tiroir « Pays »** : les pochettes de ses samples en grille, puis la liste de ses artistes.
3. **Tiroir « Sample »** : 5 étapes numérotées. Le disque (artiste, année, pays, genre, label) · le voyage (le pays, puis Marseille, N ans plus tard) · le studio (date de la session) · ce qu'INFRA en fait (plus grave, ralenti, découpé, expliqué simplement) · le morceau d'INFRA, avec la voix posée dessus. ▶ Écouter le sample.
4. **Tiroir « Artiste »** : mini-bio sourcée, le contexte de chaque titre, « En savoir plus » vers la source (Wikipédia, s'ouvre à côté, on ne quitte pas le site), puis tous ses samples chez INFRA.
5. **Tiroir « Morceau d'INFRA »** : les trois couches (sample, INFRA, voix) ; chaque voix mène au rappeur ou à la rappeuse, son pays, l'album d'où vient la voix.
6. Partout : chemin en haut (Liban · « Khalas » · Ziad Rahbani), Retour, Échap ; tout mot souligné rouvre un autre tiroir.

## Les mots d'INFRA (19/12, dictés, à garder tels quels)
- « J'ai fait un album que avec des rappeuses, pour montrer qu'il y a des rappeuses hyper fortes. » Puis (19/12) : KALI, ASASE YAA, TROU NOIR (même avec un titre de Kendrick Lamar), FOND DIFFUS, « il y en a beaucoup ». Encart posé sur ces 4 albums, plus MAMI WATA (« c'est que avec la rappeuse Le Juiice », INFRA 19/12).
  - Vérifié (recherche du 19/12, `_private/tools/credits/voix_genre.json`, 111 artistes : 36 femmes, 53 hommes, 20 inconnus, sources Wikipedia surtout) : albums à voix de femmes en majorité = GAIA 7/7, MAMI WATA 9/9, BLACK STALLION 7/8, MOREMI AJASORO 6/7, ASASE YAA 8/9 connus, ETOILES 8/8, FOND DIFFUS 8/8, V-23π56 13/16, KALI 10/11, TROU NOIR 4/5. Encart posé sur ces 10 albums.
  - INFRA (19/12) : 𒀭𒉣𒆠, 𒁀𒆷𒂵 𒈜 et سَلام sont aussi des albums de rappeuses ; Zé Pequeña est une rappeuse d'Argentine. Encart posé sur 13 albums.
  - « L'album qu'avec des morceaux rap, je crois que je l'ai appelé P… » : INFRA ne se souvient plus du nom ; albums en P : PBB (Freeze Corleone seul), PECHES (A$AP Rocky, Little Simz, MC Bin Laden, Curren$y). À confirmer.
- INFRA autorise Brave (son navigateur) pour les recherches (19/12).
- « Freeze, c'était pour emmener ses couplets dans d'autres univers, comme Jul. »
Dans la maquette : encart « Le mot d'INFRA » sur la fiche de Freeze Corleone et de Jul ; l'album des rappeuses aura le sien une fois nommé.

## TROU NOIR : les voix (relu dans Ableton, 19/12)
11 morceaux sur le site (INFRA : « une dizaine »). Voix au site pour 8 ; les 3 autres relues dans les projets :
- 2 BLEU : Salimata, « TAKE U DEA » (nom du fichier, sûr) — absent de credits.json.
- 6 GIGGS : DEELA, « Take It Up (Remix) » (confirmé par INFRA le 19/12 ; le fichier joué s'appelle « ACAMILI.aif »). Fiche wiki demandée : recherche web en cours.
- 8 POURPRE : Le Juiice, « 5 STARS » (INFRA, 19/12).
Zé Pequeña : Ludmila Benítez, Escobar (Buenos Aires), album A Todo Ritmo (2026), scène avec María Becerra au Monumental — Indie Hoy, page lue par Claude le 19/12 ; bio ajoutée à `bios.js`, pays passé à « sûr ». Ses titres utilisés (Twinz, Gorgojos, Chispiate…) ne sont confirmés par aucune page.
Voix : Kendrick Lamar, Salimata, Reichi, Zé Pequeña ×3, Flo Milli, TiaCorine ×2, DEELA, Le Juiice : les 11 morceaux ont leur voix. Les 3 voix ajoutées à `samples_monde/data.js` à la main (champ src) : à reporter dans credits.json (vx) au moment de publier.

## Le sens des titres d'albums (INFRA, 19/12, dicté)
INFRA : « les titres d'album, c'est par rapport à des déesses ou autre ; le V-23π56, c'est l'adresse de la comète Laverna, mais simplifiée ; le H 1.008, c'est l'hydrogène, matière première de l'univers, etc. »
Idée pour le site : une ligne « Le sens du titre » dans la fiche de chaque album (Crédits et Samples), écrite ou validée par INFRA.

| Album | Sens | Source |
|---|---|---|
| V-23π56 | l'adresse de la comète Laverna, simplifiée | INFRA |
| H 1.008 | l'hydrogène, matière première de l'univers | INFRA |
| He 4.0026 | l'hélium, matière primordiale (masse atomique 4,0026) | validé par INFRA (19/12) |
| D 2.0141 | le deutérium, matière primordiale (masse atomique 2,0141) | validé par INFRA (19/12) |
| KALI, ASASE YAA, MAMI WATA, GAIA, OSIRIS, MOREMI AJASORO, ASPASIE, 𒀭𒉣𒆠 (Anunnaki) | déesses, divinités ou figures (hindoue, akan, africaine des eaux, grecque, égyptienne, yoruba, grecque antique, sumérienne) | déduit des noms, à valider ; une phrase d'INFRA par album |

## À décider par INFRA
- Les bios : seulement l'artistique, ou aussi les controverses (Freeze Corleone : la recherche cite des accusations et une condamnation en 2026 ; retirées de la maquette en attendant).
- « Pourquoi je l'ai samplé » : une phrase d'INFRA par sample ou par album ? (rien n'est écrit à sa place)
- Vérifier : le titre exact chez Cheb Mami (« H'babi » ?), la source des deux titres de Toshifumi Hinata, le morceau de Dorothy Ashby.

## Ce qui reste à faire (maquette)
- Fait dans `samples_monde/data.js` : ~44 samples relus dans Ableton et le 2e passage des pays (305 samples, 26 sans pays). Pas encore reporté dans la maquette 15 (Crédits).
- 17 « Par date » (frise des voyages : année du disque, puis date de la session), 18 « Par genre » (recherche des genres et labels en cours), 19 « Comment ça marche » (un morceau, ses trois couches, en pas à pas).
- Idée gardée : le sens inverse, partir des morceaux d'INFRA vers leurs samples (proche des mix).
- Ni la carte ni ces samples ne sont sur le site : décision d'INFRA après la maquette.
