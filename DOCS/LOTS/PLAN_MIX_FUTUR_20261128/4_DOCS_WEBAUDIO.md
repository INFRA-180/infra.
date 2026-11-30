# 4 · Documentation Web Audio croisée avec `samples.js` (agent Claude, 28/11/2026)

Lecture seule. Code lu : `public/assets/js/samples.js` (4 795 lignes). Aucun son, aucun git.
Légende : **prouvé** (doc officielle ou code lu), **supposé** (rapports de développeurs, bugs ouverts), **non vérifié** (à essayer sur iPhone).

## Synthèse (5 lignes)
1. Le moteur est déjà bien pensé : horloge audio + programmation en avance (1,2 s, 4,5 s page cachée), `audioSession.type = "playback"`, relance `suspend()`→`resume()` après « interrupted ». C'est ce que recommandent les bugs WebKit.
2. Trois trous réels : `resume()` peut **ne jamais répondre** sur iPhone (le drapeau `ownSuspend` reste alors bloqué) ; **aucun limiteur** en sortie (deux voix + reverb peuvent saturer) ; **aucune Media Session** posée par le Mix (écran verrouillé : titre et boutons faux ou absents — non vérifié).
3. `cancelAndHoldAtTime` existe dans Safari depuis 14.1 / iOS 14.5 : le code le simule à la main (`gainAt`) ; on peut l'utiliser pour des fondus sans clic.
4. La minute du morceau passe par `<audio>` → `MediaElementAudioSourceNode` : départ et calage en mesures approximatifs (horloge du lecteur ≠ horloge audio), et c'est le chemin le plus fragile écran verrouillé dans les rapports récents (iOS 26/27).
5. Time-stretch et volume égal (LUFS) : à **précalculer hors ligne** (à l'encodage), pas en direct sur iPhone.

## 1. API utilisées par le moteur

| API | Où (samples.js) | Remarque |
|---|---|---|
| `AudioContext` / `webkitAudioContext`, sans `latencyHint` | 3305-3313 | défaut « interactive » |
| `navigator.audioSession.type = "playback"` | 3310 | posé avant la création : bon |
| `onstatechange`, état `interrupted` | 3324-3335, 4016-4049 | relance suspend→resume |
| son vide 1 échantillon dans le geste | 3343-3346 | déblocage anciens iOS, inoffensif |
| `decodeAudioData` (rappels + promesse) | 3397-3402 | double forme, OK |
| `fetch` sans Range, délai max 20 s, LRU `MAXBUF = 4` | 3404-3460 | |
| `AudioBufferSourceNode.start(when, off)` | 3655-3672 | départ exact |
| `<audio>` ×4 + `createMediaElementSource` | 3503-3520, 3560-3640 | lecture en flux |
| `GainNode` fondu « puissance égale » en paliers linéaires (1/8 s) | 3462-3487 | `cancelScheduledValues(0)` + valeur recalculée |
| `BiquadFilter` passe-haut par voix (« Basses ») + `exponentialRamp` | 3221-3233, 3266 | |
| `ConvolverNode` IR bruit 2,4 s stéréo, créée une fois | 3147-3168 | |
| `DelayNode` 3/4 de temps, retour 0,45 + passe-bas, un par passage | 3171-3202 | |
| Ordonnanceur : `setInterval` 20 ms (horloge) + 100 ms (`engTick`), avance `LOOK` | 1485, 2732, 3293-3294, 4007 | style « Tale of two clocks » |
| `visibilitychange` | 4020 | pas de `pageshow`/`pagehide` |
| **Absents** : `cancelAndHoldAtTime`, `DynamicsCompressorNode`, `AudioWorklet`, `playbackRate`/`detune`, `outputLatency`/`getOutputTimestamp`, `mediaSession`, normalisation de volume | — | |

## 2. Points croisés doc ↔ code

| # | Sujet | Ce que dit la doc (source, date) | Code | Recommandation |
|---|---|---|---|---|
| 1 | Bouton silencieux | Web Audio est « ambient » par défaut sur iOS → muet en mode silencieux ; `audioSession.type="playback"` le corrige (MDN AudioSession ; [WebKit 237322](https://bugs.webkit.org/show_bug.cgi?id=237322), 2024) | 3310 ✔ | Garder. Le reposer aussi à chaque `ensureCtx` (déjà le cas). **Prouvé.** |
| 2 | Arrière-plan malgré « playback » | Le contexte peut être suspendu en arrière-plan même avec « playback » ; corrigé 17.1 puis cassé en 17.2-17.3 ([WebKit 261554](https://bugs.webkit.org/show_bug.cgi?id=261554)) | `LOOK_HIDDEN` 4,5 s, 3294 | Garder la programmation en avance ; journaliser `samples_lock` (déjà) pour mesurer par version d'iOS. **Supposé.** |
| 3 | « interrupted » bloqué | État non standard ; suspend puis resume au retour ([WebKit 276016](https://bugs.webkit.org/show_bug.cgi?id=276016), [273511](https://bugs.webkit.org/show_bug.cgi?id=273511), [283419](https://bugs.webkit.org/show_bug.cgi?id=283419), 2024) | 4038-4049 ✔ | Bon. Ajouter aussi `pageshow` (retour depuis le cache) et une relance au prochain toucher si toujours pas « running ». |
| 4 | **`resume()` ne répond jamais** | En arrière-plan et en PWA écran d'accueil, la promesse ne se résout pas ([WebKit 281566](https://bugs.webkit.org/show_bug.cgi?id=281566), [291892](https://bugs.webkit.org/show_bug.cgi?id=291892)) | 4045-4049 : `eng.ownSuspend` remis à `false` seulement dans `done` → **reste vrai pour toujours** ; `onstatechange` (3330) cesse alors de noter les coupures | Délai de garde (≈ 1,5 s) qui remet `ownSuspend=false` ; si l'état n'est toujours pas « running », dernier recours : `close()` + nouveau contexte (attention : les 4 `MediaElementSource` sont liés à l'ancien contexte → refaire le lot dans le geste suivant). **Cause prouvée en lecture.** |
| 5 | PWA iOS 26 : Web Audio muet au 2e lancement | Rapport : en PWA écran d'accueil, Web Audio ne marche qu'au premier lancement ([WebKit 291892](https://bugs.webkit.org/show_bug.cgi?id=291892)) | — | Télémétrie : noter `ctx.state` + `currentTime` qui n'avance pas après `play`. **Non vérifié sur l'iPhone d'INFRA.** |
| 6 | `cancelAndHoldAtTime` | Safari 14.1+ / iOS 14.5+ ([caniuse](https://caniuse.com/mdn-api_audioparam_cancelandholdattime) ; [MDN](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/cancelAndHoldAtTime)) ; absent de Firefox | `setCurve` 3475-3480 : `cancelScheduledValues(0)` + `setValueAtTime(gainAt(now))` — valeur recalculée en JS, `now` du fil principal en retard de quelques ms → petit saut possible | `if (gp.cancelAndHoldAtTime) gp.cancelAndHoldAtTime(t) else …` (garder le repli actuel). Pareil pour `hp.frequency` (3221) où un ramp en cours est coupé net. |
| 7 | Fondu par paliers | La spec permet `setValueCurveAtTime` (courbe exacte) mais lève une erreur si elle chevauche un autre événement ([W3C Web Audio 1.1](https://www.w3.org/TR/webaudio-1.1/)) | 16+ `linearRamp` 3481-3482 | Garder les paliers (robustes) ; pas de gain à changer. |
| 8 | Lookahead scheduler | Programmer sur `currentTime` avec un minuteur JS qui regarde en avance (Chris Wilson, « A Tale of Two Clocks », web.dev, 2013 — toujours la référence) | ✔ `clockJob` 2723, `LOOK` | Bon. Les `setTimeout` restants qui **arrêtent** des sons (`stop` 3593, `echoIn` 3192) sont tolérants au retard ; vérifier qu'aucun ne **démarre** un son. |
| 9 | `<audio>` dans Web Audio (minute du morceau) | Chemin fragile sur iOS : projets qui l'évitent ([WebKit 261858](https://bugs.webkit.org/show_bug.cgi?id=261858)) ; iOS 27 bêta : coupures aux transitions écran verrouillé ([forum Apple 836531](https://developer.apple.com/forums/thread/836531)) ; PWA : `<audio>` coupé hors premier plan ([WebKit 198277](https://bugs.webkit.org/show_bug.cgi?id=198277), ouvert depuis 2019) | 3503-3640 ; calage par `el.currentTime` (3488) | Pour un calage **en mesures**, préférer un tampon décodé (départ à l'échantillon près via `start(when)`). Si flux gardé : recaler `ctxAt` à chaque `timeupdate`, accepter ±30 ms. **Supposé.** |
| 10 | Mémoire des tampons | Un AudioBuffer est du PCM float : 1 min stéréo 48 kHz ≈ **23 Mo** ; décodages parallèles → onglet tué ([WebKit 227636](https://bugs.webkit.org/show_bug.cgi?id=227636)) ; mémoire libérée en retard ([189337](https://bugs.webkit.org/show_bug.cgi?id=189337)) | `MAXBUF = 4` (3291) ; décodages lancés par `engPreload` | 4 extraits courts : OK. Si la minute du morceau passe en tampon : MAXBUF ≤ 3 et **un décodage à la fois** (file). |
| 11 | Media Session | Métadonnées + boutons écran verrouillé, Safari 15+ ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Media_Session_API) ; [W3C WD 05/06/2026](https://www.w3.org/TR/2026/WD-mediasession-20260605/)) ; avec Web Audio seul, iOS ne montre souvent rien (rapport de développeur, non officiel) | **Rien dans samples.js** ; `app.js` la pose pour le lecteur du site seulement | Le Mix pose `navigator.mediaSession.metadata` (sample / morceau en cours), `playbackState`, et `play/pause/nexttrack`. Les `<audio>` du lot en flux devraient la faire apparaître (non vérifié). |
| 12 | Saturation en sortie | Les gains s'additionnent ; aucun écrêtage doux par défaut. `DynamicsCompressorNode` sert de limiteur (MDN) | `bus.out → destination` (3141) sans protection ; fondu puissance égale = +3 dB au milieu si signaux corrélés ; reverb `0,9 × 0,8` + écho en plus | Limiteur léger sur `bus.out` : seuil −1 dB, ratio 20, attaque 3 ms, relâche 100 ms. Le journaliser (`reduction`) pour voir s'il travaille. |
| 13 | ConvolverNode | Coût FFT constant ; l'IR 2,4 s stéréo calcule même à envoi nul (le nœud reste vivant) | 3147-3168, créé une fois, toujours branché | Créer à la 1re reverb (déjà) mais **débrancher** après la queue, comme l'écho ; IR 1,6-2 s suffit sur iPhone. IR à `Math.random()` : son différent à chaque session → graine fixe pour que ce qu'INFRA valide reste identique. |
| 14 | `latencyHint` | `"playback"` = tampons plus grands, moins de CPU/batterie, latence sans importance pour un mix programmé (W3C 1.1) | absent (3313) | `new AC({ latencyHint: "playback" })` avec repli sans argument. Support Safari : **supposé**, à vérifier dans l'app. |
| 15 | `outputLatency` / `getOutputTimestamp` | `outputLatency` Safari **18.4+** ; `getOutputTimestamp` 14.1+ mais valeurs boguées signalées ([caniuse](https://caniuse.com/mdn-api_audiocontext_outputlatency) ; [WebKit 232728](https://bugs.webkit.org/show_bug.cgi?id=232728)) | non utilisés ; la barre de progression lit `currentTime` | Décaler l'affichage (barre, mesures) de `outputLatency` si présent — utile en Bluetooth (AirPods ≈ 150-250 ms). Le son n'en a pas besoin. |
| 16 | Time-stretch / tempo | `AudioBufferSourceNode.playbackRate` change aussi la hauteur. Bibliothèques : **signalsmith-stretch** 1.3.2 (WASM + AudioWorklet, officiel, [npm](https://npmjs.com/package/signalsmith-stretch)), SoundTouchJS (léger, qualité moyenne), Rubber Band WASM (GPL, lourd), Tone.js GrainPlayer (granulaire, artefacts). **Aucune mesure CPU iPhone publiée** | non utilisé (le tempo ne sert qu'à l'écho, 3173) | Ne pas étirer en direct sur iPhone. Précalculer hors ligne (Rubber Band CLI ou signalsmith à l'encodage) des extraits déjà au tempo cible, ou au pire `OfflineAudioContext` + AudioWorklet pendant le préchargement. À ±3 % : `playbackRate` seul est acceptable (hauteur +0,5 demi-ton). |
| 17 | Volume égal (LUFS) | Mesure EBU R128 / ITU BS.1770 : nécessite tout le fichier ; en direct sur un flux, impossible avant lecture | rien (4383 = `normalize` Unicode, sans rapport) | Mesurer à l'encodage (`ffmpeg -af ebur128` ou `loudnorm` passe 1), écrire `lufs` dans le manifeste des extraits, appliquer `gain = 10^((cible−lufs)/20)` sur `v.g` (cible −14 LUFS, plafonné +6 dB) — le limiteur du point 12 rattrape les crêtes. |
| 18 | AudioWorklet | Safari 14.5+ ; seul moyen propre pour DSP maison (stretch, mesure de niveau) | absent | Pas nécessaire tant que tout est précalculé. |
| 19 | Safari 26.x | Notes 26.0-26.6 : pas de changement Web Audio majeur relevé (WebCodecs audio en 26.0) ([Safari 26](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes)) | — | Rien à changer ; surveiller les notes 27 (bêta : coupures de flux, point 9). |

## 3. Fragile ou obsolète dans le code (résumé)
- **4045** : `ownSuspend` peut rester vrai pour toujours (point 4) — le plus important.
- **3475** : `cancelScheduledValues(0)` + valeur recalculée : remplaçable par `cancelAndHoldAtTime` (point 6).
- **3141** : pas de limiteur (point 12).
- **3147-3168** : convolveur toujours actif, IR aléatoire (point 13).
- **3488** : position de la minute du morceau lue sur `el.currentTime` → calage en mesures approximatif (point 9).
- **3343-3346** : son vide de déblocage — inutile depuis iOS 14 mais sans danger ; garder.
- Pas de `pageshow` / `pagehide` (PWA rouverte depuis le cache).

## 4. Règles d'or du moteur Mix
1. **Tout ce qui s'entend est posé sur `ctx.currentTime`**, jamais sur `setTimeout` ; les minuteurs JS ne font que regarder en avance (≥ 1,2 s, ≥ 4,5 s page cachée).
2. `audioSession.type = "playback"` avant le premier son, dans le geste.
3. Contexte, lecteurs `<audio>` et sons vides : **créés dans un geste** ; jamais plus tard.
4. Au retour (`visibilitychange`, `pageshow`) : `suspend()`→`resume()` **avec délai de garde** ; une promesse audio iOS peut ne jamais répondre.
5. Changer un paramètre en cours de rampe : `cancelAndHoldAtTime` si présent, sinon valeur recalculée.
6. Un limiteur en fin de chaîne, toujours ; aucun gain > 1 sans lui.
7. Un nœud d'effet qui n'est plus entendu est débranché (écho, reverb).
8. Calage en mesures = tampon décodé + `start(when, offset)` ; le flux `<audio>` sert à démarrer vite, pas à caler.
9. Décoder un fichier à la fois, garder ≤ 4 tampons, libérer les références tout de suite.
10. Volume égal et tempo **précalculés à l'encodage** (LUFS et extraits étirés dans le manifeste), rien de lourd en direct sur iPhone.
11. Le Mix pose sa propre Media Session (titre, pause, suivant) dès qu'il joue.
12. Chaque coupure, relance ou retard est journalisé (état du contexte, version d'iOS, PWA ou Safari) : on corrige sur la télémétrie, pas sur la théorie.

## Sources principales
W3C Web Audio API 1.1 https://www.w3.org/TR/webaudio-1.1/ · MDN AudioSession https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API · MDN cancelAndHoldAtTime · caniuse (cancelAndHoldAtTime, outputLatency, getOutputTimestamp) · WebKit Bugzilla 198277, 227636, 189337, 237322, 261554, 261858, 273511, 276016, 281566, 281955, 283419, 291892, 232728 · forum Apple 836531 (iOS 27 bêta) · W3C Media Session WD 2026-06-05 · Safari 26 release notes · signalsmith-stretch (npm 1.3.2) · Chris Wilson, « A Tale of Two Clocks » (web.dev).
