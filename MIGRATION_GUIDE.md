# Cloudflare CDN - Image Migration Guide

## Overview
This guide helps you migrate existing images from local storage to Cloudflare R2 CDN.

---

## Phase 1: Preparation

### Step 1: Audit Current Images
```bash
# Find all image files
find frontend/public -type f \( -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" -o -name "*.webp" -o -name "*.gif" -o -name "*.svg" \) | tee image_list.txt

# Count images by type
find frontend/public -type f -name "*.jpg" | wc -l
find frontend/public -type f -name "*.png" | wc -l
find frontend/public -type f -name "*.svg" | wc -l

# Calculate total size
du -sh frontend/public
```

### Step 2: Organize Images
```
Group images by:
- Type (products, hero, categories, icons, avatars, etc.)
- Size (large, medium, small)
- Update frequency (static, seasonal, frequently updated)

E.g.:
Static Images:       Logo, icons, badges
Seasonal:            Hero banners, promotions
Frequently Updated:  Product images, user content
```

---

## Phase 2: Convert Images

### Step 1: Batch Convert to WebP (Optional but Recommended)

#### Using cwebp (recommended):
```bash
# Install cwebp
brew install webp  # macOS
apt-get install webp  # Linux
choco install webp  # Windows

# Convert single image
cwebp -q 80 image.jpg -o image.webp

# Batch convert
for img in *.{jpg,png}; do 
  [ -f "$img" ] && cwebp -q 80 "$img" -o "${img%.*}.webp"
done

# Convert directory
for img in frontend/public/images/**/*.{jpg,png}; do
  [ -f "$img" ] && cwebp -q 80 "$img" -o "${img%.*}.webp"
done
```

#### Quality Settings:
- 85-90: High quality (large file)
- 80-85: Balanced (recommended)
- 75: Smaller files (slight quality loss)
- 70: Small files (noticeable loss)

#### Verify Conversion:
```bash
# Check file sizes before/after
ls -lh image.jpg image.webp

# Compare quality (optional)
# Use image viewer to compare visually
```

### Step 2: Rename Images (SEO-Friendly)

Current: `image1.jpg`, `prod-1.jpg`
Target: `product-laptop-001.webp`, `hero-summer-2024-en.webp`

```bash
# Script to rename files
#!/bin/bash
cd frontend/public/images/products

counter=1
for file in *.webp; do
  product_name="laptop"  # Extract from original filename
  new_name="product-${product_name}-$(printf '%03d' $counter).webp"
  mv "$file" "$new_name"
  ((counter++))
done

# Verify renaming
ls -la
```

---

## Phase 3: Upload to R2

### Option A: Manual Upload (Small number of images)

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Go to **R2 → Browse Files**
3. Click **Upload**
4. Select images → Upload

### Option B: Batch Upload with rclone (Recommended)

#### Install rclone:
```bash
# macOS
brew install rclone

# Linux
sudo apt-get install rclone

# Windows
choco install rclone
```

#### Configure rclone:
```bash
rclone config

# When prompted:
# - Name: cloudflare-r2
# - Provider: S3
# - Access Key: {Your access key}
# - Secret Key: {Your secret key}
# - Region: auto (for Cloudflare)
# - Endpoint: https://{account-id}.r2.cloudflarestorage.com
# - Storage Class: Standard
```

#### Upload images:
```bash
# Sync entire directory
rclone sync frontend/public/images remote:ecommerce-images/

# Dry-run first (see what will be uploaded)
rclone sync --dry-run frontend/public/images remote:ecommerce-images/

# Show progress
rclone sync -v --progress frontend/public/images remote:ecommerce-images/

# Specific folders
rclone sync frontend/public/images/products remote:ecommerce-images/products/
```

### Option C: API Upload (Programmatic)

```bash
#!/bin/bash
# Upload images via API

ACCOUNT_ID="your_account_id"
ACCESS_KEY="your_access_key"
SECRET_KEY="your_secret_key"
BUCKET="ecommerce-images"

upload_file() {
  local file=$1
  local key=$2
  
  # Sign request
  DATE=$(date -u +"%Y%m%dT%H%M%SZ")
  
  # Upload with curl
  curl -X PUT \
    "https://${ACCOUNT_ID}.r2.cloudflarestorage.com/${BUCKET}/${key}" \
    --data-binary "@${file}" \
    -H "Authorization: AWS4-HMAC-SHA256 ..." \
    -H "x-amz-date: ${DATE}"
}

# Upload all images
for img in frontend/public/images/**/*; do
  upload_file "$img" "$(basename $img)"
done
```

---

## Phase 4: Update Image URLs in Code

### Step 1: Identify Image References

```bash
# Find all image imports/references
grep -r "\/images\/" frontend/src --include="*.tsx" --include="*.ts" | head -20

# Find Next.js Image components
grep -r "src=\"/images" frontend/src --include="*.tsx"

# Find CSS background images
grep -r "url(.*\/images" frontend --include="*.css"
```

### Step 2: Create URL Mapping

