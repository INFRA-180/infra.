# 3 · WEB — Mix, transitions et lecteur Web Audio (recherche du 20/11/2026)

Agent web, lecture seule. Légende : **Sûr** = plusieurs sources concordantes ou doc officielle · **Discuté** = sources en désaccord ou une seule · **À essayer** = idée à tester dans le site.
Numéros entre crochets = liens en bas.

## En bref

- Spotify « Mix » est la référence : un bouton **Mix** dans la barre de la playlist, un petit **« Auto »** entre chaque titre, et un panneau avec **deux ondes** zoomées sur le passage, BPM + tonalité (Camelot) sur chaque titre, 3 réglages (Volume, Égaliseur, Filtre) avec des préréglages (Fade, Rise, Blend…) et des courbes qu'on tire au doigt.
- Apple Music AutoMix : zéro réglage, juste un interrupteur et une petite animation « Mixing ». Critiqué parce qu'il mixe parfois au mauvais moment.
- djay règle la durée **en mesures ou en secondes** et nomme ses transitions : Fade, Filter, EQ, Echo, Dissolve, Riser, Neural Mix.
- Pictos : **picto + mot** pour les filtres ; picto seul seulement pour les gestes universels (lecture, recherche).
- Web Audio : tout faisable sans bibliothèque (fondu à puissance égale, reverb générée, écho calé sur le tempo, filtre de basses). iPhone : déverrouiller au toucher, relancer le contexte au retour, `navigator.audioSession.type = "playback"`, CORS R2 + `crossorigin`.

---

## 1. Les « Mix » des apps musicales

### Spotify Mix (bêta Premium août 2025, mises à jour 2026)
**Sûr** [1][2][3][4][5]
- **Où** : bouton « Mix » dans la rangée sous le bouton lecture de la playlist (même rangée que les filtres). Un appui = Mix allumé : Spotify crée une transition automatique entre chaque paire de titres, marquée **« Auto »** entre les lignes.
- **Écran d'édition** : on touche « Auto » entre deux titres → panneau qui joue la transition, avec **les ondes des deux titres zoomées sur le passage**, des **repères de temps (beats)**, et une vue d'ensemble en haut pour se déplacer. On fait glisser une onde pour choisir **le moment** du passage.
- **Réglages** : préréglages « Fade », « Rise », « Blend »… ; trois familles **Volume / EQ / Filtre**, 7 à 9 préréglages chacune. Depuis l'été 2026 : bouton « Customize » → **3 points sur une courbe** qu'on déplace (début, pente, fin). Enregistrer en haut à droite, X pour annuler.
- **Infos affichées** : **BPM** et **tonalité en notation Camelot** (ex. 8A) sur chaque titre, dans la liste et dans l'éditeur.
- **Février 2026 « Smart Reorder »** : réordonne la playlist par BPM et tonalité pour des passages plus doux [2].
- Pochettes : autocollants et étiquettes réservés aux playlists mixées [1].
- Durée : pas de réglage en secondes ; la durée vient de la forme de la courbe et des points.

**Ce que les gens en disent** [6][7][8]
- Aimé : beaucoup de contrôle, transitions longues plus naturelles, « devenir DJ de sa playlist », >220 millions d'heures écoutées en mode mixé (chiffre Spotify).
- Critiqué : **tout est mixé ou rien** (demande n°1 du forum : couper le mix entre deux titres précis, ex. titres d'album qui s'enchaînent déjà) ; ne marche **qu'en ordre, pas en aléatoire** ; pas sur Spotify Connect ; seulement sur ses propres playlists.

### Apple Music AutoMix (iOS 26, juin-sept. 2025 ; AirPlay en 26.1)
**Sûr** [9][10][11][12]
- Réglages > Apps > Musique > « Transitions » : AutoMix / Fondu enchaîné (1 à 12 s) / rien. Un petit bouton dans l'écran de lecture l'allume ou l'éteint.
- Étirement du temps + calage des temps (beat matching), automatique, **aucun réglage**.
- À l'écran : une petite animation **« Mixing »** dans l'écran En lecture au moment du passage. Pas d'onde, pas de BPM.
- Désactivé tout seul pour un album joué dans l'ordre et quand les styles sont jugés incompatibles ; seulement le catalogue Apple Music.
**Discuté** : avis partagés — « élégant, organique » chez certains testeurs ; « coupe trop tôt », mélanges bizarres (heise), « à désactiver » (BGR).

