#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <images.tar.gz> <db.dump> [env_file]"
  echo "Example: $0 docker-exports/suahatnhalam-images-linux-amd64-20260101-120000.tar.gz docker-exports/ecommerce-db-20260101-120000.dump .env"
  exit 1
fi

IMAGES_TAR_GZ="$1"
DB_DUMP="$2"
ENV_FILE="${3:-.env}"

if [[ ! -f "$IMAGES_TAR_GZ" ]]; then
  echo "Images archive not found: $IMAGES_TAR_GZ"
  exit 1
fi
if [[ ! -f "$DB_DUMP" ]]; then
  echo "DB dump not found: $DB_DUMP"
  exit 1
fi
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Env file not found: $ENV_FILE"
  echo "Tip: copy .env.server.example to $ENV_FILE and fill secrets."
  exit 1
fi

echo "==> Loading images from ${IMAGES_TAR_GZ}"
gzip -dc "$IMAGES_TAR_GZ" | docker load

echo "==> Starting postgres/redis (prod compose)"
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" up -d postgres redis

echo "==> Waiting for postgres to be ready"
POSTGRES_USER="$(grep -E '^POSTGRES_USER=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- || true)"
POSTGRES_DB="$(grep -E '^POSTGRES_DB=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- || true)"
POSTGRES_USER="${POSTGRES_USER:-postgres}"
POSTGRES_DB="${POSTGRES_DB:-ecommerce}"

until docker exec ecommerce-postgres pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; do
  sleep 1
done

echo "==> Restoring DB (this will overwrite existing objects)"
docker cp "$DB_DUMP" ecommerce-postgres:/tmp/ecommerce.dump
docker exec -t ecommerce-postgres pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists /tmp/ecommerce.dump

echo "==> Starting backend/frontend"
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" up -d backend frontend

echo
echo "Done. Check containers:"
echo "  docker ps"

