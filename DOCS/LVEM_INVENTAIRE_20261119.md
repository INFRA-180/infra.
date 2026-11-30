# LVEM — inventaire et proposition (19/11/2026)

Lot LVEM, phase 1 : **lecture seule**. Rien n'a été modifié, déplacé ni copié dans `Music` ; l'app Music n'a pas été ouverte.

## En bref

- **364 fichiers** trouvés : 199 rangés dans des volumes LVEM (Vol. 1 à 15, avec 10.5, 11.5, 12.5 et 13.5), 130 dans `Kayo/LVEM LOST`, 7 dans `Kyozai/LVEM MP3`, plus 22 hors LVEM (`Kayoshin/LVDS`, `Kayoshin, Diaotsu & Silba/Amusement`).
- **7 noms d'artiste** pour la même personne : Kayoshin (Vol. 1-8), INFRA. LVEM (Vol. 9-15), Zaccary, Fight / « Infra. », Compilations, Kyozai et Kayo.
- **Les anciens volumes ont des trous** : par exemple, Vol. 1 n'a que 8 pistes sur 17 et Vol. 2 seulement 7 sur 19. Les volumes récents sont presque complets : Vol. 11 a ses 12 pistes sur 12, et Vol. 14 en a 22 sur 23.
- **LVEM LOST** : environ 70 morceaux d'INFRA qu'on ne retrouve dans aucun volume ; 34 fichiers sont des copies exactes d'un morceau déjà rangé ; une dizaine sont des versions (V2, slowed, mix) ; 8 ne sont sans doute pas d'INFRA (sources, samples).
- **Pochettes** : présentes sur presque tous les volumes, absentes sur la plupart des fichiers de LOST.
- **Projets Ableton** retrouvés pour 263 fichiers sur 364 (les vieux projets ont souvent un autre nom que le titre).

## Comment c'est mesuré

- Tags lus par `ffprobe` (titre, album, n°, année, durée, format, pochette). Quand le tag « titre » est vide, le titre vient du nom de fichier.
- Date du projet Ableton : date de création ou de modification la plus ancienne du `.als` dont le dossier ou le nom correspond au titre, dans `Music/Project` et `Music/SAMPLE DIVERS/ANCIENNE PROD` (sous-dossiers `Backup` ignorés). **Limite** : une copie ou un « RELINK » rajeunit la date ; c'est un repère, pas une preuve.
- « Même son » : comparaison du volume sonore de 20 secondes prises au milieu du morceau, avec un score au-dessus de 0,9. Pour « autre version », c'est le même titre avec un son différent. Deux morceaux de même durée (même tempo) ne suffisent pas : ils ont été comparés et ne sont notés que si le son concorde.
- « Période proche » (LOST) : le volume dont les projets ont la date la plus proche. C'est un indice pour ranger, pas une certitude.

## Doublons et versions à connaître

| Cas | Constat | Proposition |
|---|---|---|
| `Kyozai/LVEM MP3` | 4 MP3 = copies des pistes Vol. 1-2 (Cœur Innocent, Dans mon amour, Voyage, Miracle). Melancolia, Forêt, Faire des Folies : pas retrouvés ailleurs | Supprimer les 4 copies de la liste ; ranger les 3 autres (Faire des Folies = projet 2020-11 → Vol. 1 ou 2) |
| Céleste | Même son en Vol. 1 (n° 1) et Vol. 2 (n° 12) | Un seul volume à choisir |
| Perdue | Même son en Vol. 13 (n° 12) et Vol. 13.5 (n° 9) | Un seul volume à choisir |
| Particule | « Particule voix » (Vol. 12.5) = « Particule » (Vol. 13) | Un seul volume à choisir |
| Vol. 12.5 | Copies internes : Travail / Travail 2, je tien la route copie / Je tien La route 2, Magicien de Ames / V2 ; n° 12 en double (2h29 et Abysse Voix) | Garder une seule de chaque |
| Casoni (Vol. 5) | AIFF + MP3 identiques | Garder l'AIFF |
| GTO | 6 fichiers au même son (Vol. 1 + 5 dans LOST, 16 et 24 bits) | Garder Vol. 1 |
| 0311 / 03h11 | Même son (Vol. 7 et LOST) | Garder Vol. 7 |
| Rage fou (LOST) ≈ Dalididi (Vol. 6) | Son très proche | À écouter : renommé ou version ? |
| Pluie sur moi ≈ Let it love (Vol. 15) | Son très proche, même projet | À écouter : deux pistes ou une ? |
| DD / DD (Instru.) (Vol. 10) | Version avec voix et instru | Garder les deux (n° 8 et 13) |
| Hybride, Fiji, Mugirawa, Carioca, Pluie, Phrygien, 5h11, Caraïbes, Personne, Miracle | Copies dans LOST de pistes déjà rangées | Retirer de LOST |
| My life V2 (LOST) / V3 (Vol. 6), Mangrove feat. Enzo / Mangrove, Cuba Voix / Cuba, 4h46 (LOST/Vol. 13), Rien de nouveau, Indomptable no master | Versions différentes | Garder la version du volume, sauf avis contraire |

## Doutes à trancher par INFRA

