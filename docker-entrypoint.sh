#!/bin/sh
# Runs before the server starts, while nothing has the database open.
set -e
data="${NUTRIGOAL_DATA_DIR:-/data}"
mkdir -p "$data"

# Restore: a database copied to $data/restore.db replaces the current one, which is kept as replaced-<time>.db.
if [ -f "$data/restore.db" ]; then
  stamp=$(date -u +%Y%m%dT%H%M%SZ)
  for end in "" -wal -shm; do
    if [ -f "$data/nutrigoal.db$end" ]; then mv "$data/nutrigoal.db$end" "$data/replaced-$stamp.db$end"; fi
  done
  mv "$data/restore.db" "$data/nutrigoal.db"
  echo "[restore] database restored; the previous one is replaced-$stamp.db"
fi

# Hosted volumes, and files uploaded to them, belong to root. Give them to the "node" user, then run as that user.
if [ "$(id -u)" = "0" ]; then
  chown -R node:node "$data"
  exec setpriv --reuid=node --regid=node --init-groups "$@"
fi
exec "$@"