Create a file mapping old → new URLs:
```typescript
// lib/utils/image-url-map.ts

export const imageUrlMap: Record<string, string> = {
  // Old URL → New CDN URL
  '/images/logo.svg': 'https://cdn.yourdomain.com/icons/logo.svg',
  '/images/products/laptop.jpg': 'https://cdn.yourdomain.com/products/product-laptop-001.webp',
  '/images/hero/banner.jpg': 'https://cdn.yourdomain.com/hero/hero-summer-2024.webp',
  // ... more mappings
};

export const getCdnImageUrl = (localPath: string): string => {
  return imageUrlMap[localPath] || localPath; // fallback to original if not found
};
```

### Step 3: Update Components

#### Before:
```typescript
import Image from 'next/image';

<Image src="/images/product-001.jpg" alt="Product" width={400} height={400} />
```

#### After:
```typescript
import CdnImage from '@/components/common/CdnImage';

<CdnImage
  src="product-laptop-001.webp"
  alt="Premium laptop computer"
  type="product"
  width={400}
  height={400}
  quality={80}
/>
```

### Step 4: Update Local URLs to CDN URLs

```bash
# Global find and replace in VS Code
# Find: /images/
# Replace: (use CDN URL based on file type)
```

Or using script:
```bash
#!/bin/bash
# Replace image URLs in TypeScript files

for file in frontend/src/**/*.tsx; do
  # Example: replace /images/products/ with CDN URL
  sed -i 's|/images/products/|https://cdn.yourdomain.com/products/|g' "$file"
  sed -i 's|/images/hero/|https://cdn.yourdomain.com/hero/|g' "$file"
  sed -i 's|/images/icons/|https://cdn.yourdomain.com/icons/|g' "$file"
done

echo "URLs updated!"
```

---

## Phase 5: Verify Migration

### Step 1: Test Image Loading

```bash
# Check if CDN URLs are accessible
curl -I https://cdn.yourdomain.com/products/product-001.webp

# Should return 200 OK
# Check cache headers: cache-control, etag
```

### Step 2: Run Tests

```bash
# Frontend tests
cd frontend
npm run dev

# Visit pages and verify images load
# Check Network tab in DevTools
# Verify CDN URLs in requests
```

### Step 3: Validate Image Dimensions

```typescript
// Check images render correctly
npm run build

# Look for warnings about image dimensions
# Verify blur placeholders work
```

### Step 4: Performance Check

```bash
# Run Lighthouse
npm run build && npm run start

# Check in Chrome DevTools → Lighthouse
# Verify image optimization score
# Check LCP, FID, CLS metrics
```

---

## Phase 6: Cleanup

### Step 1: Remove Local Images (if desired)

**⚠️ Only after verifying all images load from CDN:**

```bash
# Backup first
tar -czf local_images_backup.tar.gz frontend/public/images/

# Remove local images (optional)
rm -rf frontend/public/images/*

# Keep backup in safe location
```

### Step 2: Update .gitignore

```bash
# If keeping local /images directory for reference
echo "frontend/public/images/old/*" >> .gitignore
```

### Step 3: Remove CDN URLs from Code (Optional)

If using URL mapping, you can now remove if all properly migrated.

---

## Rollback Plan

### If Issues During Migration

```bash
# Revert .env.local to use local images
NEXT_PUBLIC_CDN_URL=http://localhost:3001/images
NEXT_PUBLIC_CDN_TYPE=local

# Restore images
tar -xzf local_images_backup.tar.gz

# Revert code changes (git revert)
git revert HEAD

# Deploy changes
npm run build && npm run start
```

---

## Migration Timeline

| Phase | Duration | Actions |
|-------|----------|---------|
| Preparation | 1-2 hours | Audit, organize, plan |
| Conversion | 2-4 hours | Convert to WebP, rename |
| Upload | 1-2 hours | Batch upload to R2 |
| Code Updates | 2-4 hours | Update image URLs |
| Testing | 2-3 hours | Verify loading, performance |
| Cleanup | 30 min | Remove local images |
| **Total** | **9-16 hours** | Full migration |

---

## Common Issues

### Issue: Upload Failed - Access Denied
```
Solution:
1. Check API token permissions
2. Verify bucket name
3. Regenerate token
```

### Issue: Some Images Not Found
```
Solution:
1. Check file names match exactly
2. Verify case sensitivity
3. Check folder structure
```

### Issue: Images Load Slowly
```
Solution:
1. Enable Cloudflare cache
2. Verify image quality optimization
3. Check browser cache headers
```

### Issue: Image Dimensions Wrong
```
Solution:
1. Update width/height in CdnImage component
2. Verify proportions match
3. Check original image size
```

---

## Post-Migration Monitoring

### Week 1:
- Monitor error rates
- Check user feedback
- Verify analytics data

### Week 2-4:
- Analyze performance metrics
- Check cache hit rates
- Optimize further if needed

### Monthly:
- Review CDN usage
- Optimize large images
- Update old URLs

---

## Success Criteria

✅ All images loading from CDN
✅ Lighthouse score improved
✅ No console errors
✅ Cache working properly
✅ Performance metrics improved
✅ Zero broken image links
✅ Mobile performance optimized
✅ Team trained on new system

---

## Next Steps

1. Document new image upload process for team
2. Set up automated image optimization pipeline
3. Implement monitoring/alerts
4. Plan quarterly optimization reviews
5. Train team on best practices

