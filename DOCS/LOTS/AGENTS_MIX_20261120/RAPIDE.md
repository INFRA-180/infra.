# RAPIDE · synthèse des 3 agents Mix (20/11/2026)

Agent « synthèse rapide ». Lecture seule, rien codé, rien commité. Rapports lus à 20 h 15 (tailles stables > 60 s) : `1_TERRAIN.md` (17,5 Ko), `2_INTERFACE.md` (26,4 Ko), `3_WEB.md` (19,5 Ko).
Registre : `LOT_SAMPLES_20261119.md` § T (T1-T8). Attention : `DOCS/LOTS/` est suivi par Git (public au prochain envoi).

## 1. En une phrase

Le site est sain et les 3 rapports sont là : la page Mix « façon Spotify » avec pictos, durées et effets est faisable sur les **samples**, mais **pas sur ton morceau sur iPhone** (coupe nette), le **fondu de 10 s ne tient pas** dans les extraits actuels (4 s de marge), et il manque un test de `samples.js` avant de toucher aux transitions.

## 2. Décisions à prendre par INFRA (QCM, recommandé en premier)

1. **Effets sur ton morceau** (pas seulement sur le sample) : **(a) non pour l'instant** : effets sur la sortie du sample seulement (marche aussi sur iPhone), ton morceau garde fondu Mac / coupe iPhone · (b) oui : brancher le lecteur principal dans Web Audio (touche au lecteur, écran verrouillé, CORS R2, bugs iPhone connus) — 1 § 3d.2, 3 § 3 « iPhone ».
2. **Durée de transition** : **(a) Aucune · 5 s · Auto (4 mesures, plafonnée à ce que l'extrait permet)** · (b) Aucune · 5 s · 10 s comme demandé, en refaisant les extraits avec ≥ 6 s de marge · (c) en mesures 4 / 8 / 16 façon djay — 1 § 3d.4, 2 § 4, 3 § 1-3.
3. **À quelle transition s'applique la durée** : **(a) sample → sample et morceau → sample** (l'entrée sample → morceau reste « pile et forte » à 0,35 s) · (b) toutes — 1 § 6 « Question à INFRA ».
4. **Effets proposés** : **(a) Fondu (défaut), Reverb, Écho, Filtre de basses, Hasard qui écoute** · (b) + Coupe sur le temps et Signature INFRA (pas justes tant que le 1er temps n'est pas mesuré) · (c) seulement Fondu / Reverb / Aléatoire — 2 § 4, 3 § 3.
5. **Barre de pictos (Samples = vinyle, Mix = deux ondes, A cappella = micro)** : **(a) picto plein + nom sous le choisi seulement** · (b) picto + nom sous chacun (règle NN/g, plus lisible) · (c) picto seul — 2 § 1 et § 10.1, 3 § 2.
6. **Page Mix** : **(a) pile de 3 pochettes à toucher + ligne « ≈ Auto · Fondu › »** · (b) garder la ligne « Tout le Mix » de la V1 + ligne des réglages — 2 § 2.
7. **Nom** : **(a) « A cappella »** · (b) garder « Acapella » — 2 § 10.2.
8. **Rouge** : **(a) seulement la partie sample de la barre, ton plus doux** · (b) 4 endroits, ton plus doux · (c) inchangé — 2 § 6.
9. **Mix par transition (couper / changer l'effet d'un seul passage dans « À suivre »)** : **(a) plus tard** · (b) tout de suite (le web dit que c'est la demande n°1 non servie par Spotify) — 2 § 3.6, 3 § 1.
10. **Effet par défaut** : **(a) Fondu** · (b) Hasard qui écoute — 2 § 10.6.
11. **Signature INFRA** : **(a) étincelle ✦** · (b) le point « . » d'INFRA · (c) pas maintenant — 2 § 10.5.
12. **Avant la refonte** (travail technique, après « go ») : **(a) d'abord test de `samples.js` + télémétrie Samples réparée + une seule fonction de transition** · (b) maquette d'abord, technique ensuite — 1 § 6 « Urgent ».

## 3. Points clés par agent

### Agent 1 · Terrain (`1_TERRAIN.md`)
1. Site sain : `node tools/release-audit.js` vert (26 contrôles, `audiofix472-20261119`), lint vert ; `npm test` **non lancé** (son `pretest` fait un build) — § 1.
2. **Aucun test de `public/assets/js/samples.js`** (2 762 lignes) ; seul `tools/test-bibliotheque.js:25` touche l'onglet ; `tools/check-data-schemas.js:98-112` ne contrôle pas `s0/s1/at/x/p/tb` — § 1, § 6.
3. Données : 422 sons, 419 extraits, 0 pochette manquante ; **D4 ouvert** (CONTEMPLATION entrée 152,7 s > morceau 125 s ; 3 sons sans temps) — § 2.
4. **Marge des extraits = 4 s** de chaque côté → 10 s centré impossible, 5 s passe — § 2, § 3d.4.
5. **Ton morceau hors Web Audio** (`samples.js:1733/1781`, volume `1807-1813`) ; iPhone `canFade()` (1828-1841) faux → coupe nette (1920-1923). Effets possibles sur la sortie du sample, y compris iPhone — § 3d.2.
6. Pas de bus audio (`g.connect(c.destination)`, 2217, 2295) ; durées en dur (`OVERLAP` 2 s, `XF` 0,35 s, `SEGXF` 1 s, `SMPXF` 2 s, `TRACK` 60 s, l. 48-53, 1983) ; **7 chemins de transition éparpillés** à regrouper — § 3d.
7. Bugs probables : écouteurs `playing` non retirés (1762-1785, 1211-1224) ; refus passager → `noX` pour toute la session (2279-2284, 2423-2425, iPhone) ; 3e lecteur non débloqué (2163-2184) ; décalage du 1er son (2203-2217) — § 3a.
8. **6 événements Samples jetés** par la liste blanche (`src/js/audio-telemetry.js:6-14, 98-114`) → transitions invisibles en télémétrie — § 3a.6.
9. Barre : onglets en texte (610-620), couleurs en dur (484-500), pas de menu ⋯ dans le lecteur Samples ; celui du grand lecteur (`src/js/track-actions.js:202-221`) n'est pas exporté — § 3e.
10. Docs : `REPRISE.md` 28,9 Ko (×7), `AGENTS.md` du dépôt 5,3 Ko et périmé (« push automatique » contraire à la méthode, « un seul `<audio>` » faux) ; `../AGENTS.md` cite des dossiers absents ; ménage proposé (18 classes `.smp-*` mortes `styles.css:6170-6256`, docs d'août, caches), **maquettes à ne pas toucher** (hors Git, seule copie dans `BACKUPS/`) — § 4, § 5, § 6.

### Agent 2 · Interface (`2_INTERFACE.md`)
1. Barre de pictos en haut, collée : vinyle / deux ondes croisées / micro (SVG 24×24, trait 1,9 fournis) ; choisi = plein + nom dessous, autres en trait gris 35 % ; ⋯ à droite sur Mix seulement ; 44×44 pt — § 1.
2. Gestes : Mac 1/2/3 et ←/→ (pas ⌘1-3) ; iPhone glisser sur le contenu à plus de 24 pt du bord ; pas de glisser trackpad sur Mac — § 1.
3. Page Mix : pile de 3 pochettes à toucher = lancer, « Tout le Mix · 212 enchaînements · 78 → 132 BPM », BPM / aléatoire V1 gardés, ligne « ≈ Auto · Fondu › », grille d'albums V1 inchangée (**changement de la V1 à valider**) — § 2.
4. Lecteur pendant transition : pochette suivante qui glisse au rythme du fondu, picto de l'effet sur le bord, titres croisés, **BPM qui compte**, dégradé de fin de barre ; « À suivre » : picto d'effet + durée entre deux lignes (pas de pastille) — § 3.
5. Menu ⋯ (page et lecteur, réutilise `ta-menu`) : durée **Aucune · 5 s · 10 s · Auto** (Auto = 4 mesures, 4-12 s, 8 s sans BPM) ; 7 effets (Fondu, Reverb, Écho, Basses, Temps, Hasard, Signature) ; « Écouter la transition » (saute 6 s avant, touche T) ; « Remettre par défaut » ; Annuler 4 s / ⌘Z — § 4.
6. « Hasard qui écoute » choisit selon l'écart de BPM (< 4 → fondu long, moyen → basses, > 12 → écho ou coupe) ; on affiche toujours l'effet joué — § 4.
7. iPhone : options grisées « Pas encore sur iPhone », jamais de faux glissé sur une coupe sèche — § 4.
8. A cappella : mini-ligne du morceau avec le micro à l'entrée de la voix (`at`), toucher = aller au morceau ; micro qui « respire » 4 temps avant ; rien si pas de temps (D4) — § 5.
9. Rouge `#e0353b` à doser (une seule fonction : le sample) ; 5 règles « ludique sans charge » ; tableau complet des options (§ 7) ; Réduire les animations prévu partout — § 6-8.
10. Pièges : pas de 1er temps dans les données (Auto et Coupe justes en durée, pas en calage) ; nouvelle télémétrie proposée `samples_mix_opt`, `samples_mix_fx`, `samples_mix_try`, `samples_tab_swipe`, `samples_voice_mark` — § 9.

### Agent 3 · Web (`3_WEB.md`)
1. **Spotify Mix** : bouton Mix dans la rangée des filtres, « Auto » entre chaque titre, éditeur avec deux ondes zoomées + repères de temps, préréglages Fade / Rise / Blend, familles Volume / EQ / Filtre, courbe à 3 points (été 2026), BPM + tonalité Camelot, Smart Reorder (févr. 2026) — § 1 [1-5].
2. Critiques Spotify : tout ou rien (pas de coupe titre par titre), pas en aléatoire, pas sur Connect — § 1 [6-8].
3. Apple AutoMix (iOS 26) : zéro réglage, animation « Mixing », critiqué (coupe trop tôt) ; Deezer : fondu 1-30 s ; YouTube Music : rien ; **djay : durée en mesures ou secondes**, transitions Fade / Filter / EQ / Echo / Dissolve / Riser — § 1 [9-17].
4. Pictos : **picto + mot** pour des filtres (picto propre à l'app sans mot ≈ 1 fois sur 3 compris, NN/g) ; état actif par plusieurs signes ; 44×44 pt — § 2 [18-21].
5. Web Audio natif suffit (~150 lignes) : fondu à puissance égale (cos/sin, `setValueCurveAtTime`), reverb à réponse générée (ConvolverNode), écho calé sur le tempo (Delay + retour < 1 + passe-bas), filtre de basses (highpass/lowshelf, rampe exponentielle) ; Tone.js (MIT, ~75 Ko) seulement si besoin — § 3 [22-27, 38].
6. Calage : tout sur `ctx.currentTime`, jamais `setTimeout` seul ; démarrer « sur le temps » exige le 1er temps en métadonnée — § 3.
7. **iPhone** : déverrouiller au toucher, `resume()` au retour (`visibilitychange`), `navigator.audioSession.type = "playback"` (discuté), bugs iOS 26 en appli écran d'accueil (WebKit 291892, 295518), `createMediaElementSource` instable — § 3 [28-35].
8. **CORS R2** : origine exacte, GET + HEAD, `crossOrigin = "anonymous"` avant `src`, vider le cache Cloudflare après changement — § 3 [36-37].
9. Mémoire : `decodeAudioData` ≈ 10 Mo/min ; extraits courts en AudioBuffer OK, pas deux morceaux entiers — § 3.
10. Idées ludiques : pochettes superposées au rythme du gain, pastille entre deux titres, barre partagée, pulsation au tempo, écho visible, filtre visible ; 5 idées à voler, 3 pièges — § 4 et fin.

## 4. Ce qui se contredit

| Sujet | Agent | Autre agent | À trancher |
|---|---|---|---|
| Nom sous les pictos | 2 : nom sous le choisi seulement | 3 : picto + mot pour chaque filtre (NN/g) | QCM 5 |
| État actif | 2 : plein + nom, **sans fond** (charte) | 3 : plusieurs signes, dont fond ou contour + coche | la charte d'INFRA prime ; garder 2 sauf avis contraire |
| Option 10 s | 2 : propose 10 s et Auto jusqu'à 12 s | 1 : 10 s impossible avec 4 s de marge | QCM 2 |
| Effets sur iPhone | 2 : tout griser sur iPhone | 1 : effets sur la sortie du sample faisables aussi sur iPhone ; seul ton morceau coupe | griser seulement la partie « ton morceau » si QCM 1 = (a) |
| Brancher ton morceau dans Web Audio | 2 : « supposé possible, à prouver » | 1 : touche au lecteur principal, interdit sans décision ; 3 : `createMediaElementSource` instable sur iPhone | QCM 1 |
| Pastille entre deux titres | 3 : pastille | 2 : picto seul, la charte interdit les pastilles | garder 2 |
| Mix + aléatoire | 2 : garde BPM / aléatoire V1 | 3 : mixer en aléatoire = critique n°1 de Spotify / Apple | Hasard choisit selon l'écart de BPM (2 § 4) atténue ; à écouter |
| Durée | 2 : secondes + Auto 4 mesures | 3 : 4 / 8 / 16 mesures (djay) | QCM 2 |
| Mix titre par titre | 2 : plus tard | 3 : idée phare à voler | QCM 9 |
| Menu ⋯ | 2 : « réutiliser `ta-menu` » | 1 : `openMenu` / `showMenu` non exportés (`track-actions.js:202-221`) | complémentaire : l'exposer d'abord |
| Télémétrie | 2 : 5 nouveaux événements | 1 : 6 événements Samples déjà jetés par la liste blanche | ajouter à la liste blanche en même temps |

## 5. Prouvé / supposé / non vérifié

- **Prouvé** (code ou commande) : audit et lint verts ; aucun test de `samples.js` ; données (422/419, D4) ; marge 4 s ; ton morceau hors Web Audio et coupe nette sur iPhone (`canFade`) ; pas de bus ; durées en dur ; 6 événements filtrés (dans le code) ; code mort et CSS morte ; tailles des docs.
- **Prouvé (web, plusieurs sources)** : fonctionnement de Spotify Mix, Apple AutoMix, djay ; techniques Web Audio ; pièges iPhone et CORS.
- **Supposé** : bugs 1, 2, 4, 5 de l'agent 1 ; Web Audio sur ton morceau rendrait fondu et effets possibles sur iPhone ; « Hasard qui écoute » sonnera bien ; règles de la courbe Spotify d'été 2026 (une source tierce).
- **Non vérifié** : tout sur un vrai iPhone (fondus, écran verrouillé, arrière-plan, lecteurs débloqués) ; affichage avec les thèmes autres que blanc ; réception des événements côté Worker ; `navigator.audioSession` en arrière-plan ; aucune maquette n'a encore été dessinée.

## 6. Prochaine étape proposée pour la maquette

1. INFRA répond aux QCM 1, 2, 5, 6 (les autres peuvent suivre les recommandés).
2. Maquette **V2 Samples-Mix** à partir de `MAQUETTE_SAMPLES_MIX_V1` (sans toucher la V1) : barre de pictos, page Mix, lecteur pendant une transition (3 états : avant / pendant / fin), menu ⋯ Mac (popover) et iPhone (feuille), A cappella avec le micro — Mac et iPhone côte à côte, pictos SVG de 2 § 1.
3. Dans la maquette, un **son de démo réel** pour « Écouter la transition » (fondu, reverb, écho, basses en Web Audio natif) : c'est ce qui rend le choix ludique.
4. En parallèle, après « go » : test de `samples.js`, liste blanche télémétrie, une seule fonction de transition + bus (1 § 6 « Urgent »).
