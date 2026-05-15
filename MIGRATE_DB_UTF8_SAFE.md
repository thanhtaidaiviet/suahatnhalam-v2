# 🛡️ Migrate Database to UTF-8 (Keep All Data)

## 📋 What This Does

This safe migration process:
1. ✅ **Backs up** all existing database data
2. ✅ **Removes** old database (volume only, not data!)
3. ✅ **Creates** new PostgreSQL with UTF-8 encoding
4. ✅ **Restores** all data from backup
5. ✅ **Starts** all services (backend, frontend)

**No data loss!** Everything is backed up before any changes.

---

## 🚀 How to Run (Windows/PowerShell)

### Option 1: Automatic Script (Recommended)
```powershell
# Open PowerShell in project root
cd C:\Users\Admin\Downloads\suahatnhalam-main

# Run the migration script
.\migrate-db-utf8.ps1
```

The script will:
- Backup database to `.\db-backups\ecommerce-backup-YYYYMMDD-HHMMSS.sql`
- Show progress for each step
- Verify UTF-8 encoding was applied
- Restore all data
- Start services automatically

---

## 📊 Step-by-Step What Happens

```
1️⃣  BACKUP DATABASE
    📦 pg_dump ecommerce → ecommerce-backup-20260508-143022.sql
    
2️⃣  STOP CONTAINERS
    🛑 docker-compose down
    
3️⃣  REMOVE OLD VOLUME
    🗑️  docker volume rm postgres_data
    💾 Data is safe in backup file!
    
4️⃣  START POSTGRESQL (with UTF-8)
    🚀 docker-compose up -d postgres
    🔍 POSTGRES_INITDB_ARGS: "-c client_encoding=UTF8 -c server_encoding=UTF8"
    ✅ Database initialized with UTF-8 encoding
    
5️⃣  VERIFY UTF-8
    🔎 SHOW server_encoding; → UTF8 ✅
    
6️⃣  RESTORE DATA
    📥 cat backup.sql | psql → Restore all data
    ✅ All products, users, orders restored
    
7️⃣  START SERVICES
    🚀 docker-compose up -d backend frontend
    
8️⃣  DONE!
    ✨ Database ready with UTF-8 support
    💾 Backup saved for safety
```

---

## ⚠️ Important Notes

### Before Running
- ✅ Ensure backend was successfully built: `docker images | grep ecommerce-backend`
- ✅ Ensure frontend was successfully built: `docker images | grep ecommerce-frontend`
- ✅ Have at least 500MB free disk space
- ✅ Internet connection (to pull images if needed)

### During Script
- ⏳ Takes **2-10 minutes** depending on database size
- 📊 Can see logs with: `docker-compose logs -f postgres`
- 🔴 Don't interrupt while running!

### After Script
- ✅ Access at: `http://localhost:3000` (or your server IP)
- ✅ Backend at: `http://localhost:3001`
- ✅ Test Vietnamese text display

---

## 🧪 Verify It Worked

### 1. Check PostgreSQL Encoding
```powershell
docker exec ecommerce-postgres psql -U postgres ecommerce -c "SHOW server_encoding;"
```
**Expected output:** `UTF8`

### 2. Check Data Count
```powershell
docker exec ecommerce-postgres psql -U postgres ecommerce -c "SELECT COUNT(*) FROM products;"
```
**Should show:** Your product count (not empty!)

### 3. Test Vietnamese Text
- Visit `/admin` and check product names
- Check hero section titles
- Look for Vietnamese characters (á, é, í, ó, ú, ă, ê, ô, ơ, ư, etc.)

### 4. Check Logs
```powershell
docker-compose logs backend | head -20
```
**Should show:** No character encoding errors

---

## 💾 Backup Location

The backup file is saved here:
```
./db-backups/ecommerce-backup-YYYYMMDD-HHMMSS.sql
```

**Keep it safe!** You can restore from it if needed:
```powershell
# If something goes wrong, restore the backup
cat ./db-backups/ecommerce-backup-20260508-143022.sql | `
  docker exec -i ecommerce-postgres psql -U postgres
```

---

## 🐛 Troubleshooting

### Script Fails at "Backing up database"
```powershell
# Check if PostgreSQL is running
docker ps | grep postgres

# If not running, start it first
docker-compose up -d postgres
```

### Script Hangs at "Waiting for PostgreSQL"
```powershell
# Check PostgreSQL logs
docker logs ecommerce-postgres

# If stuck, kill and restart
docker-compose down
docker volume rm suahatnhalam-main_postgres_data
docker-compose up -d postgres
```

### Data Not Restored
```powershell
# Check backup file exists
ls -la ./db-backups/

# Try manual restore
$backup = Get-ChildItem ./db-backups/*.sql | Sort-Object LastWriteTime | Select-Object -Last 1
Get-Content $backup.FullName | docker exec -i ecommerce-postgres psql -U postgres
```

### UTF-8 Still Not Applied
```powershell
# Verify encoding (should be UTF8, not utf8mb4)
docker exec ecommerce-postgres psql -U postgres ecommerce -c "SELECT datname, pg_encoding_to_char(encoding) FROM pg_database WHERE datname='ecommerce';"

# If still wrong, the database needs manual recreation
docker volume rm suahatnhalam-main_postgres_data
docker-compose up -d postgres
```

---

## 📋 Checklist After Migration

- [ ] Script completed without errors
- [ ] Backup file created: `./db-backups/ecommerce-backup-*.sql`
- [ ] PostgreSQL encoding is UTF8 (verified above)
- [ ] Data count matches (products restored)
- [ ] Services running: `docker ps` shows 5 containers
- [ ] Can access frontend at `http://localhost:3000`
- [ ] Can access backend at `http://localhost:3001`
- [ ] Vietnamese text displays correctly
- [ ] Admin dashboard works
- [ ] No character encoding errors in logs

---

## ✨ Success!

After successful migration:
- ✅ Database uses UTF-8 encoding
- ✅ All data is preserved
- ✅ Vietnamese characters display properly
- ✅ Fonts render correctly
- ✅ Admin dashboard works with Vietnamese text
- ✅ Backup available for safety

---

## 🆘 Need Help?

If script fails, check:
1. Docker is running: `docker ps`
2. All containers can start: `docker-compose config`
3. Backup file was created: `ls ./db-backups/`
4. Disk space available: `disk usage`

**Or run manually:**
```powershell
# Step 1: Backup
docker exec ecommerce-postgres pg_dump -U postgres ecommerce > backup.sql

# Step 2: Stop & remove volume
docker-compose down
docker volume rm suahatnhalam-main_postgres_data

# Step 3: Start with new config
docker-compose up -d postgres
Start-Sleep 10

# Step 4: Restore
Get-Content backup.sql | docker exec -i ecommerce-postgres psql -U postgres

# Step 5: Start services
docker-compose up -d backend frontend
```

---

**Created:** May 8, 2026  
**Status:** ✅ Safe to run - Preserves all data
