# 2 · Interface du Mix, des pictos et d'A cappella (agent interface, 20/11/2026)

Lecture seule : aucun fichier du site modifié, rien commité. Plan pour l'agent principal, qui en fera la maquette.
Registre lié : `LOT_SAMPLES_20261119.md`, section T (T1 à T8). Maquette validée à garder : `MAQUETTE_SAMPLES_MIX_V1_20261119.md`.

## En bref

1. **En haut, trois pictos** : disque (Samples), deux ondes qui se croisent (Mix), micro (A cappella). Le picto choisi passe **plein et foncé**, avec son nom en petit dessous. Les autres restent en trait gris. Rien derrière.
2. **Page Mix** : une **pile de pochettes** à toucher pour lancer. Dessous, une ligne qui montre les réglages en cours (« Auto · Fondu »). Puis la grille des albums de la V1, inchangée.
3. **Pendant une transition**, la pochette suivante glisse sur l'actuelle au rythme du fondu, le picto de l'effet suit le bord, et le tempo passe d'un chiffre à l'autre.
4. **Menu ⋯** : durée (Aucune · 5 s · 10 s · Auto), effet (6 pictos plus « Signature »), « Écouter la transition », « Remettre par défaut ».
5. **A cappella** : une mini-ligne du morceau avec le micro posé là où la voix entre. On la touche pour y aller.
6. **Ludique sans charge** : tout ce qui bouge suit le son, et rien ne bouge sans raison.

Prouvé (dans le code) : sur iPhone, ton morceau (lecteur `<audio>` du site) ne peut pas faire de fondu aujourd'hui : on coupe sec (`canFade`, `samples.js` ~1828). Seuls les extraits de samples (Web Audio) font de vrais fondus partout.
Supposé : faire passer ton morceau par Web Audio rendrait fondu et effets possibles sur iPhone. **À prouver par l'agent son avant de promettre les effets sur iPhone.**
Non vérifié : le fonctionnement exact du Mix de Spotify. Je ne l'ai pas regardé sur le web : c'est le rôle de l'agent web.

---

## 1. La barre de pictos (Mac et iPhone)

### Pictos choisis

| Section | Picto | Pourquoi |
|---|---|---|
| **Samples** | **Disque vinyle** : rond, petit rond au centre, un arc de sillon | Un sample, c'est le disque d'origine. C'est le geste du digger. Le disque ne ressemble ni au micro ni aux ondes. |
| **Mix** | **Deux ondes qui se croisent** : l'une descend, l'autre monte, sans flèche | Montre un enchaînement, ce qu'est le Mix. Sans flèche et en courbes douces, on ne le confond pas avec l'aléatoire (flèches croisées, déjà dans la page). |
| **A cappella** | **Micro** (l'exemple d'INFRA) | Tout le monde le comprend. Ce micro sert aussi de repère d'entrée de la voix (section 5) : un seul sens pour un seul picto. |
| (plus tard) Crédits, E1 | Fiche avec trois lignes, ou « i » | Seulement si Crédits rejoint cette barre. 4 pictos tiennent sur un iPhone SE. |

Croquis (24 × 24, trait 1,9 comme les pictos actuels, propositions à affiner dans la maquette) :

```svg
<!-- Samples : vinyle -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 5.8a6.2 6.2 0 0 1 6.2 6.2"/></svg>
<!-- Mix : deux ondes qui se croisent (fondu enchaîné) -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M2.5 7c6 0 7 10 19 10"/><path d="M2.5 17c6 0 7-10 19-10"/></svg>
<!-- A cappella : micro -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>
```

### État actif (« surligné » sans fond)

La charte interdit tout fond, toute pastille et tout point. « Surligné » se fait donc par le picto lui-même :
- **choisi** : picto **plein** (variante remplie) en encre 100 %, et son **nom dessous** en 11-12 px gras (« Mix »). Le mot informe : il dit où l'on est ;
- **pas choisi** : trait seul, gris 35 % (règle de la charte), sans mot ;
- passage de l'un à l'autre en 150 ms, sans rien quand « Réduire les animations » est actif.

Variante si INFRA veut plus marqué : un trait fin de 2 px sous le mot actif (un trait, pas une boîte). Voir QCM 1.

### Place et taille

