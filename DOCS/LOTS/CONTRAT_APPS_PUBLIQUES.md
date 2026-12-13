# Contrat « édition publique » — pour chaque app d'INFRA

Le but : une version de chaque app qu'on télécharge sur le site, propre et anonyme, refaite en **une commande** quand INFRA dit « mets à jour les applications ».

## Ce que l'app livre (une fois, puis à chaque nouvelle version)

Dans `INFRA_<APP>/PUBLIC/` (hors Git) :

- la `.app` publique (Mac) ou la `.app` iPhone **non signée** (re-signée par SYNC chez l'utilisateur) ;
- `public.conf`, lu par l'outil :

```sh
SOURCE=/chemin/absolu/vers/<APP>.app         # la .app publique
NOM=<APP>                                      # nom affiché, ex. SEEK
CONSTRUIRE="<commande qui refabrique SOURCE>"  # facultatif, sans question à INFRA
RPATHS="<rpath perso à retirer>"               # facultatif, en attendant la vraie correction
```

- `LICENCES.md` : les outils et modèles embarqués et leur licence (pour la page « Licences et sources »).

## Règles

1. La version d'INFRA ne change pas : l'édition publique est à part.
2. Rien d'INFRA dedans : ni nom, ni adresse, ni chemin du Mac, ni équipe ou profil Apple, ni appareil, ni données perso, ni clé.
3. Id `com.infra360.<app>`. Puce Apple. Toutes les bibliothèques sont dans l'app.
4. Ne jamais signer avec le certificat « Apple Development » : il contient l'adresse d'INFRA.
5. Les gros modèles se téléchargent au premier lancement, depuis leur source d'origine.
6. 100 % local, le plus léger possible.

## Ce que fait l'outil (`SITE_INFRA./OUTILS_APPLICATIONS/apps_publiques`, hors Git)

- `fabriquer <APP>` :
  1. Il copie l'app et retire les rpaths perso ainsi que **toutes** les signatures.
  2. Il met le nom et l'id publics, puis signe « INFRA ● » de l'intérieur vers l'extérieur.
  3. Il contrôle l'app, fait le `.dmg` (app + raccourci Applications), puis contrôle aussi le `.dmg` ouvert.
  4. Il ne garde qu'une version, et écrit `manifest.json` (version, taille, sha256, « vérifié »).
- `tout` : fait la même chose pour toutes les apps qui ont un `public.conf`, et saute celles qui sont déjà à jour.
- `etat` : affiche le tableau des apps.
- `verifier <.app|.dmg>` : refuse au moindre problème.
  - **Traces** : la liste des traces est refaite à chaque fois depuis le Mac : dossier perso, nom de l'ordinateur, équipes et adresses des certificats, adresse Git, appareils connus, identifiants gardés hors Git, plus des ajouts faits à la main.
  - **Contenu** : aucune clé secrète, aucun fichier parasite (`.DS_Store`, `.git`, journaux, profils), aucun lien ni aucune bibliothèque qui pointe vers le Mac.
  - **Signature et puce** : signature « INFRA ● » valide, sans équipe Apple, et app faite pour la puce Apple.

Rien ne part en ligne sans le oui d'INFRA.
