# Schéma des données — INFRA.

Version des schémas : `infra-llm-index/1`, `infra-llm-morceau/1`. Un changement incompatible change le numéro.

## Index — `llm/index.json`

| Champ | Sens |
|---|---|
| `albums[]` | `slug`, `titre`, `page`, `pochette`, `date_de_sortie` (AAAA-MM-JJ), `genre`, `droits`, `morceaux[]` |
| `albums[].morceaux[]` | `n`, `titre`, `duree_s`, `fiche` (URL de la fiche), `samples` et `voix` (nombre) |
| `playlists[]`, `applications[]` | nom et page |
| `empreinte` | change quand le contenu des albums change |

## Fiche d'un morceau — `llm/morceaux/<album>/<NN>.json`

### `morceau` (faits)
Artiste, album, numéro, titre, durée, page, `date_de_sortie`, `genre` (NAFAS, genre créé par l'artiste), `genre_proche` (hip-hop), `label`, `regroupement`, `droits`.
Date de sortie = fin du dernier projet Ableton de l'album (règle validée par l'artiste).

### `faits` (extraits des projets Ableton, des crédits et des fichiers)
- `ableton_version`, `projet_debut`, `projet_derniere_session`, `tempo_projet_bpm`, `pistes` (audio, midi, retours).
- `instruments` : instruments qui jouent réellement.
- `plugins_actifs` : **seulement** les plugins allumés sur une piste qui joue (le racks et effets éteints, ou sur une
  piste muette ou vide, sont exclus : beaucoup de plugins viennent des templates sans être utilisés). Les outils
  d'affichage d'Ableton (Spectrum, Utility, racks) sont masqués.
- `voix_d_origine` : a cappella utilisées — titre, artiste, lien. Source : étiquettes du fichier, nom du fichier ou titre public de la vidéo.
- `samples` : œuvre samplée — titre, artiste, année, lien, `passage_original_s` [début, fin] dans l'original,
  `transposition_demi_tons`, `tempo_original_vers_morceau_bpm`.

### `mesures` (calculées sur le master AIFF, reproductibles)
- `niveau` : `lufs_integre` (LUFS), `lufs_momentane_max`, `lufs_court_terme_max`, `lra` (LU), `true_peak` (dBTP),
  `crete_echantillon` et `rms` (dBFS), `facteur_de_crete` et `plr` (dB). Méthode : EBU R128 / ITU-R BS.1770-4 (FFmpeg).
- `graves` : part d'énergie 20–40, 40–70, 70–120 Hz (%), rapport 40–70 / 70–120 (dB), régularité 40–70 Hz dans le temps (écart-type, dB), largeur sous 120 Hz (side/mid, dB).
- `spectre` : part et niveau relatif par bande (20–40 … 16 000–20 000 Hz), spectre en tiers d'octave, side/mid global et par bande.
- `stereo` : corrélation gauche/droite globale et par bande (−1 à +1).
- `lufs_court_terme_par_seconde` : courbe de loudness (une valeur par seconde).
- `unites`, `methodes` : détail de chaque calcul. `source.sha256` : empreinte du fichier analysé.

### `estimations` (algorithmes : peuvent se tromper)
- `tempo` (BPM, confiance 0–1, lectures moitié/double, accord avec le tempo du projet), `tonalite` (estimation et confiance),
  `attaques` (par seconde, zone grave 40–150 Hz, zone de claquement 1,5–5 kHz : des zones de fréquences, pas des instruments),
  `structure` (sections estimées par ressemblance, étiquettes A, B, C…).
- `comparaisons_sample_morceau` : le passage samplé, rejoué comme dans Ableton (étirement, transposition), recalé sur
  le master et comparé sur deux fenêtres (entrée du sample, passage le plus fort). `ecart_egalise_par_bande_db` =
  morceau − sample après un gain unique qui égalise la loudness (aucune compression ajoutée). `lecture` : interprétation
  prudente (pistes qui jouent, plugins actifs, sample doublé sur la piste 808).

### `limites`
Écrites dans chaque fiche. Un master stéréo ne permet pas d'isoler un instrument sans séparation de sources ;
aucune séparation n'est faite ici.
