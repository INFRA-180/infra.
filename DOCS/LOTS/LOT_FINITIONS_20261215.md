# Lot « Finitions » — 15/12/2026 (Claude)

Registre des demandes d'INFRA (après la v541, samples en entier).

| # | Demande d'INFRA | Support | État |
|---|---|---|---|
| F1 | Les clips de l'accueil restent sur YouTube (« c'est mes clips », seul le sample devait être local) | les deux | fermé : rien à faire |
| F2 | Essai sur iPhone | iPhone | reporté : INFRA le fera plus tard |
| F3 | Les 3 réglages d'animation laissés en suspens le 14/12 (écran qui recule, ouverture du grand lecteur, barres de progression) : « fais au mieux, je te fais confiance » | les deux | **fermé** : publié v542 le 15/12 (commit f50bf993, en ligne vérifié). Écran qui recule : voile noir 0,22 au lieu de la luminosité 0,78 (même couleur, WebKit identique au pixel). Ouverture : échelle uniforme, inverse exact de la fermeture. Barres : **gardées** (gain minime, bouts arrondis déformés par une mise à l'échelle) |
| F4 | Faire de la place sur Cloudflare « s'il y a besoin » | — | inventaire fait : 8,40 Go. 471 anciens extraits de samples (0,58 Go, `streams/samples/<y>_<a>-<b>.m4a`, d'avant la V3) cités nulle part sur le site, seulement dans `_private/samples-extraits/` (ancien outil). **Fermé** : oui d'INFRA, effacés le 15/12 (471/471, 0 échec) → 1 410 objets, 7,83 Go, marge avant le garde-fou ≈ 1,2 Go |
| F5 | Les petits restes : « Tout mélangé », crédits des 18 morceaux sans projet, rangement du code (étape 7) | les deux | crédits : **bloqué**, les 15 projets manquants ne sont pas parmi les 531 du Mac (disque SAVE 1 à brancher). « Tout mélangé » : **pas fait**, déjà couvert par Mélange et Samples + INFRA, et une 19e carte casserait les rangées pleines de 6. Étape 7 : **pas faite**, gros chantier sans effet visible, risque sur ce qui est validé |
