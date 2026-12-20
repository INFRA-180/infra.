// Point d'entrée de app.js (chantier JavaScript, étape 4a — INFRA, 10/11/2026).
// Même ordre que les 21 balises <script defer> d'avant. Chaque fichier est isolé par
// tools/build/vite.config.js : s'il plante au démarrage, les suivants s'exécutent quand même.
// À l'étape 4b, ces fichiers deviennent des modules rangés par sujet.
import "../../src/js/covers.js";
import "../../src/js/favorites.js";
import "../../src/js/favorites-ui.js";
import "../../src/js/audio-visualizer.js";
import "../../src/js/transport-ui.js";
import "../../src/js/now-playing.js";
import "../../src/js/album-player-ui.js";
import "../../src/js/spa-renderer.js";
import "../../src/js/audio-radio.js";
import "../../src/js/media-session.js";
import "../../src/js/audio-prefetch.js";
import "../../src/js/spa-router.js";
import "../../src/js/catalog-fallback.js";
import "../../src/js/catalog-loader.js";
import "../../src/js/audio-telemetry.js";
import "../../src/js/downloads.js";
import "../../src/js/home-catalog.js";
import "../../src/js/audio-core.js";
import "../../src/js/pwa-install.js";
import "../../src/js/share-qr.js";
import "../../src/js/track-actions.js"; // menu discret d'un morceau (19/11/2026)
import "../../src/js/sections-cadre.js"; // sections Samples et Crédits (maquette monde-outils, 20/12/2026)
import "../../src/js/album-verso.js"; // la pochette qu'on retourne et son dos (20/12/2026)
import "../../src/js/descente.js"; // la page descend sous le logo quand on entre dans une section (20/12/2026)
import "../../src/js/scripts.js";
