---
date: 2026-12-13
type: REGISTRE
état: cadrage (brainstorming, rien codé)
agent: Claude
---

# Lot « Applications » — registre

**Vision (une phrase)** : une section Applications sur le site où l'on télécharge les apps d'INFRA en `.dmg` légers, anonymes et 100 % locaux, avec une page par app et une page d'accueil en icônes noir/blanc ; mise à jour seulement quand INFRA dit « mets à jour les applications ».

## Demandes d'INFRA (13/12, brainstorming)

| # | Demande | État |
|---|---|---|
| A1 | Section Applications : VIZU, SEEK, OBD, PHOTO, BALA, EXTRACT, YTB, SEMILOG (+ SYNC, voir A9) | ouvert |
| A2 | Apps en `.dmg`, stockées sur Cloudflare, le plus légères possible | ouvert |
| A3 | Mise à jour **seulement sur demande** (« mets à jour les applications »), pas à chaque version | ouvert |
| A4 | Une page par app : ce qu'elle fait, rapidement, avec captures qui montrent comment l'utiliser | ouvert |
| A5 | Page d'accueil propre, lisible, avec les icônes des apps ; icônes noires sur fond blanc, blanches sur fond noir ; texte qui explique à quoi sert chaque app | ouvert |
| A6 | Anonymat total : ni nom ni prénom, aucun chemin de dossier d'INFRA, rien qui fasse pas pro | ouvert |
| A7 | Garder la logique 100 % local / résilience ; dire pour YTB qu'il se met à jour tout seul | ouvert |
| A8 | Versions publiques **à part**, comme des versions « presque legacy » : aucun changement ne doit toucher l'usage perso d'INFRA | ouvert |
| A9 | iPhone : BALA et PHOTO s'installent **par SYNC**. Télécharger SYNC est obligatoire pour elles : SYNC crée un dossier (l'utilisateur choisit où) qui contient les apps iPhone, et SYNC les envoie sur le téléphone | ouvert |
| A10 | BALA et PHOTO restent sur la page d'accueil ; en cliquant : « À utiliser avec SYNC » + lien vers SYNC | ouvert |
| A11 | Expliquer l'iPhone sur le site **et** au téléchargement (dans le `.dmg` / au premier lancement de SYNC) | ouvert |
| A12 | BALA (et PHOTO) : version Mac **et** iPhone | ouvert |
| A13 | EXTRACT en « coque vide » : l'app télécharge les modèles à la première ouverture, depuis la **source d'origine**, puis marche comme chez INFRA | ouvert |
| A14 | Envoyer un message à chaque conversation d'app pour qu'elle fasse sa livraison publique | ouvert (après « go ») |

## Décisions d'INFRA

