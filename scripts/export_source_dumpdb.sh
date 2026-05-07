#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

EXPORT_DIR="${EXPORT_DIR:-docker-exports}"
TIMESTAMP="$(date +"%Y%m%d-%H%M%S")"

SRC_TAR_GZ="${EXPORT_DIR}/suahatnhalam-src-${TIMESTAMP}.tar.gz"
DB_DUMP="${EXPORT_DIR}/ecommerce-db-${TIMESTAMP}.dump"

mkdir -p "$EXPORT_DIR"

echo "==> Starting postgres (for dump)"
docker compose up -d postgres

echo "==> Waiting for postgres to be ready"
until docker exec ecommerce-postgres pg_isready -U postgres -d ecommerce >/dev/null 2>&1; do
  sleep 1
done

echo "==> Dumping database to ${DB_DUMP}"
docker exec -t ecommerce-postgres pg_dump -U postgres -d ecommerce -F c -f /tmp/ecommerce.dump
docker cp ecommerce-postgres:/tmp/ecommerce.dump "$DB_DUMP"

echo "==> Creating source bundle ${SRC_TAR_GZ}"
tar --exclude='./.git' \
    --exclude='./docker-exports' \
    --exclude='./**/node_modules' \
    --exclude='./frontend/.next' \
    --exclude='./backend/dist' \
    -czf "$SRC_TAR_GZ" .

echo
echo "Done."
echo "- Source bundle: ${SRC_TAR_GZ}"
echo "- DB dump: ${DB_DUMP}"
echo
echo "On the server: untar source, copy .env, then docker compose -f docker-compose.prod.yml up -d --build"

