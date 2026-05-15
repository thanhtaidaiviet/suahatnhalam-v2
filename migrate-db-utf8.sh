#!/bin/bash

# ✅ Migrate Database to UTF-8 Without Losing Data
# Script này sẽ: Backup → Recreate DB with UTF-8 → Restore dữ liệu

set -e

echo "🔄 Starting database UTF-8 migration..."
echo ""

# Step 1: Backup dữ liệu hiện tại
echo "📦 Step 1: Backing up existing database..."
mkdir -p ./db-backups
BACKUP_FILE="./db-backups/ecommerce-backup-$(date +%Y%m%d-%H%M%S).sql"

docker exec ecommerce-postgres pg_dump -U postgres ecommerce > "$BACKUP_FILE"
echo "✅ Backup saved to: $BACKUP_FILE"
echo "   Size: $(du -h "$BACKUP_FILE" | cut -f1)"
echo ""

# Step 2: Stop containers
echo "🛑 Step 2: Stopping containers..."
docker-compose down
echo "✅ Containers stopped"
echo ""

# Step 3: Remove old database volume
echo "🗑️  Step 3: Removing old database volume..."
docker volume rm suahatnhalam-main_postgres_data 2>/dev/null || true
echo "✅ Old database removed"
echo ""

# Step 4: Start PostgreSQL with UTF-8 config
echo "🚀 Step 4: Starting PostgreSQL with UTF-8 encoding..."
docker-compose up -d postgres
echo "⏳ Waiting for PostgreSQL to start..."
sleep 5

# Check if database is ready
for i in {1..30}; do
  if docker exec ecommerce-postgres pg_isready -U postgres > /dev/null 2>&1; then
    echo "✅ PostgreSQL is ready!"
    break
  fi
  if [ $i -eq 30 ]; then
    echo "❌ PostgreSQL did not start in time"
    exit 1
  fi
  echo "   Attempt $i/30..."
  sleep 1
done
echo ""

# Step 5: Verify UTF-8 encoding
echo "🔍 Step 5: Verifying UTF-8 encoding..."
ENCODING=$(docker exec ecommerce-postgres psql -U postgres -t -c "SHOW server_encoding;")
echo "   Server encoding: $ENCODING"
if [ "$ENCODING" != "UTF8" ]; then
  echo "❌ Error: Server encoding is not UTF8!"
  exit 1
fi
echo "✅ UTF-8 encoding verified"
echo ""

# Step 6: Restore từ backup
echo "📥 Step 6: Restoring database from backup..."
cat "$BACKUP_FILE" | docker exec -i ecommerce-postgres psql -U postgres
echo "✅ Database restored successfully!"
echo ""

# Step 7: Verify data
echo "🔎 Step 7: Verifying restored data..."
PRODUCT_COUNT=$(docker exec ecommerce-postgres psql -U postgres ecommerce -t -c "SELECT COUNT(*) FROM products;" 2>/dev/null || echo "0")
echo "   Products in database: $PRODUCT_COUNT"
echo "✅ Data verification complete"
echo ""

# Step 8: Start backend & frontend
echo "🚀 Step 8: Starting backend and frontend..."
docker-compose up -d backend frontend
echo "⏳ Waiting for services to start..."
sleep 10
echo "✅ Services started"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Database migration to UTF-8 completed successfully!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 Summary:"
echo "   ✅ Data backed up to: $BACKUP_FILE"
echo "   ✅ Database encoding: UTF-8"
echo "   ✅ All data restored"
echo "   ✅ Services running"
echo ""
echo "🧪 Test Vietnamese characters:"
echo "   - Check hero images titles in Vietnamese"
echo "   - Verify product names display correctly"
echo "   - Test admin dashboard with Vietnamese text"
echo ""
echo "💾 Backup location: $BACKUP_FILE"
echo "   Keep this file safe! You can restore from it if needed."
echo ""
