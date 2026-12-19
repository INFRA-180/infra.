# Lot Réglages et navigation (ouvert le 19/12/2026, Claude)

## Registre (demandes d'INFRA, dans l'ordre)
| # | Demande (dictée) | État |
|---|---|---|
| 1 | Crédits : « attention au pictogramme encadré… tu enlèves sur le site les trucs comme ça » (capture : ▶ dans des carrés, sur leur propre ligne, fiche « 13 juin 2025 ») | Cause : un onglet ouvert avant la v547 garde l'ancien `styles.css`, mais `credits-page.js` (chargé à la demande) arrive à jour car GitHub Pages ignore `?v=` ; sans les règles `.tr2p/.tr2l`, boutons natifs encadrés. Sur une page rechargée, aucun cadre (vérifié en ligne). Corrigé en local : `credits-page.js` pose ses règles lui-même (`#cn-sur`). Tests verts. À publier après « oui ». |
| 2 | « Plutôt que Apparence, ce serait Réglages » : thème noir, rouge, blanc ou autre, sur tout le site ; lecture aléatoire « et plein de trucs » ; gardés dans le navigateur (cookies) | À maquetter d'abord, en partant du cadrage du 21/11 |
| 3 | Exporter ses réglages et favoris dans un fichier, pour les réimporter si on efface ses cookies | À maquetter avec 2 |
| 4 | Mac : passer d'une section à l'autre (Playlists, Albums…) saute parfois une section et cadre mal la page à l'arrivée | À diagnostiquer en lecture seule avant tout patch |

## Ce qui existe déjà (lu le 19/12)
- Cadrage validé le 21/11 (`CADRAGE_MIX_RADIO_REGLAGES_20261121.md`) : « Réglages en feuille », ouverte depuis le ⋯ du grand lecteur et par un lien discret en bas de la Bibliothèque ; une seule clé de stockage, défauts sûrs. Jamais construit côté visiteur.
- Thèmes déjà dans le site mais réservés à l'admin (`index.html`, `data-editor-theme`) : Blanc, Rouge fluo, Bleu fluo, Vert fluo, Orange fluo ; appliqués par `app.js` (data-theme + variables) et gardés en localStorage.
- Déjà gardés dans le navigateur : favoris et vues de la Bibliothèque (`infra-bib-*`), préférences Samples (`infra-samples*`), reprise de lecture.
- Ajout du 19/12 : INFRA veut aussi « Noir ». Réglages = thème, lecture aléatoire, etc. ; export / import d'un fichier (réglages + favoris).

## Notes
- Stockage : localStorage (déjà utilisé pour les favoris ?) plutôt que des cookies ; le fichier exporté = JSON lisible, rien n'est envoyé.
- Leçon possible : tout fichier chargé à la demande doit porter ses styles vitaux ou vérifier la version (BUILD) avant de s'afficher.
