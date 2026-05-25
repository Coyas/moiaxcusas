#!/bin/sh
set -e

UPLOADS_DIR="${APP_UPLOAD_DIR:-/app/uploads}"
mkdir -p "$UPLOADS_DIR"

for f in /app/seed-images/*; do
  name=$(basename "$f")
  if [ ! -f "$UPLOADS_DIR/$name" ]; then
    cp "$f" "$UPLOADS_DIR/$name"
  fi
done

exec java -jar /app/app.jar
