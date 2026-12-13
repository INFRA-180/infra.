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

- D1 · Pas de compte Apple payant. Signature au nom de **INFRA-360** (13/12, INFRA : « infra-360 », en majuscules) : certificat auto-signé local nommé `INFRA-360`, à part du certificat « INFRA Local » des apps perso. Aucun nom ni adresse dedans. Pour macOS, c'est comme une app non vérifiée. Les gens passent une fois par Réglages → Confidentialité et sécurité → « Ouvrir quand même » : OK pour INFRA.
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

## Prochaine étape (après « go »)

1. Écrire le modèle de « kit public » (H3) et le contrat de dossier (H2).
2. Message à chaque conversation d'app (A14).
3. Maquette de la page d'accueil Applications (A5), montrée à INFRA avant de coder.
