# Audit du site — section Samples (27/11/2026, Claude)

Demande d'INFRA : « vérifie le code du site, chaque geste, surtout Samples ; faut parfait ».
Lecture seule : aucun code modifié. Tests `npm test` : verts (27 contrôles). Console : 0 erreur.
Essais : navigateur local (son coupé), ordinateur 1024 px et téléphone 375 px. Non vérifié : vrai iPhone.

## Prouvé dans le navigateur

| # | Défaut | Cause | Correction proposée |
|---|---|---|---|
| A1 | **Samples et Mix s'ouvrent en pause, sans son**, dès qu'un morceau du site a déjà été écouté puis mis en pause (5 fois sur 5). | `unlockAudio()` (`samples.js:2565`) relance en muet le lecteur du site pour débloquer l'iPhone ; l'écouteur `play` (`samples.js:2280`) croit que l'utilisateur relance sa musique et met le sample en pause. | Drapeau « déblocage en cours » ignoré par l'écouteur `play`. |
| A2 | **Téléphone : la vue A cappella déborde** (page à 596 px au lieu de 375) : logo et onglets coupés, page qui glisse de côté. Probablement la « bande blanche à droite » (T21). | Les lignes A cappella imposent leur largeur à toute la page. | `.sx-vlist{contain:inline-size}` — essayé en direct : 375 px. |
| A3 | **Le sélecteur des années sort de l'écran à droite** (texte coupé). | Taille mesurée avant d'être rempli (`samples.js:1209`). | Remplir (`paint`) avant de placer. |
| A4 | **Le lecteur plein écran saute d'environ 60 px** quand le sample passe à ton morceau (1 grande pochette au lieu de 2) : le doigt qui visait la barre tombe sur le BPM. | Hauteur de la zone pochettes différente selon la phase. | Réserver la même hauteur dans les deux phases. |
| A5 | **42 samples ont une fausse pochette** « SAMPLE 2 · INFRA » (Travis Scott, Biggie, Jul, Future…). | Image de remplacement copiée sous leur identifiant. | Trouver les vraies pochettes (liste dans ce fichier via le script d'audit). |
| A6 | Album arabe : « نهضة · 79 → 63 BPM » s'affiche « BPM 63 → 79 » (sens inversé). | Texte droite-à-gauche non isolé. | `<bdi>` autour du nom d'album. |
| A7 | Après le sélecteur des années, la ligne reste surlignée en rose. | `closeYears()` n'enlève pas `.sel`. | L'enlever à la fermeture. |
| A8 | La recherche ne trouve pas les samples (« Travis » → aucun résultat). | Recherche limitée aux titres/albums/playlists. | Idée : ajouter les samples à la recherche. |
| A9 | Fermer le plein écran **arrête** les samples ; le mini-lecteur montre alors le dernier morceau INFRA, pas le sample. | Choix du code (`close()` arrête tout). | Idée : continuer la lecture avec un mini-lecteur Samples. À décider par INFRA. |

## Relu dans le code (agent, vérifié par Claude sur les points clés)

Grave
- C1 « Afficher les samples » d'un morceau qui n'a que des voix (ETNA, PHARMAKON, Co27, TAKEMIKASUCHI, BONHEUR, COMETE, Posé) : le grand lecteur se ferme et rien ne s'ouvre (`openTrack`, `samples.js:3963`).
- C2 CONTEMPLATION : entrée du sample à 2:32 dans un morceau de 2:05 → environ une minute de silence.

Moyen
- C3 Pause juste avant la fin d'une partie (YouTube) : la lecture repart seule.
- C4 Échap / Espace / flèches pilotent le lecteur alors qu'un menu clic droit ou le sélecteur est ouvert ; Échap laisse le menu à l'écran.
- C5 Geste Retour (bord gauche iPhone) : le lecteur reste ouvert sur la page d'avant.
- C6 NYQUIST « LIVE SESSION MALVADO » : extrait de 7 s pour un passage de 45 s.
- C7 3 samples sans passage (Microsoft Sound, Remembrances…, Laure) : les toucher lance un autre sample.
- C8 « Aléatoire » de la page album ne marche pas en Mix (clé d'enregistrement différente).
- C9 Le repère micro d'A cappella ne s'affiche jamais (`current()` ne donne pas `v`, `src`, `at`).
- C10 Appui long : le toucher suivant peut être avalé (non prouvé sur appareil).
- C11 Hors ligne (`tracks.json` absent) : Samples muets sans message.
- C12 Pré-lecture muette du morceau qui peut redevenir audible en même temps que le sample (non prouvé à l'oreille).

Mineur
- C13 Lecture en flux : le son part ~1 s avant son fondu. C14 Glisser à gauche sur une page album ne fait rien. C15 Horloge : tâches annulées qui reviennent (latent). C16 Années non utilisables au clavier. C17 Focus non gardé dans le lecteur. C18 Pas de message « sample indisponible ». C19 NASCAR « Torn Apart » : extraits d'une autre vidéo (`84MOZlcSln4`). C20 ~50 samples « Artiste à compléter » ; ~12 ont la chaîne YouTube comme artiste (« André Navarro II »). C21 « Samples de l'album » ouvre selon la dernière section visitée. C22 Clic droit dans le lecteur : années du mauvais album (rare).

## Ordre proposé
1. A1, A2, A3, A4, A7, A6, C1, C4, C5 (code, petit et sûr).
2. Données : A5, C2, C6, C7, C19, C20 (pochettes et extraits).
3. Le reste ; A8 et A9 sur décision d'INFRA.
