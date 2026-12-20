#!/bin/zsh
# Maquette = une copie complète du site (git worktree), servie sur le Mac.
# INFRA s'y promène dans tout le site avec la nouveauté dedans.
# Si c'est validé, la copie EST le code : on la fusionne, on ne refait rien.
#
#   tools/maquette.sh nouvelle <nom>   crée la copie (branche maquette-<nom>)
#   tools/maquette.sh lancer <nom>     sert la copie sur 127.0.0.1 (laisser tourner)
#   tools/maquette.sh liste            copies et adresses
#   tools/maquette.sh jeter <nom>      retire la copie (refuse s'il reste des changements)
#
# 127.0.0.1 en http : pas de service worker (rien de figé), statistiques
# refusées par le Worker (origine non autorisée). Le son vient de Cloudflare
# et ne part qu'au clic.
set -euo pipefail

SITE="$(cd "$(dirname "$0")/.." && pwd)"
COPIES="$SITE/.claude/worktrees"
action="${1:-liste}"
nom="${2:-}"

port_de() { # port stable par nom, entre 8800 et 8899
  echo $(( 8800 + $(printf '%s' "$1" | cksum | cut -d' ' -f1) % 100 ))
}

besoin_nom() {
  [[ "$nom" =~ ^[a-z0-9-]+$ ]] || { echo "Nom attendu : lettres minuscules, chiffres, tirets."; exit 1; }
}

case "$action" in
  nouvelle)
    besoin_nom
    dossier="$COPIES/maquette-$nom"
    [[ -e "$dossier" ]] && { echo "Existe déjà : $dossier"; exit 1; }
    mkdir -p "$COPIES"
    git -C "$SITE" worktree add -q -b "maquette-$nom" "$dossier" codex/beta-site
    [[ -d "$SITE/node_modules" ]] && ln -s "$SITE/node_modules" "$dossier/node_modules"
    echo "Copie : $dossier"
    echo "Adresse : http://127.0.0.1:$(port_de "$nom")/"
    echo "Lancer : tools/maquette.sh lancer $nom"
    ;;
  lancer)
    besoin_nom
    dossier="$COPIES/maquette-$nom"
    [[ -d "$dossier/public" ]] || { echo "Pas de copie : $dossier"; exit 1; }
    port="$(port_de "$nom")"
    echo "Maquette $nom : http://127.0.0.1:$port/"
    # Sans cache (INFRA 20/12/2026) : sinon le navigateur garde l'ancienne version et un patch ne se voit pas.
    exec python3 -I -c 'import sys, http.server, functools
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0"); super().end_headers()
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), functools.partial(H, directory=sys.argv[2])).serve_forever()' "$port" "$dossier/public"
    ;;
  liste)
    git -C "$SITE" worktree list | grep "maquette-" | while read -r chemin _ branche; do
      n="${chemin##*/maquette-}"
      echo "$n  http://127.0.0.1:$(port_de "$n")/  $branche"
    done || echo "Aucune copie-maquette."
    ;;
  jeter)
    besoin_nom
    dossier="$COPIES/maquette-$nom"
    rm -f "$dossier/node_modules"
    git -C "$SITE" worktree remove "$dossier"
    echo "Copie retirée. Branche maquette-$nom gardée (git branch -d pour l'effacer)."
    ;;
  *)
    sed -n '2,9p' "$0"; exit 1 ;;
esac