- D1 · Pas de compte Apple payant. Signature au nom de **INFRA ●** (13/12, INFRA : « juste INFRA ● ») : certificat auto-signé local nommé `INFRA ●`, à part du certificat « INFRA Local » des apps perso. Aucun nom ni adresse dedans. Pour macOS, c'est comme une app non vérifiée. Les gens passent une fois par Réglages → Confidentialité et sécurité → « Ouvrir quand même » : OK pour INFRA.
- D2 · Ne **jamais** signer une version publique avec le certificat « Apple Development » du Mac (il contient l'adresse mail d'INFRA).
- D3 · SEEK et YTB : on les met (« c'est une bibliothèque de secours »). Risque connu et accepté : demande de retrait possible par un ayant droit.
- D4 · iPhone : SYNC + BALA + PHOTO gardés. L'utilisateur installe Xcode et se connecte avec **son** identifiant Apple gratuit (c'est donc son nom qui signe, jamais celui d'INFRA). La déconnexion Xcode est déjà réglée dans SYNC. Public visé : peu de monde, « c'est pour le faire ».
- D5 · EXTRACT : modèles depuis la source d'origine, **pas** de copie de secours sur Cloudflare (pas assez de place).

## Constats (lecture seule, 13/12)

- Prouvé : un seul certificat sur le Mac, « Apple Development » (contient l'adresse mail) → pas de Developer ID.
- Prouvé : chemins `/Users/…` trouvés dans les apps : EXTRACT ~500 fichiers (Python embarqué), VIZU, SEEK, SEMILOG, OBD 1 à 3 fichiers. Noms à nettoyer (`_TEST`, `VIZU_STABLE`).
- Prouvé : poids actuels : VIZU ~140 Mo, SEEK ~490 Mo (slskd + yt-dlp), YTB ~260 Mo, SEMILOG ~33 Mo, OBD ~54 Mo, EXTRACT 2,5 Go dont ~1,9 Go de modèles.
- Prouvé : PHOTO est iPhone seulement aujourd'hui ; BALA a un cœur Mac + iPhone (plan « Mac SYNC » existant).
- Prouvé : SYNC installe par `devicectl` (Xcode) avec l'équipe de signature de l'utilisateur.
- Noté (REPRISE) : R2 ~4,7 Go utilisés sur un plafond de 9 → ~4 Go libres. Apps Mac sans modèles ≈ 1 Go.

## Idées / hypothèses / limites (à vérifier)

- H1 · Version publique = **identifiant d'app différent** (ex. `….public`) → réglages et données séparés de l'app perso d'INFRA, même installée sur le même Mac.
- H2 · Dossier par app : `APPLICATIONS/INFRA_<APP>/PUBLIC/` (copie figée faite depuis STABLE), jamais mélangé à STABLE/TEST.
- H3 · « Kit public » livré par chaque conversation d'app : `.app` propre, icône une couleur (SVG), 3-4 captures avec **données neutres** (jamais les photos/fichiers d'INFRA), 3 lignes de texte, version.
- H4 · Contrôle automatique avant mise en ligne : refuse si nom, adresse mail ou chemin `/Users/` trouvé dans l'app ou le `.dmg`.
- H5 · Commande « mets à jour les applications » : reprend STABLE → version publique → signature ad hoc → `.dmg` → R2 `apps/<app>/` → `apps.json` (version, taille, date) → pages du site. Une seule version gardée par app.
- H6 · iPhone dans SYNC : les apps iPhone doivent être signées **par l'utilisateur**. Deux pistes à faire trancher par la conversation SYNC : (a) SYNC re-signe un `.ipa` fourni avec le compte gratuit de l'utilisateur ; (b) SYNC construit depuis un petit projet Xcode fourni. Limites Apple compte gratuit : réinstaller tous les 7 jours, 3 apps max.
- H7 · EXTRACT : écran « Télécharger les modèles » + barre de progression + vérification du fichier ; ensuite hors ligne. Vérifier la licence de chaque modèle et que la source d'origine reste disponible.
- H8 · Guide « Ouvrir quand même » en 3 étapes avec capture sur chaque page d'app (macOS 15 : le clic droit → Ouvrir ne suffit plus).
- H9 · PHOTO Mac = vrai chantier pour sa conversation ; en attendant, page de présentation.

## Mise en place (brainstorming 2, 13/12)

Demandes :
- A15 · Une conversation dans SITE_INFRA fait tout quand INFRA dit « mets à jour les applications » : elle va chercher la dernière version (STABLE, sinon TEST) de chaque app, enlève ce qui ne doit pas partir, fait le `.dmg`, le met en ligne.
- A16 · Chez chaque app : peu de place, tout dans un dossier à part du développement, tout bien noté, `.dmg` faciles à récupérer.
- A17 · D'abord vérifier que c'est possible chez chaque app (question en lecture seule aux conversations), puis seulement lancer.

Idées (à valider) :
- M1 · **Contrat écrit, pas une conversation** : les conversations se ferment, le contrat reste. Un fichier commun `APP_NETWORK/METHODE/APPS_PUBLIQUES.md` + une page « recette » dans chaque app (`DEV/DOCS/PUBLIC.md` : source, ce qu'on retire, nom public, identifiant d'app). Même idée que le `ready` de SYNC, qui marche déjà entre les apps.
- M2 · **Un seul outil commun** `appn public <APP>` (dans `APP_NETWORK/bin`), pas 8 copies : version publique → contrôle (nom, adresse, `/Users/`) → signature INFRA-360 → `.dmg` → `INFRA_<APP>/PUBLIC/` (+ `manifest.json` : version, taille, empreinte). Refuse si le contrôle échoue.
- M3 · Les chemins viennent de la construction (Swift, Python embarqué) : on ne peut pas les effacer après coup. Chaque conversation d'app ajoute **une fois** un réglage de construction « public » (nom, identifiant d'app, sans modèles pour EXTRACT, sans chemin). Ensuite plus rien à faire de son côté.
- M4 · `INFRA_<APP>/PUBLIC/` à côté de STABLE/TEST, hors Git, une seule version gardée (≈ 1 Go pour toutes). Le code de dev n'est touché que par le réglage M3.
- M5 · Côté site : un skill « applications publiques » : pour chaque app, `appn public` (ou reprise du `.dmg` déjà prêt s'il est plus récent que STABLE) → R2 `apps/<app>/` → `apps.json` → pages. Tableau d'état app par app dans ce registre.
- M6 · iPhone : BALA et PHOTO livrent leur version iPhone dans leur `PUBLIC/` ; le `.dmg` de SYNC les embarque.
- M7 · Conversations ouvertes : SYNC, SEMILOG, OBD, SEEK (?). Aucune pour VIZU, YTB, EXTRACT, PHOTO, BALA (?) → nouvelle conversation dans leur dossier. Celles en plein lot finissent leur lot avant.
- M8 · Construire prend le Mac : jamais pendant qu'INFRA essaie une app.

## Deuxième temps : GitHub (brainstorming, 13/12)

Demande :
- A18 · Plus tard : un grand dépôt GitHub avec toutes les apps, lien depuis le site, pour que les gens puissent copier le code (fork) ou y coder ; avec des portes d'entrée pour les agents IA (lecture rapide).

Idées (à valider) :
- G1 · **Dépôt neuf, pas l'historique** : les commits actuels portent le nom et l'adresse d'INFRA, et les `DOCS` (REPRISE, registres) parlent de sa vie. On publie un instantané propre, auteur « INFRA-360 » + adresse anonyme GitHub.
- G2 · Même tri que les `.dmg` : le code de la version publique (M3), sans modèles, sans données, sans télémétrie privée ; contrôle automatique (nom, adresse, `/Users/`, clés secrètes) avant chaque envoi.
- G3 · Un dossier par app ; à la racine `README.md`, `AGENTS.md` et `llms.txt` (carte du dépôt pour les IA) ; dans chaque app un `README` court + un `AGENTS.md` (comment construire, où est quoi).
- G4 · Licence à choisir par INFRA (libre et permissive, ou « regarder mais pas revendre »).
- G5 · Le même « mets à jour les applications » pourrait plus tard pousser aussi le code. Compte GitHub : celui du site ou un nouveau compte au nom d'INFRA-360 (à décider).

## Recherche (13/12, lecture seule) — réponses des conversations

- A19 · INFRA : OBD a une app Mac **et** iPhone → on la met (Mac en .dmg, iPhone avec SYNC). A20 · INFRA : avancer par étapes, recherche d'abord, maquette avant toute intégration.

| App | Faisable ? | Version à publier | Poids .dmg (estimé) | À faire une fois dans DEV | Bloquants |
|---|---|---|---|---|---|
| VIZU | oui | DEV récent (STABLE = 0.4 de février, ancienne) | 35-45 Mo, 10-15 Mo allégé | option PUBLIC : id, nom, rpath propre, journal hors du dossier de l'app | licence LGPL du fork projectM (sources à fournir), presets sans licence claire |
| SEEK | oui, pas en l'état | future STABLE (TEST 0.9.38) | ~200 Mo, ~110 sans YouTube | `SEEK_EDITION=public` (~5 endroits) | écran du compte Soulseek à créer ; Spotify à retirer ; licences AGPL/GPL ; INFRA essaie la TEST (pas de build) |
| YTB | oui | STABLE 0.2 | ~100 Mo, ~60 sans deno | variante publique de `build-test-app.sh` | licences GPL (ffmpeg, aria2) à joindre ; lien `infra-ddl` et dossier `INFRA_DDL` partagés avec l'app perso |
| SYNC | oui | TEST 1.76 (`PUBLIC=1` dans `package_mac.sh`) | 30-35 Mo avec BALA + PHOTO | parties perso en `#if !PUBLIC` | **premier lancement à créer** (dossier, Xcode, identifiant Apple) ; re-signature déjà codée (Renewal.swift) ; friction Xcode + mode développeur |
| BALA | iPhone oui, **Mac n'existe pas** | TEST 1.0.20 (pas validée) | 8-10 Mo dans SYNC | configuration « Public » dans `project.yml`, .app non signé | **silhouettes yoga/sport à licence non prouvée** ; mention « pas un avis médical » |
| OBD | Mac + iPhone (A19) ; conversation OBD : « pas en l'état » | TEST Mac 0.1 ; iPhone 1.2.0 | 6-8 Mo | id public, retrait du repli `#filePath` | **données de la voiture d'INFRA dans le code** ; kit Spotify (iPhone) à retirer ; dossier `mac/` à une autre session |
| SEMILOG | plus tard | TEST build 23 | 15-20 Mo | vrai lot (réglage moteur) | **aucun moteur embarqué** (Goose + modèle 21 Go) → « bientôt » proposé |
| EXTRACT | oui, gros chantier | STABLE 2.6.4 | ~0,75 Go sans modèles, ~0,5 Go allégé (librosa retiré), modèles 1,8 Go téléchargés à part | coque vide : racine des modèles dans Application Support + écran de téléchargement (sha256 déjà dans les manifestes) | 500 `.pyc` avec chemins perso (nettoyage pas appelé à la construction) ; modèle Deux en CC-BY-NC (gratuit OK, attribution) ; ffmpeg avec x264/x265 (GPL) → ffmpeg audio seul ; télémétrie garde le chemin des morceaux |
| PHOTO | iPhone oui (re-signée par SYNC) ; pas de Mac prévu | 0.1 build 9-10 | ~3 Mo dans SYNC | id public, équipe retirée, .app non signé | **noms de marques dans les profils (Leica, Kodak, Fujifilm, CineStill…) à renommer** ; « INFRA Photo » codé en dur ; iOS 18 ; ne jamais livrer le .app construit (profil avec UDID des appareils d'INFRA) |

Constats communs :
- Les chemins viennent surtout des ressources SwiftPM (`Bundle.module` → `UILibrary_InfraThemeKit.bundle`) : même correction dans SEMILOG, OBD, SEEK, SYNC (la conversation APP_NETWORK / UI_LIBRARY pourrait la faire une fois pour toutes).
- Licences à afficher : une page « Licences et sources » sur le site (GPL/AGPL/LGPL).
- Puce Apple seulement pour toutes les apps Mac.

## Essai .dmg (13/12, copie dans le scratchpad, rien touché chez les apps)

- SEMILOG (TEST) et VIZU (STABLE) copiés, re-signés sans nom, mis en .dmg : **ça marche** (.dmg vérifié).
- Poids : SEMILOG 30 Mo, VIZU 74 Mo (complet, sans allègement) ; la compression la plus forte ne gagne presque rien.
- **Piège trouvé** : re-signer par-dessus la signature « Apple Development » **laisse l'adresse mail d'INFRA dans le binaire** (SEMILOG). Il faut d'abord retirer l'ancienne signature (`codesign --remove-signature`), puis signer : l'adresse disparaît (vérifié). → règle de l'outil commun + contrôle obligatoire.
- Chemins `/Users/…` restés : SEMILOG (bundle SwiftPM), VIZU (rpath projectM) → à corriger à la construction, comme prévu (M3).

## Maquette V1 (13/12)

`DOCS/maquettes/applications/MAQUETTE_APPLICATIONS_V1_20261213.html` : onglet Applications, grille de 9 cartes (icônes en trait, noires sur blanc / blanches sur noir), filtres Mac / iPhone, pastille « avec SYNC », fiche par app (bouton, poids, captures, étapes, « Ouvrir quand même »), BALA/PHOTO → « À utiliser avec SYNC ». Icônes provisoires. En attente de l'avis d'INFRA.

## Maquette V2 (13/12) — retours d'INFRA

- A21 · Vraies icônes des apps, **en noir sur fond blanc, en blanc sur fond noir** (pas bleues), à la forme Mac / iPhone (arrondies), « un truc de pro ».
- A22 · **Jamais de cadre ni de carte** : souligner si besoin. (À retenir pour tout le site.)
- A23 · Clic sur une app → ses captures. Captures réelles faites au moins pour une app.
- A24 · Pas de titre « Applications » dans la section (on y est déjà) ; **toutes les apps visibles d'un coup, sans défiler**.
- V2 : `DOCS/maquettes/applications/MAQUETTE_APPLICATIONS_V2_20261213.html` (autonome, images intégrées). 9 vraies icônes passées en noir/blanc par filtre, 5 par ligne sur ordinateur, sans cadre ; fiche BALA avec 4 vraies captures (version vierge 1.0.20, simulateur à part « SITE_CAPTURES », données neutres). INFRA : « c'est parfait » sur l'étape précédente.
- Limites : le filtre noir/blanc rend PHOTO flou (halo) et EXTRACT en disque ; pour la vraie version, chaque app fournira son icône **une couleur** (noir et blanc) propre. Les silhouettes yoga visibles sur les captures ont une licence à prouver (voir BALA).

## Icônes (13/12, suite)

- A25 · VIZU : vrai fond noir (pas gris). PHOTO : la version blanche à l'intérieur rouge. EXTRACT : le disque **en couleur**, entouré de la forme Mac. Garder les accents de couleur (ex. aiguille rouge d'OBD).
- A26 · Chaque app fournit une icône **Noir uni** (#000) et **Blanc uni** (#FFF), et les ajoute à ses thèmes (dans l'app). Dépôt : `INFRA_<APP>/PUBLIC/icones/noir_uni.png` et `blanc_uni.png`.
- Fait dans la maquette V2 : vraies variantes trouvées sur le Mac (planche `DOCS/maquettes/applications/PLANCHE_ICONES_20261213.html`). VIZU graphite/blanc, SEMILOG buste sombre/blanc, OBD sombre-uni/blanc-uni (aiguille rouge), SYNC noir_mac/blanc_mac, PHOTO halo sombre/clair, EXTRACT disque couleur dans la forme Mac, SEEK vague (masque) dans la forme Mac ; YTB et BALA encore passées en noir/blanc par filtre.
- Demande envoyée le 13/12 : VIZU, SEEK, YTB, OBD, SEMILOG, SYNC, BALA (conversations ouvertes) ; nouvelles conversations ouvertes pour EXTRACT et PHOTO. Réponses attendues par message.

- Livrés le 13/12 (dans `PUBLIC/icones/`) et mis dans la maquette par `DOCS/maquettes/applications/maj_icones.py` : SYNC (thèmes déjà dans l'app), YTB (déjà dans l'app), BALA (Noir déjà, Blanc au registre de BALA), VIZU et SEEK (thèmes au registre de l'app, après « go »). Puis OBD (versions Mac et iPhone, thèmes après « go »), EXTRACT et PHOTO (nouvelles conversations). Puis SEMILOG (thèmes « Noir pur » et « Blanc pur » déjà dans l'app). Les 9 apps ont leurs icônes.
- Idée (VIZU) : la liste des thèmes vient de la bibliothèque commune `UI_LIBRARY/…/themes.json` → y ajouter Noir uni et Blanc uni une fois servirait à toutes les apps (à proposer à la conversation APP_NETWORK, avec le « go » d'INFRA).

## Prochaine étape (après « go »)

1. Écrire le modèle de « kit public » (H3) et le contrat de dossier (H2).
2. Message à chaque conversation d'app (A14).
3. Maquette de la page d'accueil Applications (A5), montrée à INFRA avant de coder.

- 13/12 : OBD iPhone a ajouté les thèmes « Noir uni » et « Blanc uni » (vus au simulateur, installation iPhone en cours). OBD Mac : à faire par la session « Câble ultime ».

## Premiers .dmg publics (13/12, go d'INFRA : VIZU, YTB, SYNC)

- Outil d'essai : `SITE_INFRA./OUTILS_APPLICATIONS/public_app.sh` (hors Git : il contient les mots à chercher). Copie de l'app → retrait des rpaths perso → retrait de **toutes** les signatures → nom et id publics (`com.infra360.<app>`) → contrôle (refus si chemin perso, nom ou adresse) → signature ad hoc → `.dmg` ULFO → `manifest.json` (version, taille, sha256). Rien ne change dans les apps d'INFRA.
- **VIZU 0.5.0** (depuis TEST) : `INFRA_VIZU/PUBLIC/VIZU-0.5.0.dmg`, **27 Mo**, rpath projectM retiré, aucune trace, signature vérifiée.
- **YTB 0.2** (depuis STABLE) : `INFRA_YTB/PUBLIC/YTB-0.2.dmg`, **135 Mo**, aucune trace perso. Restent dans le code (à faire côté YTB) : schéma `infra-ddl` et dossier `INFRA_DDL` partagés avec l'app perso. Les seuls chemins `/Users/` sont ceux des serveurs de build de ffmpeg et deno (pas à INFRA).
- **SYNC : pas fait.** Sa bibliothèque est un chemin écrit en dur dans l'app (`InfraSyncLibraryPath`) : chez quelqu'un d'autre, SYNC ne saurait pas où ranger. Il faut d'abord l'écran de premier lancement (choix du dossier) côté SYNC. Autres traces : chemins des ressources SwiftPM et de la construction de ffmpeg (DIAPO).
- Signature : **« INFRA ● »** (A27 · INFRA : d'abord « INFRA-360 ● », puis « juste INFRA ● »). Certificat auto-signé créé dans le trousseau de session le 13/12 (empreinte A5DA4EA3…), réservé aux versions publiques ; « INFRA-360 ● » créé puis retiré. Ne retire pas « Ouvrir quand même » : le nom se voit seulement dans la signature. D1 mis à jour.
- Non vérifié : ouverture des apps publiques (pas lancées, pour ne rien afficher sur l'écran d'INFRA).

- A28 · INFRA : **clic sur le logo → page d'accueil, toujours, depuis n'importe quelle page** (site entier). Maquette V2 : logo et « Accueil » renvoient à l'accueil du site. Sur le vrai site, le logo n'est que sur l'accueil : à faire à l'intégration.
- A29 · INFRA ne voit pas « Applications » sur le site : normal, rien n'est en ligne (maquette locale seulement).
- 13/12 : écran de premier lancement demandé à la conversation SYNC (go d'INFRA), pour débloquer le .dmg public de SYNC.
- 13/12 : VIZU a ajouté les thèmes « Noir uni » et « Blanc uni » (commit 2fb9c93, nouvelle TEST). Le .dmg public VIZU 0.5.0 a été fait avant : à refaire depuis la nouvelle TEST avant toute mise en ligne.
- 13/12 : chantier « édition publique » envoyé (go d'INFRA, SEMILOG « important ») à SEMILOG, SEEK (conversation « SoundSeek et synchronisation Spotify »), OBD (iPhone ; Mac à transmettre à « Câble ultime », introuvable), EXTRACT, PHOTO ; nouvelle conversation BALA ouverte. Chacune livre une .app publique dans INFRA_<APP>/PUBLIC/ ; signature « INFRA ● » et .dmg par la conversation Applications.
- 13/12 · A30 · INFRA : « edition publique de pro sans laisser de trace faut des vrai verif et surtout pouvoir metre a jour easy easy ». → outil `apps_publiques` (hors Git, OUTILS_APPLICATIONS) : contrôles complets (traces refaites depuis le Mac, clés, fichiers parasites, liens, bibliothèques, signature, puce) sur la .app et le .dmg ; `tout` = « mets à jour les applications » ; contrat pour les apps : DOCS/LOTS/CONTRAT_APPS_PUBLIQUES.md (`PUBLIC/public.conf`).
- 13/12 : OBD attend la confirmation d'INFRA dans sa propre conversation avant de commencer. « Câble ultime » (OBD Mac) introuvable ; peut-être « KKL ».
- 13/12 · Premier tour de l'outil `apps_publiques` : **VIZU 0.5.0** (.dmg 27 Mo), **YTB 0.2** (.dmg 135 Mo), **PHOTO 0.1** (iPhone, .zip 7 Mo, non signée) et **BALA 1.0.20** (iPhone, .zip 14 Mo, non signée) : tous contrôles OK. YTB d'abord refusé par 2 fausses alertes (en-tête de clé dans libssh2, binaire universel yt-dlp) → contrôles affinés. Les apps iPhone vont dans SYNC, pas en .dmg. Noms des profils PHOTO validés par INFRA. BALA : crédit Claire Jones (Noun Project, CC BY 3.0) pour la page Licences.
- 13/12 · **SYNC 1.77** (.dmg 40 Mo, BALA + PHOTO dedans non signées ; refusé 1 fois : préfixe FFmpeg avec CODEX_APP, corrigé par SYNC) et **SEEK 0.9.39** (.dmg 197 Mo) : tous contrôles OK. Outil : rpaths Xcode retirés d'office de tous les binaires ; apps iPhone embarquées laissées non signées et contrôlées. Limite SYNC public : ne sait pas encore signer BALA/PHOTO avec le compte gratuit de l'utilisateur (lot suivant de SYNC). SEEK : écran du compte Soulseek pas encore vu par INFRA.
- 13/12 · **SYNC 1.78** : signe BALA/PHOTO avec le compte gratuit de l'utilisateur (id com.infra360.<app>.<équipe>), essai réel sur ce Mac avec PHOTO OK ; installation sur l'iPhone d'un inconnu pas encore essayée. Limites Apple : 3 apps par compte gratuit, 10 identifiants par semaine. .dmg refait et vérifié.

## En ligne (13/12, v520, go d'INFRA : « Les 6 apps prêtes » puis « Go »)

- Commit 8bf48c19, Pages réussi (1er essai : panne GitHub d'artefact, relancé). Onglet **Applications** après Crédits ; `#applications` ouvre l'onglet ; logo → Accueil depuis tout onglet (A28 fait).
- Fichiers : `public/assets/js/applications.js` (chargé à la demande), `public/assets/css/applications.css`, `public/data/apps.json` (écrit par `OUTILS_APPLICATIONS/publier.py`), icônes `public/assets/apps/unis/`, captures BALA `public/assets/apps/captures/`.
- Téléchargements : R2 `infra-audio/apps/<app>/<fichier>.dmg`, servis par la porte d'entrée Pages `infra180-api` (`_private/pages/infra180-api/dist/_worker.js`, binding R2 `APPS`) ; la musique passe comme avant (206 vérifié avant/après). Stockage ≈ 6,4 Go / 10 Go gratuits ; `publier.py` refuse au-delà de 8 Go.
- VIZU 0.5.0 (27 Mo), YTB 0.2 (135 Mo), SEEK 0.9.39 (197 Mo), SYNC 1.78 (40 Mo, avec BALA 1.0.20 et PHOTO 0.1). SYNC retéléchargé depuis R2 : identique, contrôles OK.
- « Bientôt » : EXTRACT (édition publique prête, 115 Mo, à essayer avec INFRA : téléchargement des modèles), OBD (iPhone prête, Mac à faire), SEMILOG (maquette en attente).
- **Mettre à jour les applications** : `apps_publiques tout` puis `publier.py <apps Mac> --ios <apps iPhone>`, puis bump, tests, push.
- Reste : ancienne section repliée « Applications » de l'accueil (VIZU, EXTRACT, Reverb) non touchée ; licence des presets VIZU à vérifier ; YTB sans LICENCES.md propre (liste écrite par le site).

## Nouvel accueil (13/12, maquette demandée)
- A31 · INFRA : « sur la page d'accueil, faut qu'il y ait les samples, les applications, les clips. D'abord la musique, après les applications… une belle page d'accueil. Fais-moi une maquette. » → maquette `DOCS/maquettes/accueil/MAQUETTE_ACCUEIL_V1_20261213.html`. Rien sur le site avant son oui.
- Constat (en ligne, v520) : sur l'accueil, les rubriques repliées **Clips** et **Applications** du bas s'affichent vides (titre seul).
- A32 · INFRA (V1 vue) : « c'est bien », mais **Samples et Clips remontent** (c'est de la musique), **Applications en bas** ; **icônes des apps plus grosses**, presque la taille d'une pochette d'album, un peu plus petites. → maquette V2 (`MAQUETTE_ACCUEIL_V2_20261213.html`) : Musique, Albums, Samples, Clips, Applications ; icônes ≈ 150 px sur ordinateur (pochette ≈ 200), 7 visibles, la ligne glisse pour les 2 dernières.
- A33 · INFRA : « Oui, installe » (accueil V2). → installé **en local seulement** : `public/assets/js/accueil.js` (tête : dernier album + 4 playlists ; ligne Samples ; ligne Applications), `bibliotheque.js` (chargement et rendu sur l'accueil), `applications.js` (`liste()`, `ouvrir(id)`), `styles.css` (ordre, lignes qui glissent, Clips toujours ouverts sur l'accueil, anciennes rubriques Playlists et Applications cachées sur l'accueil). Vérifié : ordre, clics (Écouter, Tous les albums, sample → Samples, app → sa fiche, logo → accueil), téléphone 390 px sans débordement, `npm test` vert. Captures site : `DOCS/maquettes/accueil/site_v2*.png`. **Pas commité ni poussé** (un commit local part avec la publication auto des albums) : attend le oui d'INFRA. Version libre : **523** (522 prise par Samples).
- A34 · INFRA : « crée les crédits des apps stp dans le site, maquette ». → maquette `DOCS/maquettes/applications/MAQUETTE_CREDITS_APPS_V1_20261213.html` : dans l'onglet Crédits, sous les crédits par album, « Crédits des applications » (rangée d'icônes) ; un clic ouvre la fiche : INFRA ● + rôles, l'app (signature, réseau), modèles d'IA, outils libres embarqués (nom, rôle, licence, source). Sources : `LICENCES.md` des apps et liste de l'onglet Applications. Questions ouvertes : rôles d'INFRA à afficher ; citer ou non les assistants de code.
- A35 · INFRA : « Oui, mets en ligne » (accueil). → v523 poussée (8c202f7e, bcc209a6, 29233229). La tête prend les nouvelles playlists (li.bib-smp-pl de la v522 : Nuit, Groove, Énergie, Mélange), refaite quand elles arrivent.
- A36 · INFRA : clic sur une playlist avec samples → doit **ouvrir la playlist** (liste des titres), puis play ; aujourd'hui le clic lance la lecture. → lot de la conversation Samples (samplePlaylists), transmis le 13/12.
- A37 · INFRA : « reprends tout… quand tu rentres dans une playlist, le titre et tout… finis-le », puis « Oui, mets en ligne ». A36 était fait en parallèle par la session Samples : **v524 en ligne** (2e76e8fc, 18a80daa, déploiement vert). Ma version locale, en double, écartée sans être poussée. Relu en ligne le 13/12 : clic sur « Nuit » → page de la playlist (‹ Playlists, titre, 126 titres, Lecture, liste), aucun son au clic. Rien à faire de plus.
- A38 · INFRA (Mac, Brave, après ⌘ + Maj + R) : « c'est bon bravo ». → page des playlists v524 **validée**. Leçon : sur Mac, Brave garde l'ancienne version jusqu'au rechargement forcé.
- A39 · INFRA : dans une playlist (ou un album), cliquer un sample (original) ne va **ni dans le lecteur ni en plein écran** ; « faut que tous les samples soient en local, avec les covers, jouables dans le player complet en plein écran ». Lecture seule : aujourd'hui l'original joue par la vidéo YouTube cachée (`InfraSamples.playOriginal`, son seul), seul le titre s'affiche dans la barre (`bib-ext`) ; pochettes locales (235 webp) ; originaux complets seulement sur le Mac (projets Ableton), extraits (passages) dans `_private/samples-extraits`. Options proposées : A lecteur + plein écran avec le son YouTube (recommandé, légal) ; B originaux complets hébergés (risque droits d'auteur, retrait du site) ; C passage samplé hébergé puis YouTube. Lot de la session Samples (orchestrateur v524) : à coordonner. Attend le choix d'INFRA.
- A40 · INFRA : « A : son YouTube », puis : « en mode playlist, c'est comme si tu écoutais mes musiques normales : en plein écran la cover, et juste suivant / précédent, pas tout ce qui est lié au sample ; dans la section Samples, c'est différent ». → fait **en local** (v525, `bibliotheque.js` seul côté code, `samples.js` intact) : pendant un original, le **plein écran du site** (`#infraNowPlayingOverlay[data-bib-ext]`) montre pochette locale, titre, artiste · année, temps et pause de l'original ; favori, aléatoire, radio, À suivre cachés ; suivant / précédent toujours actifs dans la barre et le plein écran (avant : grisés, le site n'avait qu'un titre en file) ; précédent de ton morceau vers un original met ton morceau en pause (avant : la playlist s'arrêtait). `InfraPlaylistOrchestrator.state()` pour les tests. Vérifié (page muette, YouTube bloqué) : ouverture, original → ton morceau → original, Mac et téléphone, `npm test`, tests bibliothèque et samples verts. Capture : `DOCS/maquettes/playlists/site_original_plein_ecran_v525.jpg`. Non vérifié : vrai son YouTube et iPhone. Lot Samples touché par Claude (session Applications), noté ici.
- A41 · INFRA : « Ouais (mets en ligne), et t'oublies pas de faire afficher À suivre, comme si c'était mes musiques ». → pendant une playlist avec originaux, le plein écran montre **son propre « À suivre »** (`.bib-plq-sec`, `.bib-plq-sheet`, mêmes classes que celui du site, à la même place : sous le lecteur sur ordinateur, feuille qui monte sur téléphone) : nom de la playlist, titre en cours avec l'onde, puis les 48 suivants (originaux : artiste · année ; tes morceaux : album, durée), compteur. Toucher une ligne y saute. Celui du site est caché tant que la playlist joue (il ne connaît qu'un titre). Vérifié page muette : ordinateur et téléphone, saut vers ton morceau et vers un original, Fermer. Capture : `DOCS/maquettes/playlists/site_a_suivre_playlist_v525.jpg`. v525 poussée. Relu en ligne : une visite neuve qui commence par un original ne pouvait pas ouvrir le plein écran (le lecteur du site exige un de tes morceaux chargé) → `src/js/now-playing.js` accepte aussi `data-bib-ext` (`npm run build`, sortie identique sans le changement), **v526**.
- A42 · Reste (v526 en ligne) : en **visite neuve** (aucun de tes morceaux encore chargé, barre « au repos » `bib-idle`), le plein écran ne s'ouvre toujours pas sur un original, et la barre garde le titre au repos (335I) au lieu de l'original (`paintIdle` repeint par-dessus). Piste : effacer la marque au repos pendant un original (`clearIdleMark`) et chercher pourquoi `openNowPlayingOverlay` (via `runtime/module-bridges.js` → `callNowPlaying`) sort avant l'ouverture. Avec un morceau déjà chargé (cas d'INFRA), tout marche en ligne.
- 13/12 · Vérifié en ligne (v526, demande d'INFRA « tout est bon verif ») : ordre de l'accueil, Écouter lance ALEXANDRIA, Tous les albums, sample → Samples, app → sa fiche, logo → accueil, playlist de la tête → s'ouvre sans lancer la lecture, pochettes des samples chargées au défilement, téléphone sans débordement, aucune erreur.
- A37 · INFRA (crédits des apps) : « Garde ceux-là » → rôles sous INFRA ● validés : « Idée · Design · Icône · Code · Tests ». Assistants de code : pas cités (comme la maquette). Maquette V1 des crédits des apps à installer sur le site après son go.
- A38 · INFRA : « Oui, ajoute » (crédits des apps). → codé en local : `applications.js` (CREDITS, `credits(el)`), `bibliotheque.js` (après la page Crédits), `applications.css` (.iap-cr). Vérifié : ordinateur et téléphone sans débordement, clic sur chaque app, versions depuis apps.json, aucune erreur, `npm test` vert. Captures : `DOCS/maquettes/applications/captures/cr_site*.png`. Pas commité : attend le oui pour la mise en ligne.
- A39 · INFRA : « Go » (crédits des apps). → v527 poussée (54ef399e + version), déploiement 49167638757 vert. Vérifié en ligne : onglet Crédits, fiche de chaque app, versions (SYNC 1.78), ordinateur et téléphone sans débordement, aucune erreur.
- A40 · INFRA : un morceau lancé depuis la page d'une playlist ne passe pas par le lecteur du bas du site (pochette, titre, artiste, album). → lot de la conversation Samples (page playlist), transmis le 13/12.
- 14/12 · A41 · INFRA : « Go et dit oui pour semilog et ok pour tout envoie ». → relayé tel quel à SEMILOG (conversation « Rentabilité du harnais GOOSE en local » : oui maquette + téléchargement du modèle) et à OBD (ok écran Véhicule) : chacune finit son édition publique et me prévient. Ancienne section repliée « Applications » : **gardée** (invisible partout ; la retirer casse le chargement des albums : home-catalog.js et page-init.js s'arrêtent si la grille apps manque, et il faudrait reconstruire app.js, partagé avec Samples). EXTRACT : édition publique 2.6.5 vérifiée ; avant le site, essai du premier lancement par INFRA (téléchargement des modèles).
- 14/12 · A42 · INFRA : « mets-la en ligne […] tu peux l'ouvrir toi-même et essayer un téléchargement, juste voir s'il part […] tu télécharges rien […] je veux que ça reste propre ». → les 7 modèles d'EXTRACT (Demucs ×5 sur dl.fbaipublicfiles.com, Kim Vocal 2 et Deux sur Hugging Face, adresses figées dans l'app) répondent 200 avec la taille attendue par l'app ; vérifié par requêtes d'en-tête seulement, 0 octet téléchargé, app non lancée. EXTRACT 2.6.5 envoyée sur R2 et en ligne en v531 (lien 200, 121 Mo). R2 : 6,43 Go avant envoi, environ 6,55 Go après (plafond de l'outil 8 Go, gratuit jusqu'à 10 Go).
- 14/12 · A43 · OBD iPhone public prêt (conversation OBD). Zip refait avec le .app du jour (apps_publiques OK, 18 Mo, sha 9c9059ba…). Demandé à la conversation SYNC : embarquer OBD dans SYNC public (comme BALA et PHOTO), nouvelle version de SYNC, puis me prévenir → envoi R2 de SYNC et OBD sans « bientôt » sur le site. Point ouvert : build d'OBD resté à 6.
- 14/12 · OBD : build 739 (il monte à chaque refabrication). Zip public refait (sha bf8bd8b1…), SYNC prévenue de reprendre cette copie.
- 14/12 · A44 · SYNC 1.79 (build 101, embarque BALA, PHOTO, OBD 739) vérifié puis envoyé sur R2 ; site v532 : OBD « iPhone, par SYNC » (plus « bientôt »), SYNC 1.79 (59 Mo), licences OBD ajoutées. Vérifié en ligne. Ancien SYNC-1.78.dmg (41 Mo) reste sur R2, non lié (à effacer sur demande). R2 affiché 6,43 Go (mise à jour lente côté Cloudflare), réel ≈ 6,6 Go. Limite notée par SYNC : chez qui a déjà SYNC, une nouvelle version d'OBD/BALA/PHOTO n'arrive pas toute seule (IDEES de SYNC).
- 14/12 · INFRA : « Oui » → SYNC-1.78.dmg effacé de R2 (404 ; SYNC-1.79 toujours 200). Plus aucun site ne le référençait.
- 14/12 · A45 · SEMILOG 0.1.35 (conversation SEMILOG) : signé « INFRA ● » par apps_publiques (tout vert), Goose 1.63.0 démarre après signature, 4 modèles Hugging Face répondent 200 (en-têtes seulement). .dmg 57 Mo envoyé sur R2 (≈ 6,6 Go après). Site v533 : SEMILOG téléchargeable, crédits (Goose, llama.cpp, WhisperKit, Swift Argument Parser, 4 modèles), licences. Plus aucune app « bientôt ». Vérifié en ligne. Pas essayé : ouverture sur un autre Mac (Gatekeeper), paliers 12B/26B/Qwen.
