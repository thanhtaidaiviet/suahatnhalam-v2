#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

EXPORT_DIR="${EXPORT_DIR:-docker-exports}"
TIMESTAMP="$(date +"%Y%m%d-%H%M%S")"

IMAGES_TAR_GZ="${EXPORT_DIR}/suahatnhalam-images-linux-amd64-${TIMESTAMP}.tar.gz"
DB_DUMP="${EXPORT_DIR}/ecommerce-db-${TIMESTAMP}.dump"

mkdir -p "$EXPORT_DIR"

echo "==> Building linux/amd64 images (backend, frontend)"
docker buildx build --platform linux/amd64 --provenance=false --sbom=false -t suahatnhalam-backend:amd64 --output=type=docker ./backend
docker buildx build --platform linux/amd64 --provenance=false --sbom=false -t suahatnhalam-frontend:amd64 --output=type=docker -f ./frontend/Dockerfile.prod ./frontend

echo "==> Pulling base images for linux/amd64 (postgres, redis)"
docker pull --platform linux/amd64 postgres:16-alpine
docker pull --platform linux/amd64 redis:7-alpine

echo "==> Exporting images to ${IMAGES_TAR_GZ}"
BACKEND_ID="$(docker image inspect --format '{{.Id}}' suahatnhalam-backend:amd64)"
FRONTEND_ID="$(docker image inspect --format '{{.Id}}' suahatnhalam-frontend:amd64)"
POSTGRES_ID="$(docker image inspect --format '{{.Id}}' postgres:16-alpine)"
REDIS_ID="$(docker image inspect --format '{{.Id}}' redis:7-alpine)"

docker save \
  "$BACKEND_ID" \
  "$FRONTEND_ID" \
  "$POSTGRES_ID" \
  "$REDIS_ID" \
  | gzip -c > "$IMAGES_TAR_GZ"

echo "==> Starting postgres (for dump)"
docker compose up -d postgres

echo "==> Waiting for postgres to be ready"
until docker exec ecommerce-postgres pg_isready -U postgres -d ecommerce >/dev/null 2>&1; do
  sleep 1
done

echo "==> Dumping database to ${DB_DUMP}"
docker exec -t ecommerce-postgres pg_dump -U postgres -d ecommerce -F c -f /tmp/ecommerce.dump
docker cp ecommerce-postgres:/tmp/ecommerce.dump "$DB_DUMP"

echo
echo "Done."
echo "- Images: ${IMAGES_TAR_GZ}"
echo "- DB dump: ${DB_DUMP}"
echo
echo "Copy BOTH files + docker-compose.prod.yml + .env to your server."

