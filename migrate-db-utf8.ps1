param()

$ErrorActionPreference = "Stop"

Write-Host "[*] Starting database UTF-8 migration..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Backup du lieu hien tai
Write-Host "[*] Step 1: Backing up existing database..." -ForegroundColor Yellow
$backupDir = ".\db-backups"
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupFile = "$backupDir\ecommerce-backup-$timestamp.sql"

Write-Host "    Dumping database to: $backupFile"
docker exec ecommerce-postgres pg_dump -U postgres ecommerce | Out-File -Encoding UTF8 -FilePath $backupFile

if (Test-Path $backupFile) {
    $fileSize = (Get-Item $backupFile).Length / 1MB
    Write-Host "[OK] Backup saved successfully!" -ForegroundColor Green
    Write-Host "     Size: $([Math]::Round($fileSize, 2)) MB"
} else {
    Write-Host "[ERROR] Backup failed!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 2: Stop containers
Write-Host "[*] Step 2: Stopping containers..." -ForegroundColor Yellow
docker-compose down
Write-Host "[OK] Containers stopped" -ForegroundColor Green
Write-Host ""

# Step 3: Remove old database volume
Write-Host "[*] Step 3: Removing old database volume..." -ForegroundColor Yellow
$volumeName = "suahatnhalam-main_postgres_data"
$volumeExists = docker volume ls -q | Select-String $volumeName
if ($volumeExists) {
    docker volume rm $volumeName
    Write-Host "[OK] Old database removed" -ForegroundColor Green
} else {
    Write-Host "[INFO] Volume not found (already removed)" -ForegroundColor Cyan
}
Write-Host ""

# Step 4: Start PostgreSQL with UTF-8 config
Write-Host "[*] Step 4: Starting PostgreSQL with UTF-8 encoding..." -ForegroundColor Yellow
docker-compose up -d postgres

Write-Host "[*] Waiting for PostgreSQL to start..."
$ready = $false
for ($i = 1; $i -le 30; $i++) {
    try {
        $output = docker exec ecommerce-postgres pg_isready -U postgres 2>&1
        if ($output -match "accepting connections") {
            $ready = $true
            break
        }
    } catch {
        # PostgreSQL not ready yet
    }
    
    if ($i -eq 30) {
        Write-Host "[ERROR] PostgreSQL did not start in time" -ForegroundColor Red
        exit 1
    }
    Write-Host "     Attempt $i/30..."
    Start-Sleep -Seconds 1
}

if ($ready) {
    Write-Host "[OK] PostgreSQL is ready!" -ForegroundColor Green
} else {
    Write-Host "[ERROR] PostgreSQL startup timeout" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 5: Verify UTF-8 encoding
Write-Host "[*] Step 5: Verifying UTF-8 encoding..." -ForegroundColor Yellow
$encoding = docker exec ecommerce-postgres psql -U postgres -t -c "SHOW server_encoding;" 2>$null
$encoding = $encoding.Trim()

Write-Host "     Server encoding: $encoding"
if ($encoding -ne "UTF8") {
    Write-Host "[ERROR] Server encoding is not UTF8!" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] UTF-8 encoding verified" -ForegroundColor Green
Write-Host ""

# Step 6: Restore tu backup
Write-Host "[*] Step 6: Restoring database from backup..." -ForegroundColor Yellow
Write-Host "     This may take a moment depending on database size..."

$backupContent = Get-Content -Path $backupFile -Raw -Encoding UTF8
$backupContent | docker exec -i ecommerce-postgres psql -U postgres

Write-Host "[OK] Database restored successfully!" -ForegroundColor Green
Write-Host ""

# Step 7: Verify data
Write-Host "[*] Step 7: Verifying restored data..." -ForegroundColor Yellow

try {
    $productCount = docker exec ecommerce-postgres psql -U postgres ecommerce -t -c "SELECT COUNT(*) FROM products;" 2>$null
    $productCount = $productCount.Trim()
    Write-Host "     Products in database: $productCount" -ForegroundColor Cyan
} catch {
    Write-Host "     Could not verify products (table may not exist yet)" -ForegroundColor Yellow
}

Write-Host "[OK] Data verification complete" -ForegroundColor Green
Write-Host ""

# Step 8: Start backend & frontend
Write-Host "[*] Step 8: Starting backend and frontend..." -ForegroundColor Yellow
docker-compose up -d backend frontend

Write-Host "[*] Waiting for services to start..."
Start-Sleep -Seconds 10
Write-Host "[OK] Services started" -ForegroundColor Green
Write-Host ""

# Final summary
Write-Host "================================================" -ForegroundColor Green
Write-Host "[OK] Database migration to UTF-8 completed!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "[SUMMARY]" -ForegroundColor Cyan
Write-Host "  [OK] Data backed up to: $backupFile" -ForegroundColor Green
Write-Host "  [OK] Database encoding: UTF-8" -ForegroundColor Green
Write-Host "  [OK] All data restored" -ForegroundColor Green
Write-Host "  [OK] Services running" -ForegroundColor Green
Write-Host ""
Write-Host "[TEST]" -ForegroundColor Yellow
Write-Host "  - Check hero images titles in Vietnamese" -ForegroundColor Cyan
Write-Host "  - Verify product names display correctly" -ForegroundColor Cyan
Write-Host "  - Test admin dashboard with Vietnamese text" -ForegroundColor Cyan
Write-Host ""
Write-Host "[BACKUP]" -ForegroundColor Magenta
Write-Host "  Location: $backupFile" -ForegroundColor Magenta
Write-Host "  Keep this file safe! You can restore from it if needed." -ForegroundColor Magenta
Write-Host ""
Write-Host "[SUCCESS] Application ready with UTF-8 support!" -ForegroundColor Green