1. **Nom d'artiste unique** : **INFRA** (tranché par INFRA le 19/11).
2. **Trous dans Vol. 1 à 8** : les compléter avec les morceaux de LOST de la même période (voir colonne « Période proche ») ou laisser les volumes tels quels ?
3. **Céleste, Perdue, Particule** : quel volume pour chacun ?
4. **Vol. 9** : 6 pistes INFRA. LVEM + 3 Zaccary sans numéro (TRYYYY, Grenadine, Balllade Dub) ; « Trop Pleins » ne dure que 3 s (fichier abîmé ?).
5. **Vol. 10** : « Love Ballad And Love Ballad Dub » (artiste Fight, année 1978) n'est sans doute pas d'INFRA, il faudrait le retirer.
6. **Vol. 5 et Vol. 6** : aucun numéro de piste ; quel ordre ? (Vol. 10 : n° 1 en double avec Love Ballad.)
7. **Vol. 13.5** : « Ambré » sans tags ; Vol. 15 : pas de n° 6 ni de n° 13 ; Vol. 11.5 : pas de n° 8 ni de n° 13.
8. **LOST, morceaux sans doute pas d'INFRA** : Un Homme Et Une Femme, What Good Is A Castle Pt. 2, Sky Blue Pink, You Can't Hide, Le Cœur en juillet, l'estasi, Phynx - Pimp, Mix Old School (63 min). On les retire ?
9. **Collaborations avec Enzo** (Mangrove, Pgo, Elle voudrait que je l'apelle, Yi, enzo pierre belle aire) : quels crédits ?
10. **LVDS et Amusement** (2020-2021, beats d'autres producteurs, ou collaboration avec Diaotsu et Silba) : dans la discographie, à part ?
11. **Numérotation « 1-xx » dans LOST** (Ce Monde 1, Pensée Diffuse 2, Caraïbes 3, Gin 4, Dernier Metro 5…) : trace d'un ancien album perdu ?

## Proposition par volume

Chaque tableau montre l'état actuel, rangé par numéro. La liste proposée = ces pistes, **moins** les copies signalées ci-dessus, **plus** ce qu'INFRA choisira dans LOST.

### LVEM Vol. 1

- Dossiers : `Kayoshin/LVEM Vol. 1` — 8 fichiers.
- Projets Ableton : de 2020-12-12 à 2021-09-01 (milieu 2021-08-13).
- Numéros présents jusqu'à 17 ; **manquent : 2, 3, 4, 5, 8, 10, 13, 15, 16**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Céleste | 2:17 | MP3 | oui | — | 2020-12-12 · `Céleste.als` | même son que Vol. 2 « Céleste » |
| 6 | Cœur Innocent | 3:12 | ALAC | oui | 2020 | — | même son que MP3 Kyozai « Cœur Innocent » |
| 7 | Dans mon amour | 3:33 | ALAC | oui | 2020 | — | même son que MP3 Kyozai « Dans mon amour » |
| 9 | GTO | 3:24 | AIFF 32 bits | oui | — | 2021-09-01 · `GTO.als` | même son que LOST « GTO (Fort)-24b », LOST « GTO (Fort)-24b_1 », LOST « GTO (Fort) » |
| 11 | DZ | 3:19 | AIFF 32 bits | oui | — | — |  |
| 12 | Matinal | 3:20 | MP3 | oui | — | — |  |
| 14 | Mugirawa | 3:49 | AIFF 32 bits | oui | — | 2021-08-13 · `Mugirawa.als` | même son que LOST « Mugirawa » |
| 17 | Phrygien | 3:39 | AIFF 32 bits | oui | — | 2021-05-11 · `Phrygien.als` | même son que LOST « Phrygien-24b » |

### LVEM Vol. 2

- Dossiers : `Kayoshin/LVEM Vol. 2` — 7 fichiers.
- Projets Ableton : de 2020-12-08 à 2021-05-18 (milieu 2021-01-18).
- Numéros présents jusqu'à 19 ; **manquent : 1, 2, 3, 5, 8, 9, 11, 13, 14, 15, 17, 18**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 4 | Sao Polo | 2:35 | AIFF 32 bits | oui | — | 2021-01-18 · `Sao Polo.als` |  |
| 6 | Voyage | 2:30 | ALAC | oui | 2020 | 2020-12-08 · `Voyage.als` (+1) | même son que MP3 Kyozai « Voyage » |
| 7 | Miracle | 2:50 | ALAC | oui | 2020 | 2020-12-08 · `Miracle.als` | même son que LOST « Miracle », MP3 Kyozai « Miracle » |
| 10 | Cassiopé | 3:47 | AIFF 32 bits | oui | — | 2021-01-27 · `Cassiopé.als` |  |
| 12 | Céleste | 2:17 | ALAC | oui | 2020 | 2020-12-12 · `Céleste.als` | même son que Vol. 1 « Céleste » |
| 16 | Amitié | 2:28 | MP3 | oui | — | 2021-02-06 · `Amitié.als` |  |
| 19 | Orion | 3:21 | AIFF 32 bits | oui | — | 2021-05-18 · `Orion.als` |  |

### LVEM Vol. 3

- Dossiers : `Kayoshin/LVEM Vol. 3` — 4 fichiers.
- Projets Ableton : de 2021-06-05 à 2021-12-08 (milieu 2021-12-08).
- Numéros présents jusqu'à 8 ; **manquent : 1, 5, 6, 7**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 2 | Pluie | 3:12 | AIFF 32 bits | oui | 2021 | — | même son que LOST « Pluie-24b » |
| 3 | Carioca | 2:49 | AIFF 32 bits | oui | 2021 | 2021-12-08 · `Carioca.als` | même son que LOST « Carioca » |
| 4 | Délires | 3:27 | AIFF 32 bits | oui | 2021 | — |  |
| 8 | Etoiles | 3:51 | AIFF 32 bits | oui | 2021 | 2021-06-05 · `Etoiles.als` |  |

### LVEM Vol. 4

- Dossiers : `Kayoshin/LVEM Vol. 4` — 12 fichiers.
- Projets Ableton : de 2021-09-02 à 2023-03-18 (milieu 2021-10-03).
- Numéros présents jusqu'à 16 ; **manquent : 10, 13, 14, 15**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Hummeur | 2:34 | AIFF 32 bits | oui | 2021 | 2023-03-18 · `Hummeur.als` |  |
| 2 | Rien de nouveau | 2:12 | AIFF 32 bits | oui | 2021 | 2021-11-16 · `Rien de nouveau .als` | autre version : LOST « Rien de nouveau » |
| 3 | Emotion | 3:28 | AIFF 32 bits | oui | 2021 | 2021-09-02 · `Emotion.als` |  |
| 4 | Pas de tealer | 3:35 | AIFF 32 bits | oui | — | 2021-10-02 · `Pas de tealer.als` |  |
| 5 | Zelda | 2:44 | AIFF 32 bits | oui | 2021 | 2021-09-23 · `Zelda.als` |  |
| 6 | Espoir | 2:19 | AIFF 32 bits | oui | 2021 | 2021-09-02 · `Espoir.als` (+1) |  |
| 7 | Fiji | 3:42 | AIFF 32 bits | oui | 2021 | 2021-09-02 · `Fiji.als` | même son que LOST « Fiji » |
| 8 | Manège | 1:46 | AIFF 16 bits | oui | — | 2021-10-18 · `Manège.als` |  |
| 9 | Amour | 1:31 | AIFF 32 bits | oui | — | 2022-05-05 · `Amour toujour.als` |  |
| 11 | Hollow | 2:08 | AIFF 32 bits | oui | — | 2021-10-03 · `Hollow.als` |  |
| 12 | IamZaccary | 1:52 | AIFF 32 bits | oui | — | 2022-01-15 · `IamZaccary.als` |  |
| 16 | Sud-Est | 2:34 | AIFF 16 bits | oui | — | — |  |

### LVEM Vol. 5

- Dossiers : `Kayoshin/LVEM Vol. 5` — 4 fichiers.
- Projets Ableton : de 2021-12-07 à 2023-01-07 (milieu 2023-01-07).
- **Aucun numéro de piste** : ordre à décider.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| — | Casoni | 2:26 | AIFF 16 bits | oui | — | 2023-01-07 · `Casoni.als` | même son que Vol. 5 « Casoni » |
| — | Casoni | 2:26 | MP3 | oui | — | 2023-01-07 · `Casoni.als` | même son que Vol. 5 « Casoni » |
| — | Cuba | 1:32 | AIFF 16 bits | oui | — | 2022-04-20 · `Cuba.als` | même son que LOST « Cuba Voix » |
| — | Mangrove | 2:56 | AIFF 16 bits | oui | — | 2021-12-07 · `Mangrove.als` | autre version : LOST « Mangrove (Feat. Enzo) » |

### LVEM Vol. 6

- Dossiers : `Kayoshin/LVEM Vol. 6` — 6 fichiers.
- Projets Ableton : de 2022-03-14 à 2022-07-19 (milieu 2022-04-20).
- **Aucun numéro de piste** : ordre à décider.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| — | Dalididi | 2:53 | AIFF 16 bits | oui | — | 2022-03-14 · `Dalididi.als` | même son que LOST « Rage fou » |
| — | Hybride | 1:26 | AIFF 16 bits | oui | — | 2022-04-20 · `Hybride.als` | même son que LOST « Hybride 2 », LOST « Hybride », LOST « Hybride » |
| — | JAZZ | 2:52 | MP3 | oui | 2022 | — |  |
| — | My life V3 | 5:10 | AIFF 16 bits | oui | — | 2022-07-19 · `My life.als` | même son que LOST « My life V2 » |
| — | On My Knob V3 | 2:56 | AIFF 16 bits | oui | — | — |  |
| — | Ouh No | 6:09 | AIFF 16 bits | oui | — | 2022-04-16 · `Ouh No.als` |  |

### LVEM Vol. 7

- Dossiers : `Kayoshin/LVEM Vol. 7` — 4 fichiers.
- Projets Ableton : de 2022-07-26 à 2022-07-31 (milieu 2022-07-31).
- Numéros présents jusqu'à 6 ; **manquent : 2, 3**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Quelqu'un | 2:24 | MP3 | oui | — | — |  |
| 4 | Sombrero | 3:12 | AIFF 16 bits | oui | — | — |  |
| 5 | 0311 | 1:23 | AIFF 16 bits | oui | — | 2022-07-26 · `0311.als` | autre version : LOST « 0311 » |
| 6 | 5h11 | 2:59 | AIFF 24 bits | oui | — | 2022-07-31 · `5h11.als` (+2) | même son que LOST « 5h11 » |

### LVEM Vol. 8

- Dossiers : `Kayoshin/LVEM Vol. 8` — 3 fichiers.
- Projets Ableton : de 2022-11-21 à 2023-04-05 (milieu 2023-04-05).
- Numéros présents jusqu'à 6 ; **manquent : 1, 2, 5**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 3 | I do love you | 4:09 | AIFF 24 bits | oui | — | — |  |
| 4 | 23h49 | 3:38 | AIFF 24 bits | oui | — | 2023-04-05 · `23h49.als` |  |
| 6 | Puerto Rico | 3:14 | AIFF 24 bits | oui | — | 2022-11-21 · `Puerto Rico.als` |  |

### LVEM Vol. 9

- Dossiers : `INFRA. LVEM/LVEM Vol. 9`, `Zaccary/LVEM Vol. 9` — 9 fichiers.
- Projets Ableton : de 2022-12-09 à 2023-03-17 (milieu 2023-01-01).
- Numéros présents jusqu'à 9 ; **manquent : 1, 2, 5**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 3 | Auquarian | 2:15 | AIFF 32 bits | oui | — | 2022-12-16 · `aquarian.als` (+1) |  |
| 4 | Indomptable | 4:16 | AIFF 16 bits | oui | — | 2023-03-16 · `Indomptable.als` | autre version : LOST « Indomptable no master 1-R128 » |
| 6 | Sonic | 2:24 | AIFF 32 bits | oui | — | 2022-12-09 · `Sample Musical.als` (+4) | autre version : Vol. 9 « Sonic Voix Version final » |
| 7 | Sonic Voix Version final | 2:16 | AIFF 32 bits | oui | — | 2022-12-09 · `Sample Musical.als` (+4) | autre version : Vol. 9 « Sonic » |
| 8 | Trop Pleins | 0:03 | MP3 | oui | — | 2023-01-01 · `Trop Pleins.als` | très court (extrait ?) |
| 9 | Cadenacé | 2:51 | AIFF 32 bits | oui | — | — |  |
| — | Balllade Dub | 0:53 | AIFF 16 bits | oui | — | — |  |
| — | Grenadine | 1:42 | AIFF 16 bits | oui | — | 2023-03-17 · `Grenadine.als` |  |
| — | TRYYYY | 3:00 | AIFF 16 bits | oui | — | — |  |

### LVEM Vol. 10

- Dossiers : `Fight/LVEM Vol. 10`, `INFRA. LVEM/LVEM VOL. 10` — 13 fichiers.
- Projets Ableton : de 2022-12-21 à 2025-01-11 (milieu 2023-10-26).
- Numéros présents jusqu'à 13 ; **manquent : 11** ; **numéro en double : 1**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Love Ballad And Love Ballad Dub | 7:11 | MP3 | oui | 1978 | — | **sans doute pas d'INFRA** (source / sample ?) |
| 1 | Maxi | 1:55 | AIFF 32 bits | oui | — | 2025-01-11 · ` Maxi.als` |  |
| 2 | Rochina | 1:23 | AIFF 32 bits | oui | — | 2023-05-23 · `Rochina.als` |  |
| 3 | NAAAAN | 1:37 | AIFF 32 bits | oui | — | 2023-10-26 · `NAAAAN.als` |  |
| 4 | Fuite | 1:52 | AIFF 32 bits | oui | — | — |  |
| 5 | 4h00 | 1:21 | AIFF 32 bits | oui | — | 2023-11-10 · `4h00.als` |  |
| 6 | 21h53 | 1:58 | AIFF 32 bits | oui | — | 2023-10-27 · `21h53.als` |  |
| 7 | Rhum | 2:15 | AIFF 32 bits | oui | — | 2023-10-26 · `Rhum.als` |  |
| 8 | DD | 3:17 | AIFF 32 bits | oui | — | — | autre version : Vol. 10 « DD (Instru.) » |
| 9 | J'accelere | 6:17 | AIFF 32 bits | oui | — | 2022-12-21 · `J'accelere.als` |  |
| 10 | Laid back | 2:28 | AIFF 32 bits | oui | — | 2023-06-11 · `Laid Back.als` (+1) |  |
| 12 | Viser | 4:06 | AIFF 32 bits | oui | — | 2024-01-31 · `Viser.als` |  |
| 13 | DD (Instru.) | 3:17 | AIFF 32 bits | oui | — | — | autre version : Vol. 10 « DD » |

### LVEM Vol. 10.5

- Dossiers : `INFRA. LVEM/LVEM VOL. 10.5` — 8 fichiers.
- Projets Ableton : de 2023-10-27 à 2023-12-11 (milieu 2023-11-01).
- Numéros présents jusqu'à 12 ; **manquent : 4, 7, 10, 11**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Feuille D'automne | 1:08 | AIFF 32 bits | oui | — | — |  |
| 2 | Malo | 1:27 | AIFF 32 bits | oui | — | 2023-10-27 · `Malo.als` |  |
| 3 | Potion | 2:10 | AIFF 32 bits | oui | — | 2023-11-01 · `<Potion.als` (+1) |  |
| 5 | Ellle est douce | 2:12 | AIFF 32 bits | oui | — | 2023-11-12 · `Ellle est douce.als` |  |
| 6 | Feu | 1:42 | AIFF 32 bits | oui | — | 2023-11-01 · `Feu.als` |  |
| 8 | Reglage | 1:42 | AIFF 32 bits | oui | — | 2023-12-11 · `Reglage.als` |  |
| 9 | Ring | 1:25 | AIFF 32 bits | oui | — | — |  |
| 12 | Mojo | 0:47 | AIFF 32 bits | oui | — | — |  |

### LVEM Vol. 11

- Dossiers : `Compilations/LVEM Vol. 11` — 12 fichiers.
- Projets Ableton : de 2023-12-09 à 2024-01-31 (milieu 2024-01-28).
- Numéros présents jusqu'à 12 ; aucun trou.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Mes Besoins | 1:27 | AIFF 32 bits | oui | — | 2024-01-26 · `Mes Besoins.als` (+1) |  |
| 2 | Effets Lumineux | 2:41 | AIFF 32 bits | oui | — | 2024-01-31 · `Effets Lumineux.als` |  |
| 3 | Eloaki | 2:13 | AIFF 32 bits | oui | — | 2024-01-28 · `bic.als` (+1) |  |
| 4 | _23h10 | 2:32 | AIFF 32 bits | oui | — | 2023-12-09 · ` 23h10.als` (+1) |  |
| 5 | J'ait Fait | 1:30 | AIFF 32 bits | oui | — | 2023-12-14 · `J'ait Fait.als` |  |
| 6 | Macin | 1:01 | AIFF 32 bits | oui | — | 2024-01-29 · `macin.als` |  |
| 7 | MDMA | 1:44 | AIFF 32 bits | oui | — | 2024-01-30 · `MDMA.als` |  |
| 8 | so gezur | 0:49 | AIFF 32 bits | oui | — | 2024-01-26 · `so gezur.als` |  |
| 9 | Rosso | 1:15 | AIFF 32 bits | oui | — | — |  |
| 10 | 1h49 | 4:04 | AIFF 32 bits | oui | — | 2023-12-09 · `Basse.als` (+2) |  |
| 11 | Buzare | 1:40 | AIFF 32 bits | oui | — | 2024-01-31 · `Buzare.als` |  |
| 12 | 3h15 | 2:07 | AIFF 32 bits | oui | — | 2024-01-29 · `3h15.als` |  |

### LVEM Vol. 11.5

- Dossiers : `INFRA. LVEM/LVEM Vol. 11.5` — 17 fichiers.
- Projets Ableton : de 2024-01-03 à 2024-01-31 (milieu 2024-01-30).
- Numéros présents jusqu'à 19 ; **manquent : 8, 13**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Douceur d'Hiver | 2:01 | AIFF 32 bits | oui | — | — |  |
| 2 | St Antoine | 1:40 | AIFF 32 bits | oui | — | — |  |
| 3 | Lyricale | 0:44 | AIFF 32 bits | oui | — | 2024-01-30 · `Lyricale.als` |  |
| 4 | Acapulco | 1:33 | AIFF 32 bits | oui | — | 2024-01-30 · `Acapulco.als` |  |
| 5 | Altitude | 2:14 | AIFF 32 bits | oui | — | 2024-01-31 · `Altitude.als` |  |
| 6 | Boule de feu | 1:04 | AIFF 32 bits | oui | — | — |  |
| 7 | Bulle | 7:22 | AIFF 32 bits | oui | — | 2024-01-31 · `Bulle .als` |  |
| 9 | Désolé | 1:49 | AIFF 32 bits | oui | — | — |  |
| 10 | Essaie | 1:35 | AIFF 32 bits | oui | — | 2024-01-29 · `Essaie.als` |  |
| 11 | Etrange | 0:59 | AIFF 32 bits | oui | — | 2024-01-30 · `Etrange.als` |  |
| 12 | I'm in love | 1:35 | AIFF 32 bits | oui | — | 2024-01-31 · `I'm in love .als` |  |
| 14 | Olala | 1:39 | AIFF 32 bits | oui | — | 2024-01-28 · `Olala.als` |  |
| 15 | Parfum | 4:35 | AIFF 32 bits | oui | — | 2024-01-29 · `Parfum.als` |  |
| 16 | picoli 3 | 1:24 | AIFF 32 bits | oui | — | 2024-01-03 · `Picoli.als` (+7) |  |
| 17 | Red dead | 1:39 | AIFF 32 bits | oui | — | 2024-01-16 · `blackwatr.als` (+5) |  |
| 18 | Rencontre | 1:27 | AIFF 32 bits | oui | — | — |  |
| 19 | Ton Clair | 2:52 | AIFF 32 bits | oui | — | — |  |

### LVEM Vol. 12

- Dossiers : `INFRA. LVEM/LVEM Vol. 12` — 11 fichiers.
- Projets Ableton : de 2021-10-02 à 2025-11-15 (milieu 2024-03-27).
- Numéros présents jusqu'à 16 ; **manquent : 1, 2, 3, 7, 16**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 4 | Samba | 3:16 | AIFF 32 bits | oui | 2024 | 2021-10-02 · `Samba.als` (+3) |  |
| 5 | Un pas en arriere | 0:56 | AIFF 32 bits | oui | 2024 | 2024-04-03 · `Un pas en arriere.als` |  |
| 6 | Jorge mai | 1:39 | AIFF 32 bits | oui | 2024 | — |  |
| 8 | 23h13 | 1:24 | MP3 | oui | 2024 | 2024-03-07 · `6-Audio.als` (+4) |  |
| 9 | Je sais | 2:30 | AIFF 32 bits | oui | 2024 | 2024-06-29 · `how.als` (+3) |  |
| 10 | Martini Côte d'Azur | 1:56 | AIFF 32 bits | oui | 2024 | — |  |
| 11 | Miwa | 1:40 | AIFF 32 bits | oui | 2024 | 2024-03-27 · `Bataille.als` (+3) |  |
| 12 | Moyena 3 | 1:22 | MP3 | oui | 2024 | 2024-02-25 · `Moyena.als` |  |
| 13 | Bleu | 1:58 | AIFF 32 bits | oui | 2024 | 2025-11-15 · `BLEU.als` (+1) |  |
| 14 | 9h19 | 1:35 | AIFF 32 bits | oui | 2024 | 2024-03-27 · `9h19.als` |  |
| 15 | Brazzzzzziiiii | 2:04 | AIFF 32 bits | oui | 2024 | 2024-03-27 · `Brazzzzzziiiii.als` |  |

### LVEM Vol. 12.5

- Dossiers : `INFRA. LVEM/LVEM VOL. 12.5` — 21 fichiers.
- Projets Ableton : de 2024-05-09 à 2024-12-12 (milieu 2024-12-09).
- Numéros présents jusqu'à 22 ; **manquent : 14, 18** ; **numéro en double : 12**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Avocate | 0:45 | AIFF 32 bits | oui | 2024 | — |  |
| 2 | GT | 0:58 | AIFF 32 bits | oui | 2024 | — |  |
| 3 | Madness | 1:52 | AIFF 32 bits | oui | 2024 | 2024-12-08 · `Madness.als` |  |
| 4 | Particule voix | 2:00 | AIFF 32 bits | oui | 2024 | 2024-05-09 · `Particule down.als` (+1) | même son que Vol. 13 « Particule » |
| 5 | Magicien de Ames V2 | 4:31 | AIFF 32 bits | oui | 2024 | 2024-06-29 · `Magicien de Ames.als` | même son que Vol. 12.5 « Magicien de Ames » |
| 6 | DONJON | 2:03 | AIFF 32 bits | oui | 2024 | — |  |
| 7 | Sauf Toi | 2:01 | AIFF 32 bits | oui | 2024 | — |  |
| 8 | je tien la route copie | 1:26 | AIFF 32 bits | oui | 2024 | 2024-12-10 · `je tien la route.als` | même son que Vol. 12.5 « Je tien La route 2 » |
| 9 | Hstw | 4:46 | AIFF 32 bits | oui | 2024 | — |  |
| 10 | Nous Donnons | 1:50 | AIFF 32 bits | oui | 2024 | — |  |
| 11 | Solstice | 1:04 | AIFF 32 bits | oui | 2024 | 2024-12-09 · `Solstice.als` |  |
| 12 | 2h29 | 2:39 | AIFF 32 bits | oui | 2024 | 2024-12-12 · `2h29.als` |  |
| 12 | Abysse Voix | 4:56 | AIFF 32 bits | oui | 2024 | 2024-10-30 · `Abysse 1.als` (+1) | autre version : Vol. 12.5 « Abysse (INSTRU) » |
| 13 | Sommeil V2 | 1:15 | AIFF 32 bits | oui | 2024 | 2024-12-09 · `Sommeil V2.als` (+1) |  |
| 15 | Abysse (INSTRU) | 4:56 | AIFF 32 bits | oui | 2024 | 2024-10-30 · `Abysse 1.als` (+1) | autre version : Vol. 12.5 « Abysse Voix » |
| 16 | Magicien de Ames | 4:31 | AIFF 32 bits | oui | 2024 | 2024-06-29 · `Magicien de Ames.als` | même son que Vol. 12.5 « Magicien de Ames V2 » |
| 17 | mistico | 1:40 | AIFF 32 bits | oui | 2024 | 2024-12-09 · `mistico.als` |  |
| 19 | nws | 1:39 | AIFF 32 bits | oui | 2024 | 2024-12-09 · `nws.als` |  |
| 20 | Je tien La route 2 | 1:26 | AIFF 32 bits | oui | 2024 | 2024-12-10 · `je tien la route.als` | même son que Vol. 12.5 « je tien la route copie » |
| 21 | Travail | 2:43 | AIFF 32 bits | oui | 2024 | 2024-12-12 · `Travail.als` | même son que Vol. 12.5 « Travail 2 » |
| 22 | Travail 2 | 2:43 | AIFF 32 bits | oui | 2024 | 2024-12-12 · `Travail.als` | même son que Vol. 12.5 « Travail » |

### LVEM Vol. 13

- Dossiers : `INFRA. LVEM/LVEM VOL. 13` — 21 fichiers.
- Projets Ableton : de 2024-05-09 à 2025-03-14 (milieu 2024-12-22).
- Numéros présents jusqu'à 24 ; **manquent : 7, 9, 24**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | L'oiseau qui vole | 1:14 | AIFF 32 bits | oui | 2024 | 2024-12-22 · `Calibrage.als` (+1) |  |
| 2 | Jour de Flemme | 1:21 | AIFF 32 bits | oui | 2024 | 2024-12-20 · `Jour de Flemme.als` |  |
| 3 | L'hiver est là | 3:00 | AIFF 32 bits | oui | 2024 | 2024-12-23 · `L'hiver est là.als` (+1) |  |
| 4 | Dangereux | 1:40 | AIFF 32 bits | oui | 2024 | 2024-12-20 · ` Dangereux.als` |  |
| 5 | Akira 6 | 2:21 | AIFF 32 bits | oui | 2024 | 2024-12-27 · `Kick.als` (+4) | autre version : LOST « Akira 3 », LOST « Akira 4 » |
| 6 | Calibrage | 1:41 | AIFF 32 bits | oui | 2024 | 2024-12-22 · `Calibrage.als` |  |
| 8 | Soraya | 1:05 | AIFF 32 bits | oui | 2024 | 2024-12-13 · `Soraya.als` (+1) | autre version : Vol. 13 « Soraya V2 » |
| 10 | LAmpe | 3:08 | AIFF 32 bits | oui | 2024 | 2025-03-14 · `LAmpe.als` |  |
| 11 | Planet Mars | 1:49 | AIFF 32 bits | oui | 2024 | 2024-12-09 · `nws.als` (+2) |  |
| 12 | Perdue | 2:10 | AIFF 32 bits | oui | 2024 | 2025-01-06 · `Perdue.als` | même son que Vol. 13.5 « Perdue » |
| 13 | Terminus | 1:57 | AIFF 32 bits | oui | 2024 | 2024-12-19 · `Terminus.als` |  |
| 14 | Desiderium | 0:57 | AIFF 32 bits | oui | 2024 | — |  |
| 15 | 4h46 | 3:11 | AIFF 32 bits | oui | 2024 | 2025-01-17 · `4h46.als` | même son que LOST « 4h46 » |
| 16 | Strepitus | 2:16 | AIFF 32 bits | oui | 2024 | — |  |
| 17 | 6h23 | 2:01 | AIFF 32 bits | oui | 2024 | — |  |
| 18 | Promenade | 1:08 | AIFF 32 bits | oui | 2024 | 2024-12-16 · `Promenade.als` | autre version : Kayoshin/LVDS « Promenade (Prod. Vhoor) » |
| 19 | Advocare | 1:57 | AIFF 32 bits | oui | 2024 | — |  |
| 20 | Pererratio | 1:59 | AIFF 32 bits | oui | 2024 | — |  |
| 21 | Soraya V2 | 1:06 | AIFF 32 bits | oui | 2024 | 2024-12-13 · `Soraya.als` (+1) | autre version : Vol. 13 « Soraya » |
| 22 | Particule | 2:00 | AIFF 32 bits | oui | 2024 | 2024-05-09 · `Particule down.als` (+1) | même son que Vol. 12.5 « Particule voix » |
| 23 | addidas | 1:50 | AIFF 32 bits | oui | 2024 | 2024-12-23 · `addidas.als` |  |

### LVEM Vol. 13.5

- Dossiers : `INFRA. LVEM/LVEM VOL. 13.5` — 7 fichiers.
- Projets Ableton : de 2025-01-06 à 2025-01-13 (milieu 2025-01-06).
- Numéros présents jusqu'à 9 ; **manquent : 3, 6, 7**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | L'écume des jours | 3:31 | AIFF 32 bits | oui | 2025 | 2025-01-06 · `L'écume des jours.als` |  |
| 2 | Menton | 2:32 | AIFF 32 bits | oui | 2025 | 2025-01-13 · `Menton.als` |  |
| 4 | Romeo Et Juliette | 2:50 | AIFF 32 bits | oui | 2025 | 2025-01-06 · `Romeo Et Juliette .als` |  |
| 5 | Toyota | 3:04 | AIFF 32 bits | oui | 2025 | 2025-01-06 · `Toyota.als` |  |
| 8 | Juste à temps | 1:49 | AIFF 32 bits | oui | 2025 | 2025-01-06 · `Juste à temps.als` |  |
| 9 | Perdue | 2:10 | AIFF 32 bits | oui | 2025 | 2025-01-06 · `Perdue.als` | même son que Vol. 13 « Perdue » |
| — | Ambré | 1:56 | AIFF 32 bits | non | — | — |  |

### LVEM Vol. 14

- Dossiers : `INFRA. LVEM/LVEM VOL. 14` — 22 fichiers.
- Projets Ableton : de 2025-02-03 à 2026-01-05 (milieu 2025-03-19).
- Numéros présents jusqu'à 23 ; **manquent : 23**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | La route de sable | 2:08 | AIFF 32 bits | oui | 2025 | 2025-03-19 · `La route de sable.als` |  |
| 2 | Airbus A330 | 2:13 | AIFF 32 bits | oui | 2025 | — |  |
| 3 | ARIKA 4 | 3:01 | AIFF 32 bits | oui | 2025 | 2025-03-01 · `Kendrick arte.als` (+7) | autre version : Vol. 14 « ARIKA 5 », Vol. 14 « ARIKA 6 », Vol. 14 « ARIKA 2 » |
| 4 | Corne de Gazelle | 1:51 | AIFF 32 bits | oui | 2025 | — |  |
| 5 | Sambo | 4:53 | AIFF 32 bits | oui | 2025 | 2025-03-19 · `Sambo.als` |  |
| 6 | La pour rester | 2:00 | AIFF 32 bits | oui | 2025 | 2025-03-17 · `Sample 1.als` (+2) |  |
| 7 | ARIKA 5 | 4:16 | AIFF 32 bits | oui | 2025 | 2025-03-01 · `Kendrick arte.als` (+7) | autre version : Vol. 14 « ARIKA 4 », Vol. 14 « ARIKA 6 », Vol. 14 « ARIKA 2 » |
| 8 | Bois Perdue | 2:24 | AIFF 32 bits | oui | 2025 | 2025-03-20 · `Bois Perdue.als` |  |
| 9 | Amalfi | 1:23 | AIFF 32 bits | oui | 2025 | — |  |
| 10 | ARIKA 6 | 2:07 | AIFF 32 bits | oui | 2025 | 2025-03-01 · `Kendrick arte.als` (+7) | autre version : Vol. 14 « ARIKA 4 », Vol. 14 « ARIKA 5 », Vol. 14 « ARIKA 2 » |
| 11 | Saxo VTS | 1:54 | AIFF 32 bits | oui | 2025 | 2025-02-03 · `Miyo.als` (+1) |  |
| 12 | Vitesse | 2:10 | AIFF 32 bits | oui | 2025 | 2025-03-19 · `Vitesse.als` |  |
| 13 | JET | 2:19 | AIFF 32 bits | oui | 2025 | 2025-03-20 · ` JET.als` |  |
| 14 | LAG | 2:19 | AIFF 32 bits | oui | 2025 | 2025-03-20 · `Lag.als` |  |
| 15 | Pellicule Argentée | 2:16 | AIFF 32 bits | oui | 2025 | 2025-02-03 · `Pellicule Argentée.als` |  |
| 16 | ARIKA 2 | 2:51 | AIFF 32 bits | oui | 2025 | 2025-03-01 · `Kendrick arte.als` (+7) | autre version : Vol. 14 « ARIKA 4 », Vol. 14 « ARIKA 5 », Vol. 14 « ARIKA 6 » |
| 17 | CAlité | 1:31 | AIFF 32 bits | oui | 2025 | 2025-03-19 · `CAlité .als` (+1) |  |
| 18 | Pot de vin dans une ruellle sombre | 2:09 | AIFF 32 bits | oui | 2025 | 2025-02-04 · `Rec.als` (+4) |  |
| 19 | VDQ | 4:22 | AIFF 32 bits | oui | 2025 | — |  |
| 20 | ARIKA 1 | 2:40 | AIFF 32 bits | oui | 2025 | 2025-03-01 · `Kendrick arte.als` (+7) | autre version : Vol. 14 « ARIKA 4 », Vol. 14 « ARIKA 5 », Vol. 14 « ARIKA 6 » |
| 21 | Dona | 2:20 | AIFF 32 bits | oui | 2025 | 2025-03-19 · `Dona.als` |  |
| 22 | Vole | 2:28 | AIFF 32 bits | oui | 2025 | 2026-01-05 · `Vole .als` |  |

### LVEM Vol. 15

- Dossiers : `INFRA. LVEM/LVEM Vol. 15` — 16 fichiers.
- Projets Ableton : de 2025-04-17 à 2025-08-13 (milieu 2025-05-16).
- Numéros présents jusqu'à 18 ; **manquent : 6, 13**.

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 1 | Pluie sur moi | 2:24 | AIFF 32 bits | oui | 2025 | 2025-04-17 · `Pluie sur moi.als` (+1) | même son que Vol. 15 « Let it love » |
| 2 | Bouche | 1:50 | AIFF 32 bits | oui | 2025 | 2025-04-17 · `bouche.als` |  |
| 3 | Lafuma | 1:44 | AIFF 32 bits | oui | 2025 | 2025-04-17 · `Lafuma.als` |  |
| 4 | Proie | 3:17 | AIFF 32 bits | oui | 2025 | 2025-04-17 · `Proie.als` |  |
| 5 | Let it love | 2:24 | AIFF 32 bits | oui | 2025 | 2025-08-13 · `Let it love.als` | même son que Vol. 15 « Pluie sur moi » |
| 7 | Feu Sacré | 1:40 | MP3 | oui | — | 2025-05-16 · `Feu Sacré.als` |  |
| 8 | Ancien Jean | 3:37 | AIFF 32 bits | oui | — | 2025-05-26 · `Ancien Jean.als` |  |
| 9 | Foret de pin | 3:28 | AIFF 32 bits | oui | — | 2025-05-07 · `Foret de pin V2.als` |  |
| 10 | Perma | 2:36 | AIFF 32 bits | oui | — | 2025-05-19 · `Perma.als` (+1) |  |
| 11 | Question avec réponse | 1:25 | AIFF 32 bits | oui | — | 2025-05-26 · `Question avec réponse le zin.als` (+1) |  |
| 12 | Ramier | 2:04 | AIFF 32 bits | oui | — | 2025-05-16 · `Ramier.als` |  |
| 14 | Trouve Moi | 2:08 | MP3 | oui | — | 2025-05-16 · `Trouve Moi.als` |  |
| 15 | Soleil qui se couche | 3:38 | AIFF 32 bits | oui | — | 2025-05-25 · `Soleil qui se couche.als` |  |
| 16 | Yeux Orangea | 2:40 | AIFF 32 bits | oui | — | 2025-05-26 · `Yeux Orangea.als` |  |
| 17 | AXIOME | 1:42 | AIFF 32 bits | oui | — | 2025-05-12 · `Axiome Slow.als` (+1) |  |
| 18 | Soleil qui se leve | 3:12 | AIFF 32 bits | oui | — | 2025-05-21 · `Soleil qui se leve.als` |  |

## LVEM LOST — rangé par date de projet

130 fichiers. « — » = projet Ableton non retrouvé (rangés à la fin).

| Date projet | Titre | Durée | Format | Période proche | Remarque |
|---|---|---|---|---|---|
| 2020-12-01 | Minnie | 1:14 | AIFF 16 bits | Vol. 2 |  |
| 2020-12-07 | Perle | 4:10 | AIFF 32 bits | Vol. 2 |  |
| 2020-12-08 | Miracle | 2:50 | AIFF 32 bits | Vol. 2 | même son que Vol. 2 « Miracle », MP3 Kyozai « Miracle » |
| 2020-12-10 | Grenade | 2:40 | AIFF 32 bits | Vol. 2 |  |
| 2020-12-14 | Andromède | 3:56 | AIFF 32 bits | Vol. 2 |  |
| 2020-12-14 | Ocean | 3:00 | AIFF 32 bits | Vol. 2 |  |
| 2020-12-14 | Osaka | 2:32 | AIFF 32 bits | Vol. 2 |  |
| 2020-12-14 | Soul | 4:17 | AIFF 32 bits | Vol. 2 |  |
| 2020-12-14 | Souvenir | 3:09 | AIFF 32 bits | Vol. 2 |  |
| 2021-01-02 | Regards | 3:12 | AIFF 32 bits | Vol. 2 |  |
| 2021-01-05 | Caraïbes | 2:54 | AIFF 32 bits | Vol. 2 | même son que LOST « Caraïbes-24b » |
| 2021-01-05 | Caraïbes-24b | 2:54 | AIFF 24 bits | Vol. 2 | même son que LOST « Caraïbes » |
| 2021-01-26 | Samarcande | 2:06 | AIFF 32 bits | Vol. 2 |  |
| 2021-02-04 | Demo | 2:56 | AIFF 32 bits | Vol. 2 |  |
| 2021-02-10 | Juke | 2:32 | AIFF 32 bits | Vol. 2 |  |
| 2021-05-11 | Phrygien-24b | 3:39 | AIFF 24 bits | Vol. 1 | même son que Vol. 1 « Phrygien » |
| 2021-08-11 | Brazil | 2:20 | AIFF 32 bits | Vol. 1 |  |
| 2021-08-11 | Echec | 4:08 | AIFF 32 bits | Vol. 1 |  |
| 2021-08-12 | Aurore | 3:04 | AIFF 24 bits | Vol. 1 | autre version : LOST « Aurore » |
| 2021-08-12 | Aurore | 2:53 | AIFF 32 bits | Vol. 1 | autre version : LOST « Aurore » |
| 2021-08-13 | Mugirawa | 3:49 | AIFF 32 bits | Vol. 1 | même son que Vol. 1 « Mugirawa » |
| 2021-09-01 | GTO | 3:24 | AIFF 32 bits | Vol. 1 | même son que LOST « GTO (Fort)-24b », LOST « GTO (Fort)-24b_1 », LOST « GTO (Fort) » |
| 2021-09-01 | GTO (Fort) | 3:24 | AIFF 32 bits | Vol. 1 | même son que LOST « GTO (Fort)-24b », LOST « GTO (Fort)-24b_1 », LOST « GTO-24b » |
| 2021-09-01 | GTO (Fort)-24b | 3:24 | AIFF 24 bits | Vol. 1 | même son que LOST « GTO (Fort)-24b_1 », LOST « GTO (Fort) », LOST « GTO-24b » |
| 2021-09-01 | GTO (Fort)-24b_1 | 3:24 | AIFF 24 bits | Vol. 1 | même son que LOST « GTO (Fort)-24b », LOST « GTO (Fort) », LOST « GTO-24b » |
| 2021-09-01 | GTO-24b | 3:24 | AIFF 24 bits | Vol. 1 | même son que LOST « GTO (Fort)-24b », LOST « GTO (Fort)-24b_1 », LOST « GTO (Fort) » |
| 2021-09-02 | Fiji | 3:42 | AIFF 32 bits | Vol. 1 | même son que Vol. 4 « Fiji » |
| 2021-09-05 | Ain't no body but me | 2:31 | AIFF 32 bits | Vol. 1 |  |
| 2021-09-23 | Pensée Diffuse | 1:25 | AIFF 32 bits | Vol. 1 |  |
| 2021-10-11 | Braziil | 1:22 | AIFF 16 bits | Vol. 4 |  |
| 2021-10-18 | Espace | 1:31 | AIFF 16 bits | Vol. 4 |  |
| 2021-11-16 | Rien de nouveau | 1:23 | AIFF 16 bits | Vol. 3 | autre version : Vol. 4 « Rien de nouveau » |
| 2021-11-22 | Parallele | 2:10 | AIFF 16 bits | Vol. 3 |  |
| 2021-12-07 | Mangrove (Feat. Enzo) | 3:08 | AIFF 16 bits | Vol. 3 | avec Enzo (crédit) ; autre version : Vol. 5 « Mangrove » |
| 2021-12-08 | Carioca | 2:49 | AIFF 16 bits | Vol. 3 | même son que Vol. 3 « Carioca » |
| 2022-01-18 | Tropico | 2:59 | AIFF 16 bits | Vol. 3 |  |
| 2022-01-26 | Yi (Feat. Enzo) | 1:26 | AIFF 16 bits | Vol. 3 | avec Enzo (crédit) |
| 2022-01-27 | Maison | 2:24 | AIFF 32 bits | Vol. 3 |  |
| 2022-02-26 | Depart | 1:09 | AIFF 16 bits | Vol. 3 | autre version : LOST « Depart Mix 2 » |
| 2022-02-26 | Depart Mix 2 | 1:25 | AIFF 16 bits | Vol. 3 | autre version : LOST « Depart » |
| 2022-03-04 | Pgo (Feat. Enzo) | 3:11 | AIFF 16 bits | Vol. 6 | avec Enzo (crédit) |
| 2022-03-08 | Kodak V2 | 2:49 | AIFF 16 bits | Vol. 6 |  |
| 2022-03-10 | Adoki | 2:04 | AIFF 16 bits | Vol. 6 |  |
| 2022-03-20 | Talada | 3:39 | AIFF 16 bits | Vol. 6 |  |
| 2022-04-20 | Cap de Bonne-Espérance V2 | 1:56 | AIFF 32 bits | Vol. 6 | autre version : LOST « Cap de Bonne-Espérance V6 », LOST « Cap de Bonne-Espérance V8 » |
| 2022-04-20 | Cap de Bonne-Espérance V6 | 1:56 | AIFF 16 bits | Vol. 6 | même son que LOST « Cap de Bonne-Espérance V8 » ; autre version : LOST « Cap de Bonne-Espérance V2 » |
| 2022-04-20 | Cap de Bonne-Espérance V8 | 1:56 | AIFF 16 bits | Vol. 6 | même son que LOST « Cap de Bonne-Espérance V6 » ; autre version : LOST « Cap de Bonne-Espérance V2 » |
| 2022-04-20 | Cuba Voix | 1:22 | AIFF 16 bits | Vol. 6 | même son que Vol. 5 « Cuba » |
| 2022-04-20 | Hybride | 1:23 | AIFF 16 bits | Vol. 6 | même son que LOST « Hybride », Vol. 6 « Hybride » ; autre version : LOST « Hybride 2 » |
| 2022-04-20 | Hybride | 1:24 | AAC | Vol. 6 | même son que LOST « Hybride 2 », LOST « Hybride », Vol. 6 « Hybride » |
| 2022-04-20 | Hybride 2 | 1:23 | AIFF 16 bits | Vol. 6 | même son que LOST « Hybride », Vol. 6 « Hybride » ; autre version : LOST « Hybride » |
| 2022-05-26 | Soleil Salé V0 | 1:16 | AIFF 32 bits | Vol. 6 |  |
| 2022-05-28 | Mystique V3 | 1:40 | AIFF 16 bits | Vol. 6 |  |
| 2022-05-29 | Voielacté | 1:48 | AIFF 16 bits | Vol. 6 |  |
| 2022-06-11 | Misere | 1:57 | AIFF 16 bits | Vol. 7 |  |
| 2022-07-19 | My life V2 | 5:03 | AIFF 16 bits | Vol. 7 | même son que Vol. 6 « My life V3 » |
| 2022-07-22 | La houle des contrevents | 5:29 | AIFF 16 bits | Vol. 7 |  |
| 2022-07-26 | 0311 | 1:23 | AIFF 16 bits | Vol. 7 | même son que LOST « 03h11 » ; autre version : Vol. 7 « 0311 » |
| 2022-07-28 | Gin | 2:38 | AIFF 32 bits | Vol. 7 | même son que LOST « Gin » ; autre version : LOST « Gin Slowed » |
| 2022-07-28 | Gin | 2:34 | AIFF 32 bits | Vol. 7 | même son que LOST « Gin » ; autre version : LOST « Gin Slowed » |
| 2022-07-28 | Gin Slowed | 3:44 | AIFF 32 bits | Vol. 7 | autre version : LOST « Gin », LOST « Gin » |
| 2022-07-31 | 5h11 | 2:59 | AIFF 24 bits | Vol. 7 | même son que Vol. 7 « 5h11 » |
| 2022-08-05 | Pta | 1:17 | AIFF 16 bits | Vol. 7 |  |
| 2022-11-05 | Fuego | 3:32 | AIFF 24 bits | Vol. 5 |  |
| 2022-12-07 | Jungle | 1:09 | AIFF 32 bits | Vol. 5 |  |
| 2022-12-20 | Saturne | 6:15 | AIFF 24 bits | Vol. 5 |  |
| 2023-02-17 | Dernier Metro | 2:13 | AIFF 32 bits | Vol. 5 |  |
| 2023-03-06 | Il Faut | 1:14 | AIFF 16 bits | Vol. 8 | même son que LOST « Il Faut » |
| 2023-03-06 | Il Faut | 0:55 | MP3 | Vol. 8 | même son que LOST « Il Faut » |
| 2023-03-16 | Indomptable no master 1-R128 | 3:32 | WAV 16 bits | Vol. 8 | autre version : Vol. 9 « Indomptable » |
| 2023-03-17 | Vino | 1:25 | AIFF 16 bits | Vol. 8 |  |
| 2023-04-05 | Picou | 2:11 | AIFF 32 bits | Vol. 8 |  |
| 2023-05-18 | Ballade | 1:25 | AIFF 16 bits | Vol. 8 | même son que LOST « Ballade V1 » ; autre version : LOST « Ballade Big Mix », LOST « Ballade V2 » |
| 2023-05-18 | Ballade Big Mix | 0:53 | AIFF 16 bits | Vol. 8 | autre version : LOST « Ballade V1 », LOST « Ballade V2 », LOST « Ballade » |
| 2023-05-18 | Ballade V1 | 2:40 | AIFF 16 bits | Vol. 8 | même son que LOST « Ballade » ; autre version : LOST « Ballade Big Mix », LOST « Ballade V2 » |
| 2023-05-18 | Ballade V2 | 0:53 | AIFF 16 bits | Vol. 8 | autre version : LOST « Ballade V1 », LOST « Ballade Big Mix », LOST « Ballade » |
| 2023-11-07 | Soleil de 4h du mat | 0:34 | AIFF 32 bits | Vol. 10.5 |  |
| 2023-12-11 | Sujet sensible | 0:55 | AIFF 32 bits | Vol. 10.5 |  |
| 2023-12-16 | Le Juiice RMX 2 | 2:30 | AIFF 32 bits | Vol. 10.5 |  |
| 2024-02-26 | enzo pierre belle aire | 2:18 | MP3 | Vol. 11 | avec Enzo (crédit) |
| 2024-03-27 | Nahnah | 1:19 | AIFF 32 bits | Vol. 12 |  |
| 2024-04-20 | 335i | 1:27 | AIFF 32 bits | Vol. 12 |  |
| 2024-05-11 | Pays | 2:09 | AIFF 32 bits | Vol. 12 |  |
| 2024-12-19 | Cendres | 2:18 | AIFF 32 bits | Vol. 12.5 |  |
| 2024-12-19 | Trimer | 0:40 | AIFF 32 bits | Vol. 12.5 |  |
| 2024-12-27 | Akira 3 | 3:06 | AIFF 32 bits | Vol. 12.5 | autre version : Vol. 13 « Akira 6 », LOST « Akira 4 » |
| 2024-12-27 | Akira 4 | 2:45 | AIFF 32 bits | Vol. 12.5 | autre version : Vol. 13 « Akira 6 », LOST « Akira 3 » |
| 2025-01-15 | La Turbie | 2:48 | AIFF 32 bits | Vol. 13.5 |  |
| 2025-01-17 | 4h46 | 2:56 | AIFF 32 bits | Vol. 13.5 | même son que Vol. 13 « 4h46 » |
| 2025-03-20 | 4h13 | 3:19 | AIFF 32 bits | Vol. 14 |  |
| 2025-04-17 | Pluie-24b | 3:12 | AIFF 24 bits | Vol. 14 | même son que Vol. 3 « Pluie » |
| 2025-04-19 | Chimere | 2:53 | AIFF 32 bits | Vol. 14 |  |
| 2025-05-16 | Demain | 2:46 | AIFF 32 bits | Vol. 15 |  |
| 2025-09-25 | SANTORO | 2:38 | AIFF 24 bits | Vol. 15 |  |
| 2025-09-30 | NATATION | 1:30 | AIFF 24 bits | Vol. 15 |  |
| — | 03h11 | 1:23 | AIFF 16 bits | — | même son que LOST « 0311 » |
| — | 17h56 | 2:11 | AIFF 16 bits | — |  |
| — | Accords Mineurs | 2:17 | AIFF 32 bits | — |  |
| — | Caricias slowed | 2:47 | AIFF 32 bits | — | autre version : Kayoshin/LVDS « Carícias (Prod. Vhoor) » |
| — | Ce Monde | 2:17 | AIFF 32 bits | — |  |
| — | Corazon | 1:55 | AIFF 32 bits | — |  |
| — | Detroit | 2:57 | AIFF 32 bits | — |  |
| — | Douce Amere | 1:23 | AIFF 32 bits | — |  |
| — | Elle voudrait que je l'apelle (Feat. Enzo) | 3:20 | AIFF 16 bits | — | avec Enzo (crédit) |
| — | Enduit Anglais | 2:08 | AIFF 32 bits | — |  |
| — | Favela slowed | 2:56 | AIFF 32 bits | — | autre version : Kayoshin/LVDS « Favela (Prod. Vhoor) » |
| — | Ivresse | 3:17 | AIFF 32 bits | — |  |
| — | l_estasi | 1:56 | WAV 16 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | Le Crime | 1:28 | AIFF 16 bits | — |  |
| — | Le-Coeur-en-juillet-_Isabelle_ | 2:56 | WAV 16 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | Les Gabians | 7:39 | MP3 | — |  |
| — | Liberté | 1:08 | AIFF 32 bits | — |  |
| — | Mer Blanche | 2:00 | AIFF 24 bits | — |  |
| — | Minerva | 3:36 | AIFF 16 bits | — |  |
| — | Mix Old School | 62:53 | AIFF 16 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | ouuu [music] | 3:08 | WAV 16 bits | — |  |
| — | Paix | 3:44 | AIFF 32 bits | — |  |
| — | Personne | 2:27 | AIFF 32 bits | — | même son que LOST « Personne-24b », LOST « Personne-24b_1 » |
| — | Personne-24b | 2:27 | AIFF 24 bits | — | même son que LOST « Personne-24b_1 », LOST « Personne » |
| — | Personne-24b_1 | 2:27 | AIFF 24 bits | — | même son que LOST « Personne-24b », LOST « Personne » |
| — | Phynx - Pimp | 3:19 | MP3 | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | Première | 4:48 | AIFF 16 bits | — |  |
| — | Rage fou | 2:53 | AIFF 16 bits | — | même son que Vol. 6 « Dalididi » |
| — | Sky Blue Pink | 4:11 | AIFF 16 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | Somnambule | 3:18 | AIFF 24 bits | — |  |
| — | Tune miyo | 0:17 | MP3 | — | très court (extrait ?) |
| — | Un Homme Et Une Femme | 2:42 | WAV 32 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | What Good Is A Castle, Pt. 2 | 6:06 | AIFF 16 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | You Can't Hide (Your Love From Me) | 6:09 | AIFF 32 bits | — | **sans doute pas d'INFRA** (source / sample ?) |
| — | Zizanie | 2:42 | AIFF 32 bits | — |  |

## Hors volumes : Kyozai MP3, LVDS, Amusement

| N° | Titre | Durée | Format | Pochette | Année (tag) | Projet Ableton (date la plus ancienne) | Remarque |
|---|---|---|---|---|---|---|---|
| 2 | Cœur Innocent | 3:12 | MP3 | oui | — | — | même son que Vol. 1 « Cœur Innocent » |
| 3 | Dans mon amour | 3:33 | MP3 | oui | — | — | même son que Vol. 1 « Dans mon amour » |
| 4 | Miracle | 2:50 | MP3 | oui | — | 2020-12-08 · `Miracle.als` | même son que LOST « Miracle », Vol. 2 « Miracle » |
| 5 | Voyage | 2:30 | MP3 | oui | — | 2020-12-08 · `Voyage.als` (+1) | même son que Vol. 2 « Voyage » |
| — | Melancolia | 4:48 | MP3 | oui | — | — |  |
| — | Faire des Folies | 3:18 | AIFF 16 bits | non | — | 2020-11-23 · `Faire des Folies.als` |  |
| — | Forêt | 4:00 | MP3 | oui | — | — |  |
| | *MP3* | | | | | | |
| 1 | L'Enfer (Prod. Monte Booker) | 2:51 | AIFF 24 bits | oui | 2020 | — |  |
| 2 | Tudo (Prod. Vhoor) | 1:31 | AIFF 24 bits | oui | 2020 | — |  |
| 3 | Vagues (Prod. Vhoor) | 2:29 | AIFF 24 bits | oui | 2020 | — |  |
| 4 | Amour Brésilien (Prod. Andrew & Vitus Tribe) | 2:24 | AIFF 24 bits | oui | 2020 | — |  |
| 5 | Bords de Mer (Prod. Vhoor) | 2:09 | AIFF 24 bits | oui | 2020 | — | même son que Kayoshin/LVDS « Bords de Mer (Prod. Vhoor) » |
| 6 | Mélancolie Passagère (Prod. GMP) | 1:57 | AIFF 24 bits | oui | 2020 | — |  |
| 7 | Pão de Açúcar (Prod. Vhoor) | 1:19 | AIFF 24 bits | oui | 2020 | — |  |
| 8 | Carícias (Prod. Vhoor) | 2:05 | AIFF 24 bits | oui | 2020 | — | autre version : LOST « Caricias slowed » |
| 9 | Favela (Prod. Vhoor) | 2:12 | AIFF 24 bits | oui | 2020 | — | autre version : LOST « Favela slowed » |
| 10 | Feux d'Artifice (Prod. Danifox) | 3:56 | AIFF 24 bits | oui | 2020 | — | même son que Kayoshin/LVDS « Feux d'Artifice (Prod. Danifox) » |
| 11 | Promenade (Prod. Vhoor) | 1:14 | AIFF 24 bits | oui | 2020 | 2024-12-16 · `Promenade.als` | autre version : Vol. 13 « Promenade » |
| 12 | Ciel Rosé (Prod. Vhoor) | 1:54 | AIFF 24 bits | oui | 2020 | — |  |
| 13 | Khabat (Prod. Kaytranada) | 1:32 | AIFF 24 bits | oui | 2020 | — |  |
| 14 | Feux d'Artifice (Prod. Danifox) | 2:58 | AIFF 24 bits | oui | 2020 | — | même son que Kayoshin/LVDS « Feux d'Artifice (Prod. Danifox) » |
| 15 | 160 (Prod. Vhoor) | 1:53 | AIFF 24 bits | oui | 2020 | — |  |
| — | Isolation | 2:57 | AAC | non | 2020 | — |  |
| — | Bords de Mer (Prod. Vhoor) | 3:52 | AIFF 24 bits | oui | 2020 | — | même son que Kayoshin/LVDS « Bords de Mer (Prod. Vhoor) » |
| — | Favela RMW | 2:45 | AIFF 24 bits | non | 2020 | — |  |
| | *Kayoshin/LVDS* | | | | | | |
| — | Désert | 2:53 | MP3 | oui | 2021 | 2021-09-03 · `Désert.als` |  |
| — | Bez | 2:33 | MP3 | oui | 2021 | 2021-09-02 · `Froids.als` (+1) |  |
| — | Froids | 2:48 | AIFF 32 bits | oui | 2021 | 2021-09-02 · `Froids.als` |  |
| — | Boulevard (Prod. Bez) | 2:27 | AIFF 32 bits | oui | 2021 | 2021-09-02 · `Boulevard.als` |  |
| | *Kayoshin, Diaotsu & Silba/Amusement* | | | | | | |

## Suite (phase 2, après le « go » d'INFRA)

Faire un dossier d'écoute propre, un sous-dossier par volume, avec des fichiers numérotés `01 - Titre`, pour écouter avec la barre espace dans le Finder et vérifier. Rien ne sera fait dans `Music`.