### djay (Algoriddim) — Automix
**Sûr** (doc officielle) [13]
- Transitions : Automatique, Fade, Filter, EQ, Echo, Dissolve, Riser, Tremolo, Neural Mix (séparation voix/batterie).
- **Durée : automatique, ou en mesures, ou en secondes.**
- Tempo : off / sync / sync + glissement progressif du tempo / auto.
- Points d'entrée et de sortie automatiques ou repères posés à la main ; durée max de lecture par titre.
**Discuté** : la grosse refonte date de 2021 ; rien de majeur trouvé en 2025 côté Automix. Depuis déc. 2025, les playlists Spotify s'ouvrent dans djay et rekordbox [5].

### Rekordbox / Serato
- Rekordbox : un Auto Mix existe mais reste basique, 2025 = année d'intégrations plutôt que de nouveautés [14]. **Discuté** (sources tierces).
- Serato : « Autoplay » charge juste le titre suivant **sans mélanger** ; des DJ réclament encore un vrai fondu en nov. 2025 [15].

### YouTube Music, Deezer
- YouTube Music : **pas de fonction de mix** confirmée (août 2025, article qui la réclame) [16].
- Deezer : simple **fondu enchaîné** réglable 1 à 30 s (« Deezer Labs »), Android pour tous en oct. 2025, déjà sur iOS [17].

