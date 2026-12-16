# Lot « Finitions » — 15/12/2026 (Claude)

Registre des demandes d'INFRA (après la v541, samples en entier).

| # | Demande d'INFRA | Support | État |
|---|---|---|---|
| F1 | Les clips de l'accueil restent sur YouTube (« c'est mes clips », seul le sample devait être local) | les deux | fermé : rien à faire |
| F2 | Essai sur iPhone | iPhone | reporté : INFRA le fera plus tard |
| F3 | Les 3 réglages d'animation laissés en suspens le 14/12 (écran qui recule, ouverture du grand lecteur, barres de progression) : « fais au mieux, je te fais confiance » | les deux | **fermé** : publié v542 le 15/12 (commit f50bf993, en ligne vérifié). Écran qui recule : voile noir 0,22 au lieu de la luminosité 0,78 (même couleur, WebKit identique au pixel). Ouverture : échelle uniforme, inverse exact de la fermeture. Barres : **gardées** (gain minime, bouts arrondis déformés par une mise à l'échelle) |
| F4 | Faire de la place sur Cloudflare « s'il y a besoin » | — | inventaire fait : 8,40 Go. 471 anciens extraits de samples (0,58 Go, `streams/samples/<y>_<a>-<b>.m4a`, d'avant la V3) cités nulle part sur le site, seulement dans `_private/samples-extraits/` (ancien outil). **Fermé** : oui d'INFRA, effacés le 15/12 (471/471, 0 échec) → 1 410 objets, 7,83 Go, marge avant le garde-fou ≈ 1,2 Go |
| F5 | Les petits restes : « Tout mélangé », crédits des 18 morceaux sans projet, rangement du code (étape 7) | les deux | crédits : **bloqué**, les 15 projets manquants ne sont pas parmi les 531 du Mac (disque SAVE 1 à brancher). « Tout mélangé » : **pas fait**, déjà couvert par Mélange et Samples + INFRA, et une 19e carte casserait les rangées pleines de 6. Étape 7 : **pas faite**, gros chantier sans effet visible, risque sur ce qui est validé |

## 16/12 — retours d'essai d'INFRA

| # | Demande | Où | État |
|---|---|---|---|
| F6 | Grand lecteur › clic droit › « Aller vers le sample », puis Suivant : rien. Suivant doit passer au sample suivant | les deux | **publié v543** (638edaa0) : en fin de liste, Suivant ouvre les samples du morceau suivant (même album, puis albums suivants, on reboucle). Essayé : SHKADOV → LAVERNA → DURGA → AIRE → VENUS. |
| F7 | Glisser de côté entre les sections : bloqué à partir de Samples (Favoris → Titres → Samples, puis plus rien) | Mac (pavé) | **publié v543** : glissement rétabli dans Samples (coupé le 13/12, choix A ; le seuil 12 px / deux fois plus de côté règle le problème d'alors). Descendre dans Samples : aucun décalage de côté mesuré |
| F8 | « Les animations, elles sont bof, pas beaucoup d'animations » | les deux | à préciser avec INFRA : lesquelles manquent |
| F9 | Miniature YouTube d'un clip = l'image envoyée (montagnes, coucher de soleil, logo INFRA) | YouTube | image prête en 1280×720 : `SITE_INFRA./MINIATURES/miniature_clip_montagnes.jpg`. **Fait 16/12** sur « CHEN LADEN » (YouTube Studio par l'extension Claude dans Brave), enregistré, visible dans la liste. |
| F10 | Plein écran : modes (dans l'ordre, aléatoire, radio) tous affichés ou en pictos, maquette | les deux | **B choisi** (pictos). Codé v544 : trois pictos toujours visibles, en cours blanc souligné rouge ; essayé Mac et iPhone (4 clics, bon mode à chaque fois). **Publié v544 le 16/12** (déploiement relancé 3 fois : erreur passagère GitHub « artefact introuvable »). |
| F11 | Crédits ouverts depuis le grand lecteur : « hyper grisé » | les deux | cause : fond sombre du lecteur, encre noire gardée. **Publié v543** : encre claire sur fond sombre (vérifié Mac et iPhone) |
| F12 | iPhone, grand lecteur : un trait, le fondu entre la pochette et le noir n'est pas propre | iPhone | cause : lecteur pas opaque, la page de l'album (pochette arrondie, titre) se voyait derrière. **Publié v543** : fond plein + fondu adouci |
