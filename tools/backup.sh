#!/usr/bin/env bash
# Backup της προόδου στο VPS: progress.json (μαθήματα), state.json (συγχρονισμός:
# διάβασμα, σειρά ημερών, κουίζ, οδηγοί, επανάληψη) και .rn-api-key (μόνο το hash του κλειδιού).
#
# Χρήση:
#   bash tools/backup.sh               # καθημερινό backup (από cron)
#   bash tools/backup.sh pre-deploy    # backup πριν από deploy (μπαίνει στο όνομα του αρχείου)
#   bash tools/backup.sh list          # τα διαθέσιμα backup
#
# Ρυθμίσεις (μεταβλητές περιβάλλοντος, με αυτές τις προεπιλογές):
#   RN_SHARED        φάκελος με τα αρχεία προόδου      /var/www/rn-learning/shared
#   RN_BACKUP_DIR    πού μπαίνουν τα backup             /var/backups/rn-learning
#   RN_BACKUP_DAYS   πόσες μέρες κρατιούνται            30
#   RN_BACKUP_MIN    ελάχιστος αριθμός που μένει πάντα  7
#
# Τα backup μπαίνουν ΕΞΩ από το shared/, ώστε να γλιτώσουν ακόμα κι αν σβηστεί ο ίδιος ο φάκελος.
# Οδηγίες επαναφοράς: DEPLOY.md, «Backup και επαναφορά».
set -euo pipefail

SHARED="${RN_SHARED:-/var/www/rn-learning/shared}"
DEST="${RN_BACKUP_DIR:-/var/backups/rn-learning}"
DAYS="${RN_BACKUP_DAYS:-30}"
MIN="${RN_BACKUP_MIN:-7}"
TAG="${1:-daily}"
FILES=(progress.json state.json .rn-api-key)

log() { printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }

if [ "$TAG" = "list" ]; then
  ls -1t "$DEST"/rn-learning-*.tar.gz 2>/dev/null || echo "Δεν υπάρχουν backup στο $DEST"
  exit 0
fi
case "$TAG" in
  daily|pre-deploy|manual) ;;
  *) echo "Άγνωστη επιλογή: $TAG (daily, pre-deploy, manual, list)" >&2; exit 2 ;;
esac

[ -d "$SHARED" ] || { log "ΣΦΑΛΜΑ: δεν υπάρχει ο φάκελος $SHARED"; exit 1; }
umask 077
mkdir -p "$DEST"
chmod 700 "$DEST"

# Αντιγραφή σε προσωρινό φάκελο. Το state.json το γράφει η PHP με flock:
# παίρνουμε κι εμείς κλείδωμα ώστε να μην αντιγραφεί μισογραμμένο.
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
found=0
for f in "${FILES[@]}"; do
  src="$SHARED/$f"
  [ -f "$src" ] || continue
  if command -v flock >/dev/null 2>&1; then
    flock -s "$src" cp -p "$src" "$work/$f"
  else
    cp -p "$src" "$work/$f"
  fi
  # Προειδοποίηση αν ένα JSON είναι χαλασμένο (το backup γίνεται ούτως ή άλλως)
  case "$f" in
    *.json)
      if command -v node >/dev/null 2>&1 && ! node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$work/$f" 2>/dev/null; then
        log "ΠΡΟΣΟΧΗ: το $f δεν είναι έγκυρο JSON"
      fi
      ;;
  esac
  found=$((found + 1))
done

if [ "$found" -eq 0 ]; then
  log "Τίποτα για backup στο $SHARED (δεν υπάρχει ακόμα κανένα από: ${FILES[*]})"
  exit 0
fi

name="rn-learning-$(date '+%Y-%m-%d_%H%M%S')-$TAG.tar.gz"
tar -czf "$DEST/$name" -C "$work" .
chmod 600 "$DEST/$name"
log "Backup: $DEST/$name ($found αρχεία, $(du -h "$DEST/$name" | cut -f1))"

# Διατήρηση: σβήνει όσα είναι παλιότερα από DAYS μέρες, αλλά κρατά πάντα τα MIN πιο πρόσφατα.
mapfile -t all < <(ls -1t "$DEST"/rn-learning-*.tar.gz 2>/dev/null)
removed=0
for ((i = MIN; i < ${#all[@]}; i++)); do
  if [ -n "$(find "${all[$i]}" -mtime +"$DAYS" 2>/dev/null)" ]; then
    rm -f -- "${all[$i]}"
    removed=$((removed + 1))
  fi
done
[ "$removed" -gt 0 ] && log "Σβήστηκαν $removed backup παλιότερα από $DAYS μέρες"
exit 0