```
iPhone (375 → 440)                         Mac (fenêtre large)
┌───────────────────────────────┐          ┌──────────────────────────────────────────────┐
│ ◉       ≈        🎙        ⋯  │ ← collée │ ◉      ≈      🎙                          ⋯  │
│ Samples                       │   en haut│ Samples                                      │
│ ───────────────────────────── │          │ ──────────────────────────────────────────── │
│ (contenu de la section)       │          │ (contenu)                                    │
```
- **iPhone** : marge 16, case de 44 × 44 pt par picto, dessin de 28 pt, écart 24. La barre reste collée en haut quand on fait défiler la page, dans la zone sûre (jamais sous l'île). Le **⋯** est au bord droit, seulement sur Mix.
- **Mac** : marge 20, case de 44 × 44, dessin de 26. Même ligne de départ que la grille d'albums. Le ⋯ est aligné sur le bord droit de la grille.
- Elle remplace les grands mots « Samples · Mix · Acapella » (34 px) et la phrase « sx-sub » dessous. Charte : pas de phrase d'explication à l'écran. La bulle d'aide garde la phrase.

### Gestes

| Geste | iPhone | Mac |
|---|---|---|
| Changer de section | toucher le picto | clic ; touches **1 / 2 / 3** ; **← / →** quand la barre a le focus (onglets standard) |
| Glisser entre sections | glisser à gauche ou à droite sur le contenu de la page, **pas** à moins de 24 pt du bord (le bord sert au retour de Safari) | trackpad à deux doigts : non, il rentre en conflit avec Précédent/Suivant du navigateur |
| Aide | VoiceOver lit « Mix, onglet, sélectionné » | bulle d'aide « Mix (2) » au survol |
| Mémoire | la dernière section est rouverte (`pref.sec`, déjà en place) | idem |

⌘1, ⌘2 et ⌘3 ne sont pas utilisables : le navigateur s'en sert pour changer d'onglet. On prend 1, 2, 3 seuls, actifs hors champ de saisie.

---

## 2. La page Mix (Mac et iPhone)

L'idée : **on touche, ça part, ça enchaîne**. Rien à choisir pour commencer.

```
iPhone                                         Mac
┌───────────────────────────────┐   ┌───────────────────────────────────────────────────┐
│ ◉       ≈        🎙        ⋯  │   │ ◉     ≈     🎙                                 ⋯  │
│          Mix                  │   │       Mix                                         │
│    ┌─────────┐                │   │  ┌─────────┐   Tout le Mix                         │
│   ┌┴────────┐│   ← pile de 3  │   │ ┌┴────────┐│   212 enchaînements · 78 → 132 BPM    │
│  ┌┴────────┐││     pochettes  │   │┌┴────────┐││   BPM  ⤨        ≈ Auto · Fondu ›     │
│  │    ▶    │┘│                │   ││    ▶    │┘│                                      │
│  └─────────┘─┘                │   │└─────────┘─┘                                      │
│ Tout le Mix                   │   │ ───────────────────────────────────────────────── │
│ 212 enchaînements · 78→132 BPM│   │ [album] [album] [album] [album] [album] [album]   │
│ BPM  ⤨          ≈ Auto · Fondu│   │                                                   │
│ ───────────────────────────── │   └───────────────────────────────────────────────────┘
│ [album] [album]               │
│ [album] [album]               │
```

- **Pile de pochettes** : les 3 prochaines du Mix, décalées de quelques points, comme un paquet de cartes. Toucher = lancer « Tout le Mix ». En lecture, la carte du dessus part sur le côté à chaque transition (même geste que dans le lecteur). Avec « Réduire les animations », la pile change sans glisser.
- **« Tout le Mix »**, le nombre d'enchaînements et l'**écart de tempo** (« 78 → 132 BPM ») : le tempo reste affiché partout.
- **BPM et aléatoire côte à côte** : on garde les deux pictos de la V1 tels quels.
- **Ligne des réglages** « ≈ Auto · Fondu › » à droite : le picto de l'effet en cours suivi de deux mots qui informent. La toucher ouvre le même menu que ⋯. Elle sert de rappel visible pour qu'on ne cherche pas les options.
- **Grille des albums** (« Mix par album », validé V1) : inchangée.

⚠️ Changement par rapport à la V1 : « Tout le Mix » était une ligne avec un petit ▶ rouge. Il devient une pile de pochettes. **À valider par INFRA** (QCM 3). Si c'est refusé, on garde la ligne V1 et on ajoute seulement la ligne des réglages.

---

## 3. Le lecteur pendant une transition (Mac et iPhone)

On garde le lecteur plein écran validé : fond de pochette floutée, glisser vers le bas pour fermer, titre en Antique Olive, gros BPM à droite.

### Ce qui se passe à l'écran, au rythme du son

```
 avant            pendant (40 %)              fin
┌────────┐       ┌────┬───┐                  ┌────────┐
│  A     │  →    │ A  │ B │ ← le bord glisse │   B    │
│        │       │    │≈  │   picto de l'effet│        │
└────────┘       └────┴───┘   posé sur le bord└────────┘
 Titre A          Titre A ↘ Titre B (fondu)    Titre B
 92 BPM           92 … 95 … 98                  98 BPM
```

1. **La pochette suivante glisse** depuis la droite sur la pochette en cours. La position du bord = le temps écoulé de la transition (de 0 à 100 %). Le fondu sonore et l'image avancent donc ensemble.
2. **Le picto de l'effet** (≈, écho, reverb…) avance sur le bord qui glisse. Il est blanc, sans fond, avec une ombre douce pour se lire sur toutes les pochettes. Il disparaît à la fin.
3. **Titre et artiste** : croisés en fondu au milieu de la transition.
4. **Le gros BPM compte** de l'ancien tempo au nouveau (92… 95… 98). Ludique, et utile : on voit l'écart.
5. **Barre** : la zone de transition est dessinée à la fin de la barre par un **dégradé** du blanc vers le gris. On sait qu'elle arrive.
6. **« À suivre »** : entre deux lignes, à la place d'un trait, le **picto de l'effet et sa durée** (« ≈ 8 s »), en gris, sans pastille ni fond. Ce que l'agent principal appelait la « pastille » devient un simple picto : la charte interdit les pastilles pleines.
   - Toucher ce picto ouvre le choix de l'effet **pour cette transition seulement**. Le picto devient alors foncé pour montrer qu'il diffère du Mix.
   - « Comme le Mix » le remet comme avant.
   - (À faire en 2e temps si la page devient chargée.)

**Réduire les animations** (Mac et iPhone) : pas de glissé, la pochette change en simple fondu d'opacité, le BPM saute directement au nouveau chiffre, le picto de l'effet reste fixe au centre bas de la pochette pendant la transition.

**Effet « aléatoire »** : on montre toujours l'effet **vraiment joué**, jamais le dé. On apprend ainsi en écoutant.

### Gestes du lecteur (ajouts seulement)

| Geste | iPhone | Mac |
|---|---|---|
| Écouter la prochaine transition maintenant | menu ⋯ › « Écouter la transition » | idem, ou **T** |
| Passer la transition (aller à la fin) | toucher Suivant pendant la transition | → |
| Revenir avant la transition | Précédent pendant la transition = retour au morceau A, 10 s avant | ← |
| Fermer | glisser vers le bas (gardé), ✕ | Échap, ✕ |

---

## 4. Le menu ⋯ : options du Mix (Mac et iPhone)

Le ⋯ est **à deux endroits** : sur la page Mix (bord droit de la barre de pictos) et en haut du lecteur Mix, juste avant le ✕. On réutilise le menu ⋯ qui existe déjà sur le site (`ta-menu` dans `app.js`) : **popover sur Mac, feuille du bas sur iPhone**, version sombre dans le lecteur.

```
iPhone : feuille du bas                         Mac : popover sous le ⋯
┌───────────────────────────────┐                ┌──────────────────────────────────┐
│ Transition                    │                │ Transition                       │
│ Aucune   5 s   10 s   [Auto]  │                │ Aucune  5 s  10 s  [Auto]        │
│               Auto = 4 mesures│                │                  Auto = 4 mesures│
│ Effet                         │                │ Effet                            │
│  ≈        ◌))      ‧‧‧        │                │ ≈    ◌))   ‧‧‧   ⟋‾   |⁞   ⚄   ✦ │
│ Fondu   Reverb    Écho        │                │ Fondu Reverb Écho Basses Temps   │
│  ⟋‾       |⁞       ⚄          │                │            Hasard Signature      │
│ Basses   Temps   Hasard       │                │ ──────────────────────────────── │
│  ✦ Signature INFRA            │                │ ▶ Écouter la transition        T │
│ ───────────────────────────── │                │ ↺ Remettre par défaut            │
│ ▶ Écouter la transition       │                └──────────────────────────────────┘
│ ↺ Remettre par défaut         │
└───────────────────────────────┘
```

### Durée de transition

- **Aucune · 5 s · 10 s · Auto**. Ici des mots, car un chiffre informe. Le choix actif est foncé et gras ; les autres sont gris noir (A1 : plus de gris pâle).
- **Auto (proposé par défaut)** : **4 mesures** au tempo du morceau qui se termine, limitées entre 4 et 12 s. À 90 BPM, cela fait environ 10,7 s ; à 128 BPM, 7,5 s.
  - Un sous-titre discret donne la valeur réelle : « Auto = 4 mesures ».
  - Sans BPM connu : 8 s.
  - Limite : les données ont le tempo (`bpm`) mais **pas la position du 1er temps**. « Auto » règle donc une durée juste en mesures, mais **pas encore calée sur le temps 1**. Le dire à INFRA et ne pas le promettre.
- « Aucune » : coupe sèche, la pochette change d'un coup. Pas de glissé, puisqu'il n'y a pas de fondu.

### Effets (un seul actif à la fois)

| Effet | Picto | Pourquoi ce dessin |
|---|---|---|
| **Fondu** (défaut) | ≈ les deux ondes croisées, comme Mix | Le fondu, c'est le Mix de base : même dessin. |
| **Reverb** | un point suivi de 3 arcs qui s'estompent | Le son qui remplit une salle, d'un seul tenant. |
| **Écho** | 3 traits verticaux de plus en plus petits | Des répétitions séparées, à la différence de la reverb. |
| **Filtre de basses** | courbe d'égaliseur : plate à droite, qui plonge à gauche | La courbe de filtre d'Ableton : INFRA la reconnaît d'emblée. |
| **Coupe sur le temps** | trait vertical sur 4 petites graduations | Une coupe nette sur une grille de temps. Mêmes réserves que « Auto » : il faut le 1er temps. |
| **Hasard qui écoute** | un **dé** (5 points) | Surtout pas les flèches croisées : elles veulent déjà dire « ordre aléatoire ». Le dé dit « tirage », sans confusion. |
| **Signature INFRA** (idée) | ✦ étincelle, ou le point « . » d'INFRA (QCM 5) | Une transition maison. Exemple : filtre de basses qui monte sur 2 mesures, écho sur le dernier temps, entrée du morceau suivant pile sur le 1. |

- Nom sous chaque picto dans le menu : les pictos d'effet ne sont pas universels, le mot informe. Ailleurs (page, lecteur, À suivre), le picto est seul.
- **Hasard qui écoute** : il choisit selon l'écart de tempo entre les deux morceaux :
  - écart faible (< 4 BPM) → fondu long ;
  - écart moyen → filtre de basses ;
  - grand écart (> 12 BPM) → écho ou coupe sur le temps (là où un fondu sonnerait faux).
  - Règle simple, prévisible, à affiner à l'oreille.
- **Toucher un effet pendant la lecture** = il est choisi, et la prochaine transition l'utilise.
- **« Écouter la transition »** saute 6 s avant la prochaine transition : on entend tout de suite ce qu'on vient de choisir. C'est le cœur du côté ludique.
- **Annuler** : après chaque changement, le petit message existant du site (`ta-toast`) affiche « Effet : Écho · Annuler » pendant 4 s. Sur Mac, ⌘Z fait la même chose tant que le message est visible.
- **Remettre par défaut** : Auto + Fondu.
- **Mémoire** : réglages gardés dans `infra-samples` (localStorage, déjà en place).

### iPhone : effets impossibles

Tant que ton morceau ne passe pas par Web Audio, le fondu et les effets ne marchent pas sur iPhone **du côté de ton morceau**.
- Ne pas cacher les options. Les montrer grisées (35 %), avec la bulle « Pas encore sur iPhone ».
- Ne pas faire semblant : une glissée de pochette sur une coupe sèche serait un mensonge visuel.
- Si l'agent son prouve que Web Audio marche sur iPhone, tout s'active.

---

## 5. A cappella : repère d'entrée de la voix (Mac et iPhone)

On reste dans le lecteur plein écran actuel. On ajoute **une seule ligne** sous la barre :

```
 ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬ (barre de la voix, comme aujourd'hui)
 0:00                                   0:42
 Marjolaine ───────────🎙──────────────── 3:05
                      1:12   Aller au morceau ›
```

- **Mini-ligne du morceau** : un trait fin de 2 px pour toute la durée de ton morceau, avec le **micro** posé à la seconde où la voix entre (`at`). C'est le même micro que la barre du haut : on le reconnaît.
- **Toucher le micro ou la ligne** = « Aller au morceau » (B3) à cet endroit. La zone touchable fait au moins 44 pt de haut, invisible.
- **Petit plus ludique** : 4 temps avant l'entrée de la voix dans le morceau, le micro « respire » au tempo, sur 4 battements. Rien si « Réduire les animations » est actif.
- **Sans temps connu** (3 samples, D4) : pas de micro, la ligne n'apparaît pas. Jamais de repère faux.
- **Le rouge n'est pas utilisé ici.** Voir 6.

---

## 6. Rouge : le doser

Le rouge `#e0353b` est aujourd'hui à 4 endroits : ▶ « Tout », partie sample de la barre, légende sample active, titre de la ligne en cours dans À suivre. Proposition :
- **une seule fonction pour le rouge** : « le sample », c'est-à-dire la partie sample de la barre et son mot dans la légende. C'est tout ;
- ligne en cours dans « À suivre » : **blanc gras** (règle de la charte : foncé ou gras), plus de rouge ;
- ▶ de « Tout le Mix » : blanc ou encre, puisque la pile de pochettes le remplace ;
- sur fond sombre, un rouge **moins saturé et un peu plus clair** (ordre d'idée `#e5605f`). Couleur exacte à faire choisir par INFRA sur capture côte à côte (QCM 4).

---

## 7. Tableau des options (format V1)

| Élément | Gestes | L'enlever / le désactiver | Revenir |
|---|---|---|---|
| Barre de pictos Samples · Mix · A cappella | toucher le picto ; Mac : 1/2/3, ←/→ sur la barre ; iPhone : glisser sur le contenu (hors bords) | rester sur une section | toucher l'autre picto (dernière section retenue) |
| Glisser entre sections (iPhone) | glisser gauche/droite | ⋯ › « Glisser entre sections » décoché | recocher, ou « Remettre par défaut » |
| Pile de pochettes (Tout le Mix) | toucher = lancer ; Mac : Espace si la pile a le focus | ne pas toucher (rien ne part seul, B5) | ✕ ou glisser vers le bas dans le lecteur |
| BPM / aléatoire (gardé V1) | toucher le picto (BPM ↑, BPM ↓, ordre des morceaux) | toucher l'actif = ordre des morceaux | toucher encore ; retenu par écran |
| Ligne des réglages « ≈ Auto · Fondu › » | toucher = ouvre le menu du Mix | — (rappel, toujours là sur Mix) | — |
| Menu ⋯ du Mix | toucher ⋯ ; Mac : clic, Entrée sur le focus | Échap, toucher dehors, glisser la feuille vers le bas (iPhone) | rouvrir ⋯ |
| Durée de transition | toucher Aucune / 5 s / 10 s / Auto | « Aucune » = coupe sèche | « Remettre par défaut » (Auto) ; « Annuler » 4 s ; Mac ⌘Z |
| Effet | toucher un des 7 pictos | choisir Fondu (le plus neutre) | « Remettre par défaut » (Fondu) ; « Annuler » 4 s ; Mac ⌘Z |
| Hasard qui écoute | toucher le dé | choisir un autre effet | idem |
| Signature INFRA | toucher ✦ | choisir un autre effet | idem |
| Écouter la transition | ⋯ › « Écouter la transition » ; Mac : T | — | Précédent = retour 10 s avant la transition |
| Pochette qui glisse + picto sur le bord | automatique pendant une transition | « Réduire les animations » du système = simple fondu | réglage système |
| BPM qui compte | automatique pendant une transition | « Réduire les animations » = saut direct | réglage système |
| Effet d'une seule transition (À suivre, 2e temps) | toucher le picto entre deux lignes | « Comme le Mix » | idem |
| Repère de voix (A cappella) | toucher le micro ou la mini-ligne = aller au morceau | absent si pas de temps connu | ✕ / glisser vers le bas pour revenir au lecteur de voix |
| Micro qui respire | automatique 4 temps avant l'entrée | « Réduire les animations » | réglage système |
| Fermer le lecteur (gardé) | glisser vers le bas, ✕, Échap | — | rouvrir l'album ou la pile |

---

## 8. Ludique sans être chargé : les 5 règles

1. **Tout ce qui bouge suit le son** : pochette qui glisse, BPM qui compte, micro qui respire. Aucun mouvement décoratif.
2. **Un seul nouvel objet par écran** : la pile sur la page Mix, le picto sur le bord dans le lecteur, le micro dans A cappella.
3. **On entend tout de suite ce qu'on choisit** (« Écouter la transition ») : c'est ce qui rend le réglage amusant, pas les animations.
4. **Le hasard se montre** : l'effet joué s'affiche, on comprend ce que le dé a choisi.
5. **Bons défauts** (Auto + Fondu) : on n'ouvre jamais le menu si on ne veut pas.

À ne pas faire :
- aucune phrase à l'écran ;
- aucun fond ni pastille derrière un picto ;
- jamais deux fois la même info (le BPM est dans le gros chiffre, pas aussi dans le titre) ;
- aucune forme d'onde animée en permanence (lourd sur iPhone, et ça distrait).

---

## 9. Pièges

- **Taille de cible** : toute zone touchable ≥ 44 × 44 pt (pictos de la barre, effets du menu, micro, picto entre deux lignes). Le dessin peut être plus petit, la zone non. Effets du menu : 3 colonnes × 64 pt sur iPhone SE (375 pt), ça tient.
- **Contraste** :
  - pictos inactifs à 35 % : lisibles en trait 1,9 sur blanc, mais **pas en dessous** ;
  - dans le lecteur sombre, inactifs à 40-45 % de blanc au minimum ;
  - picto sur la pochette qui glisse : blanc + ombre douce, sinon il disparaît sur une pochette claire.
- **Confusions de pictos** : flèches croisées = ordre aléatoire ; dé = effet au hasard ; deux ondes = Mix et fondu. Ne jamais échanger ces sens.
- **iPhone, Safari** :
  - glisser depuis le bord gauche = retour de Safari : zone de glissement interdite à moins de 24 pt du bord ;
  - glisser vers le bas pour fermer : il faut garder la zone de prise hors barre et hors commandes (déjà fait, `samples.js` ~2571) ;
  - `navigator.vibrate` n'existe pas sur iPhone : pas de retour haptique à promettre.
- **iPhone, son** : fondu et effets impossibles sur ton morceau tant qu'il n'est pas en Web Audio (prouvé dans le code) → options grisées, pas de faux glissé.
- **Mouvement réduit** : chaque animation a sa version fixe (voir tableau). À tester avec le réglage système.
- **Charte** :
  - sélection = plein, foncé et gras, **sans point** ;
  - marges : iPhone 16, Mac 20 ; écarts dans l'échelle 4 à 32 ;
  - pas de défilement horizontal de la barre, même à 375 pt.
- **Orthographe** : INFRA dit « A cappella », le code affiche « Acapella ». La forme correcte est « a cappella ». Ne pas changer sans son accord (QCM 2).
- **Données** : pas de 1er temps dans les données → « Auto en mesures » et « Coupe sur le temps » ne seront justes en durée que **pas en calage**, tant qu'un agent n'a pas mesuré le temps 1.
- **Télémétrie** (dès le départ, sans contenu privé) :
  - `samples_section` (existe) ;
  - nouveaux : `samples_mix_opt {dur, fx}`, `samples_mix_fx {fx, dbpm}` (effet joué et écart de tempo), `samples_mix_try`, `samples_tab_swipe`, `samples_voice_mark`.

---

## 10. Questions pour INFRA (QCM, recommandé en premier)

1. Picto choisi « surligné » : **(a) plein + nom dessous** · (b) plus un trait fin sous le nom · (c) plein seul, sans mot.
2. Nom affiché : **(a) « A cappella »** (correct) · (b) garder « Acapella ».
3. Page Mix : **(a) pile de pochettes à toucher** · (b) garder la ligne « Tout le Mix » de la V1 et ajouter seulement la ligne des réglages.
4. Rouge : **(a) seulement la partie sample de la barre, ton plus doux** · (b) garder les 4 endroits actuels, ton plus doux · (c) inchangé.
5. Signature INFRA : **(a) étincelle ✦** · (b) le point « . » d'INFRA · (c) pas de Signature pour l'instant.
6. Effet par défaut : **(a) Fondu** · (b) Hasard qui écoute (plus surprenant, plus risqué).
7. Effet par transition dans « À suivre » : **(a) plus tard (2e temps)** · (b) tout de suite.