**À essayer pour le site** : reprendre le duo « Auto par défaut + ouvrir le passage pour voir/régler » de Spotify, la durée **en mesures** de djay, et le choix « mix ou pas » **titre par titre** (ce que Spotify n'a pas, et que les gens réclament).

---

## 2. Barres de pictos / filtres en haut d'écran

**Sûr** [18][19][20][21]
- NN/g : un picto doit être **accompagné d'un mot** pour être compris dans son contexte. Un picto propre à l'app, sans mot, n'est deviné qu'environ **1 fois sur 3** (étude UserTesting).
- Exceptions : lecture, pause, recherche (loupe), partager — compris sans mot, mais la loupe seule se trouve moins vite.
- Apple (HIG, Liquid Glass iOS 26) : « ne pas faire deviner ce que fait un bouton » ; dans un contrôle segmenté, **ne pas mélanger** segments texte et segments image ; avec des symboles, un petit libellé dessous.
- Android : une puce (chip) = picto seul, mot seul, ou les deux ; pour un filtre, le mot l'emporte.

**Bonnes pratiques retenues**
- Filtres : **picto + mot court** (1 mot). Si la place manque sur iPhone : barre qui défile à l'horizontale plutôt que pictos seuls.
- **État actif** visible par plusieurs signes à la fois : fond plein ou contour + couleur + coche (pas la couleur seule).
- Zone de toucher ≥ 44 × 44 points sur iPhone.
- Même rangée pour « Mix » et les filtres, comme Spotify (le bouton Mix est dans la barre de filtres).

**Discuté** : HIG ambigu sur un contrôle segmenté dans une barre d'outils (une version dit oui, une autre non) [19].
**À essayer** : picto seul sur Mac large + mot au survol, picto + mot sur iPhone — à valider par INFRA, car cela fait deux comportements.

---

## 3. Technique Web Audio

### Fondu à puissance égale
**Sûr** [22][23] : un fondu linéaire fait un « creux » au milieu. Courbe à puissance égale : `gainA = cos(x·π/2)`, `gainB = sin(x·π/2)` (x de 0 à 1). En pratique : `gain.setValueCurveAtTime(courbe, t0, durée)` avec un `Float32Array` de ~64 points, ou `linearRampToValueAtTime` découpé. Pour éviter un clic : partir de la valeur actuelle (`cancelScheduledValues` + `setValueAtTime(gain.value, now)`).
Durée conseillée pour un mix type DJ : 8 à 16 s [24].

### Transitions calées en mesures
**Sûr** (calcul) : 1 temps = 60 / BPM s ; 1 mesure (4 temps) = 240 / BPM s. À 120 BPM : 1 mesure = 2 s, 8 mesures = 16 s.
Programmer tout avec l'horloge audio (`ctx.currentTime`), jamais avec `setTimeout` seul. Pour démarrer B « sur le temps » : connaître le premier temps de chaque extrait (stocké dans les métadonnées), puis `start(tDébutPrévu, offset)`.
**À essayer** : choisir la durée en 4 / 8 / 16 mesures comme djay ; si les BPM diffèrent beaucoup, rester sur un fondu simple (pas d'étirement du temps côté navigateur — trop lourd).

### Reverb (ConvolverNode)
**Sûr** [25][26][27] : une réponse impulsionnelle **générée** (bruit blanc qui décroît, stéréo, 1 à 3 s) sonne bien et évite un fichier à télécharger — c'est ce que fait Tone.js. Le tampon doit avoir 1, 2 ou 4 canaux et la même fréquence que le contexte. Coûteux : réponse courte si craquements.
Usage transition : envoyer la fin de A dans la reverb (« queue » qui s'éteint) pendant que B entre.

### Écho calé sur le tempo
**Sûr** (API standard) : `DelayNode` (delayTime = 60/BPM × ¾ ou ½) + boucle `GainNode` de retour (0,3 à 0,5, jamais ≥ 1) + un filtre passe-bas dans la boucle pour que l'écho s'assombrisse. Couper l'entrée de l'écho au dernier temps de A → « écho qui s'éloigne ».

### Filtre de basses façon DJ
**Sûr** : `BiquadFilterNode` type `highpass` sur A (fréquence monte de 20 Hz à ~400–800 Hz pendant le passage) ou `lowshelf` à −12/−24 dB pour **échanger les basses** : on coupe les basses de B à l'entrée, puis on bascule sur un temps (basses de A coupées, basses de B rendues). Animer la fréquence avec `exponentialRampToValueAtTime` (jamais vers 0).

### Coupe sur le temps
Changement net programmé exactement sur un début de mesure : rampe très courte (5–10 ms) pour éviter le clic.

### iPhone Safari — limites 2025-2026
**Sûr**
- **Déverrouillage au toucher** : créer/`resume()` le contexte dans le geste de l'utilisateur (clic/toucher), sinon silence.
- **Contexte « interrupted »** après écran verrouillé ou appli en arrière-plan : il faut appeler `resume()` (voire `suspend()` puis `resume()`) au retour (`visibilitychange`) [28][29].
- **Bouton silencieux / écran verrouillé** : `navigator.audioSession.type = "playback"` (Safari 17+, expérimental) aide à jouer malgré le mode silencieux et à ne pas être coupé [30]. **Discuté** : des rapports disent que l'AudioContext est quand même suspendu en arrière-plan [31].
- **Régressions iOS 26 en « site ajouté à l'écran d'accueil »** : Web Audio et même `<audio>` muets après retour d'arrière-plan (bugs 291892, 295518, encore ouverts fin 2025) [32][33]. Dans Safari normal, moins touché.
- `createMediaElementSource` a déjà été cassé puis réparé plusieurs fois (iOS 17.x) ; une version bêta iOS 27 signale encore des blocages [34][35].
- **Mémoire** (calcul) : `decodeAudioData` décompresse tout en mémoire, ~10 Mo par minute en stéréo 44,1 kHz (32 bits flottants). Des extraits courts (30–60 s) passent ; 2 morceaux entiers à la fois sur iPhone = risque.
- **CORS R2** [36] : la règle du bucket doit autoriser l'origine exacte du site (`https://domaine`, sans chemin), méthodes `GET` + `HEAD`. Côté page : `audio.crossOrigin = "anonymous"` **avant** de régler `src`, sinon silence avec MediaElementSource [37]. Après un changement de règle sur un domaine perso : **vider le cache Cloudflare** (sinon anciennes réponses sans en-tête CORS).

**Choix decodeAudioData vs `<audio>` + MediaElementSource**
| | decodeAudioData (AudioBuffer) | `<audio>` + MediaElementSource |
|---|---|---|
| Précision du calage sur le temps | très bonne (start au millième) | approximative (`play()` imprécis) |
| Mémoire | lourde | légère (lecture en flux) |
| Écran verrouillé / contrôles | moins bien | mieux (Media Session) |
| Bugs iPhone connus | contexte interrompu | contexte + routage cassé selon versions |
**À essayer** : extraits courts en **AudioBuffer** (précision des transitions), précharger seulement le titre suivant, libérer l'ancien.

### Bibliothèques
- **Tone.js** [38] : licence MIT ; version stable 15.1.22 (avril 2025), versions « next » publiées jusqu'au 20/11/2026 (15.5.x) — projet vivant. Poids ~75 Ko compressé (~330 Ko non compressé), dépend de `standardized-audio-context` (MIT). Utile pour l'horloge musicale (Transport en mesures), Reverb, FeedbackDelay, Filter. **Gros pour un site statique** si on n'utilise que 4 effets.
- **standardized-audio-context** seul : corrige les écarts entre navigateurs, MIT, à jour.
- **reverbGen** (générateur de réponse impulsionnelle) : petit, à copier/adapter [26].
**Avis** : le natif suffit (≈ 150 lignes) pour fondu, reverb générée, écho, filtre ; Tone.js seulement si le calage en mesures devient compliqué.

---

## 4. Idées ludiques pour rendre une transition visible

**Vu ailleurs (Sûr)**
- Spotify : « Auto » écrit **entre** deux lignes de la playlist → le passage devient un objet qu'on touche [39] ; deux ondes face à face avec repères de temps ; autocollants « mixed » sur la pochette.
- Apple : petite animation « Mixing » discrète au moment du passage [11].
- djay : deux platines, l'onde qui défile et se croise.

**À essayer (inspiration, non vérifié ailleurs)**
- **Deux pochettes qui se superposent** : A glisse et devient transparente pendant que B entre, au rythme du fondu (opacité = courbe de gain).
- **Pastille entre deux titres** dans la liste : picto du type de transition (fondu, écho, reverb, filtre, coupe) + durée en mesures (« 8 ▸ »).
- **Barre de progression partagée** : la fin de A et le début de B se chevauchent, zone colorée = durée du mix.
- **Pulsation au tempo** : la pochette « respire » sur chaque temps pendant la transition (calculée depuis le BPM, pas d'analyse lourde).
- **Écho visible** : copies de la pochette qui s'éloignent et s'estompent, une par répétition d'écho.
- **Filtre visible** : la pochette de A se floute / se désature quand on coupe ses basses.

---

## 5 idées à voler
1. Le **« Auto » entre deux titres** (Spotify) : le passage est un objet touchable, avec un réglage par défaut correct.
2. La **durée en mesures** (djay) : 4 / 8 / 16 mesures plutôt que des secondes.
3. **BPM + tonalité Camelot** affichés en petit à côté de chaque titre (Spotify) — parle aux producteurs.
4. **Mix allumé/éteint titre par titre** — ce que Spotify n'a pas et que ses utilisateurs réclament.
5. Une **animation discrète « Mixing »** (Apple) + pochettes qui se superposent pendant le passage.

## 3 pièges à éviter
1. **iPhone muet** : contexte non débloqué au toucher, contexte « interrupted » après verrouillage, ou `crossOrigin` oublié avant `src` (R2) → tester sur un vrai iPhone, y compris écran verrouillé et retour d'arrière-plan.
2. **Tout mixer sans exception** et mixer en aléatoire : c'est la critique n°1 de Spotify et d'Apple (titres coupés trop tôt, mélanges absurdes).
3. **Mémoire et minuterie** : décoder des morceaux entiers sur iPhone, ou caler les transitions avec `setTimeout` au lieu de l'horloge audio → décalages et plantages.

---

## Liens (date de la source)
1. Spotify Newsroom, Mix (19/08/2025, maj 19/05/2026) — https://newsroom.spotify.com/2025-08-19/mix-your-favorite-playlists-seamlessly-by-adding-your-own-transitions/
2. Spotify Newsroom, Smart Reorder (25/02/2026) — https://newsroom.spotify.com/2026-02-25/smart-reorder-playlist-mixing/
3. Engadget, mode d'emploi Spotify Mix (21/07/2026) — https://www.engadget.com/2216279/how-to-use-spotify-mix-tool/
4. TechRadar, courbes Volume/EQ/Filtre (été 2026) — https://techradar.com/audio/spotify/spotify-didnt-tell-anyone-it-updated-its-song-mixing-feature-and-users-are-obsessed-with-it-now-im-putting-even-more-pride-into-how-i-curate-my-dj-set-playlists
5. Spotify Newsroom, tag playlist mixing (rekordbox/djay déc. 2025) — https://newsroom.spotify.com/tag/playlist-mixing
6. Forum Spotify, désactiver le mix entre certains titres (2025) — https://community.spotify.com/t5/Live-Ideas/A-way-to-disable-mixing-between-only-certain-songs-in-playlists/idi-p/7113153
7. Forum Spotify, mix titre par titre (2025) — https://community.spotify.com/t5/Live-Ideas/Add-option-to-toggle-mixing-feature-per-song/idi-p/7141052
8. TechRadar, 5 questions sur Spotify Mix (2025) — https://www.techradar.com/audio/spotify/ive-been-using-spotifys-new-answer-to-apple-musics-automix-here-are-5-of-your-biggest-questions-answered
9. heise, AutoMix (déc. 2025) — https://heise.de/-11139247
10. MacRumors, AutoMix iOS 26 (12/06/2025) — https://www.macrumors.com/2025/06/12/ios-26-automix-apple-music/
11. 9to5Mac, AutoMix (16/06/2025) — https://9to5mac.com/2025/06/16/automix-apple-music-ios-26/
12. BGR, critique AutoMix (2025) — https://bgr.com/2059450/how-to-turn-off-automix-apple-music-worst-feature
13. Algoriddim, réglages Automix djay Pro Mac (doc en cours) — https://help.algoriddim.com/user-manual/djay-pro-mac/settings/automix
14. Digital DJ Tips, logiciels DJ 2026 — https://www.digitaldjtips.com/?p=2795710
15. Forum Serato (nov. 2025) — https://serato.com/forum/discussion/2066847
16. Android Authority, YouTube Music sans mix (02/08/2025) — https://www.androidauthority.com/gemini-dj-youtube-music-3578296/
17. Communauté Deezer, crossfade Android (02/10/2025) — https://en.deezercommunity.com/features-feedback-44/new-feature-available-crossfade-on-android-81435
18. NN/g, Icon Usability (réf. durable) — https://www.nngroup.com/articles/icon-usability/
19. Apple HIG, Segmented controls / Toolbars (2025-2026) — https://developer.apple.com/design/human-interface-guidelines/segmented-controls · https://developer.apple.com/design/human-interface-guidelines/toolbars
20. UserTesting, icônes (réf.) — https://www.usertesting.com/blog/user-friendly-ui-icons/
21. Android, chips — https://developer.android.com/design/ui/cars/guides/components/chips/chips
22. O'Reilly, Web Audio API ch. 3 (réf.) — https://www.oreilly.com/library/view/web-audio-api/9781449332679/ch03.html
23. MDN, setValueCurveAtTime / linearRampToValueAtTime — https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/linearRampToValueAtTime
24. NoMercy, réglage du crossfade — https://docs.nomercy.tv/nomercy-music-player/advanced/crossfade-tuning
25. MDN, ConvolverNode — https://developer.mozilla.org/docs/Web/API/ConvolverNode
26. reverbGen (GitHub) — https://www.github.com/adelespinasse/reverbGen
27. Tone.js Reverb (source 15.1.x) — https://unpkg.com/tone@15.1.8/Tone/effect/Reverb.ts
28. WebKit bug 276016, son coupé après perte de focus (2024-2025) — https://bugs.webkit.org/show_bug.cgi?id=276016
29. WebKit bug 283419, « interrupted » après verrouillage (nov. 2024) — https://bugs.webkit.org/show_bug.cgi?id=283419
30. MDN, Audio Session API — https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API
31. WebKit bug 261554 / 264473 (audioSession + arrière-plan) — https://bugs.webkit.org/show_bug.cgi?id=261554
32. WebKit bug 291892, Web Audio en appli écran d'accueil iOS 26 (2025) — https://bugs.webkit.org/show_bug.cgi?id=291892
33. WebKit bug 295518, `<audio>` iOS 26 (2025) — https://bugs.webkit.org/show_bug.cgi?id=295518
34. Apple Developer Forums, createMediaElementSource iOS 17 — https://developer.apple.com/forums/thread/740276
35. Apple Developer Forums, iOS 27 bêta Web Audio (2026) — https://developer.apple.com/forums/thread/836531
36. Cloudflare, R2 CORS (maj 23/09/2026) — https://developers.cloudflare.com/r2/buckets/cors/
37. wavesurfer.js #2014, crossOrigin avant src — https://github.com/katspaugh/wavesurfer.js/issues/2014
38. npm Tone.js (lu le 20/11/2026) — https://www.npmjs.com/package/tone · https://github.com/Tonejs/Tone.js
39. Spotify Support, Mixed playlists — https://support.spotify.com/article/mixed-playlists/
