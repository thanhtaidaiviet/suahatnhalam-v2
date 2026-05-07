# Cloudflare CDN Integration Guide for Next.js 14 Ecommerce

## Overview
This guide provides step-by-step instructions to set up Cloudflare CDN for your Next.js ecommerce application. You have two options: **Cloudflare Images** (managed service) or **R2 + CDN** (object storage).

---

## Part 1: Choose Your Setup

### Option A: Cloudflare Images (Recommended for beginners)
- **Pros**: Automatic optimization, managed infrastructure, easy setup
- **Cons**: Higher per-image pricing, limited customization
- **Best for**: Small to medium catalogs (<100k images)

### Option B: R2 + CDN (Recommended for scale)
- **Pros**: Cost-effective, full control, better for enterprise
- **Cons**: More setup required
- **Best for**: Large catalogs, high-volume traffic

---

## Part 2: Cloudflare Images Setup (Option A)

### Step 1: Enable Cloudflare Images
1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Select your domain
3. Navigate to **Images > Web Analytics** (or find Images service)
4. Click **Enable Cloudflare Images**
5. Choose your plan (Free tier available for testing)

### Step 2: Upload Images
#### Via Cloudflare Dashboard:
1. Go to **Images** section
2. Click **Upload Images**
3. Select images and upload
4. Copy the CDN URL format

#### Via API (Recommended for production):
```bash
# Create an API token in Cloudflare Dashboard
# Permissions: "All zones" + "Cloudflare Images" write access

curl -X POST \
  https://api.cloudflare.com/client/v4/accounts/{account_id}/images/v1 \
  -H "Authorization: Bearer {api_token}" \
  -F "file=@/path/to/image.jpg" \
  -F "metadata={\"product_id\": \"12345\"}"
```

### Step 3: Get CDN URLs
- Format: `https://yourcdn.com/cdn-cgi/image/{options}/https://example.com/image.jpg`
- Custom domain setup available in Image settings

---

## Part 3: R2 + CDN Setup (Option B)

### Step 1: Create R2 Bucket
1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **R2 Object Storage**
3. Click **Create Bucket**
4. Name: `ecommerce-images` (or your preference)
5. Select region (leave default for automatic)
6. Create bucket

### Step 2: Configure Public Access
1. Go to R2 bucket settings
2. **CORS Rule** (if needed):
```json
[{
  "AllowedOrigins": ["https://yourdomain.com"],
  "AllowedMethods": ["GET", "HEAD"],
  "AllowedHeaders": ["*"],
  "MaxAgeSeconds": 86400
}]
```

3. **Bucket Details** → Copy:
   - Bucket name
   - Account ID (for API calls)

### Step 3: Generate R2 API Token
1. Go to **Account Settings** → **API Tokens**
2. Create token with R2 permissions:
   - **Permissions**: Object Read, Object Write
   - **Scope**: Specific bucket
   - **TTL**: 1 year (or as needed)
3. Save token securely (never commit to git)

### Step 4: Set Up Custom Domain (Optional)
1. Go to **Cloudflare Dashboard** → **DNS**
2. Create CNAME record:
   ```
   cdn.yourdomain.com CNAME yourbucket.youraccount.r2.cloudflarestorage.com
   ```
3. Create **Page Rule** (if needed):
   - URL: `cdn.yourdomain.com/*`
   - Forward to: R2 bucket URL

### Step 5: Enable CDN Caching
1. In **Cloudflare DNS** settings
2. Set cache rules for your R2 custom domain
3. Browser cache TTL: 1 year (for versioned images)
4. Edge cache TTL: 1 month

---

## Part 4: Environment Configuration

### Create `.env.local`:
```env
# Option A: Cloudflare Images
NEXT_PUBLIC_CDN_URL=https://yourcdn.com
NEXT_PUBLIC_CDN_TYPE=cloudflare-images

# Option B: R2 + CDN
NEXT_PUBLIC_CDN_URL=https://cdn.yourdomain.com
NEXT_PUBLIC_CDN_TYPE=r2
NEXT_PUBLIC_R2_BUCKET=ecommerce-images

# Cloudflare API (for backend image uploads)
CLOUDFLARE_API_TOKEN=your_api_token_here
CLOUDFLARE_ACCOUNT_ID=your_account_id_here
CLOUDFLARE_R2_BUCKET=ecommerce-images
```

### Create `.env.local.example` (safe to commit):
```env
# Option A: Cloudflare Images
NEXT_PUBLIC_CDN_URL=https://yourcdn.com
NEXT_PUBLIC_CDN_TYPE=cloudflare-images

# Option B: R2 + CDN
NEXT_PUBLIC_CDN_URL=https://cdn.yourdomain.com
NEXT_PUBLIC_CDN_TYPE=r2
NEXT_PUBLIC_R2_BUCKET=ecommerce-images

# Cloudflare API - Get from your Cloudflare dashboard
CLOUDFLARE_API_TOKEN=your_api_token_here
CLOUDFLARE_ACCOUNT_ID=your_account_id_here
CLOUDFLARE_R2_BUCKET=ecommerce-images
```

---

## Part 5: Next.js Configuration

See `next.config.js` for updated configuration.

### Key Settings:
```javascript
images: {
  remotePatterns: [
    // Cloudflare Images
    { protocol: 'https', hostname: '*.yourcdn.com' },
    { protocol: 'https', hostname: 'yourcdn.com' },
    
    // R2 Custom Domain
    { protocol: 'https', hostname: 'cdn.yourdomain.com' },
    
    // R2 Default URL
    { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
  ],
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
}
```

---

## Part 6: Image Organization Strategy

### Folder Structure in R2/Cloudflare Images:
```
ecommerce-images/
├── hero/
│   ├── hero-main-2024.webp
│   ├── hero-summer-sale-2024.webp
│   └── hero-banner-en.webp
├── products/
│   ├── electronics/
│   │   ├── laptop-premium-001.webp
│   │   ├── laptop-premium-001-thumb.webp
│   │   └── laptop-premium-001-alt.webp
│   ├── clothing/
│   │   └── ...
│   └── {category}/
│       ├── {product-slug}-001.webp
│       ├── {product-slug}-002.webp
│       └── {product-slug}-thumb.webp
├── categories/
│   ├── electronics-banner.webp
│   ├── clothing-banner.webp
│   └── ...
├── reviews/
│   ├── review-001-avatar.webp
│   └── ...
├── icons/
│   ├── check-mark.svg
│   ├── star.svg
│   └── ...
└── ui/
    ├── logo.svg
    ├── favicon.ico
    └── ...
```

### Naming Convention (SEO-Friendly):
```
Format: {type}-{product-name}-{variant}-{version}.{format}

Examples:
product-wireless-earbuds-black-001.webp
product-wireless-earbuds-black-thumb.webp
hero-summer-sale-2024-en.webp
category-electronics-banner.webp
review-avatar-user001.webp
icon-star-rating.svg
```

---

## Part 7: Backend Image Upload Integration

### API Endpoint for Image Upload to R2
Modify `/backend/src/api/upload/upload.controller.ts`:

```typescript
import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

@Controller('api/upload')
export class UploadController {
  private s3Client: S3Client;

  constructor() {
    this.s3Client = new S3Client({
      region: 'auto',
      credentials: {
        accessKeyId: process.env.CLOUDFLARE_API_TOKEN!,
        secretAccessKey: process.env.CLOUDFLARE_SECRET_KEY!,
      },
      endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    });
  }

  @Post('to-r2')
  @UseInterceptors(FileInterceptor('file'))
  async uploadToR2(@UploadedFile() file: Express.Multer.File) {
    const key = `products/${Date.now()}-${file.originalname}`;
    
    const command = new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET!,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);

    return {
      url: `${process.env.CDN_URL}/${key}`,
      key,
    };
  }
}
```

---

## Part 8: Performance Optimization

### Caching Strategy

#### Browser Cache (Client-side):
- Static assets (icons, logos): 1 year (365 days)
- Product images: 30 days (versioned)
- Hero/banner images: 7 days (frequently updated)

#### Edge Cache (Cloudflare):
- Static assets: 1 year
- Product images: 30 days
- Hero/banner: 1 day (minimum)

### Enable in Cloudflare Dashboard:
1. **Caching** → **Cache Rules**
2. Create rules:
```
URI Path = /products/* → Cache Level: Cache Everything, TTL: 30 days
URI Path = /hero/* → Cache Level: Cache Everything, TTL: 1 day
URI Path = /icons/* → Cache Level: Cache Everything, TTL: 1 year
```

### Automatic Optimization:
- ✅ Enable **Automatic HTTPS Rewrites**
- ✅ Enable **HTTP/2 Server Push** (for images)
- ✅ Enable **Brotli Compression**
- ✅ Enable **WebP/AVIF Optimization** (Cloudflare Images)

---

## Part 9: Image Optimization Best Practices

### Responsive Images with Next.js Image:
```typescript
// Use 'sizes' attribute for responsive loading
<Image
  src={url}
  alt="descriptive text for seo"
  width={400}
  height={300}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
  quality={80}
  priority={false}
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>
```

### Format Strategy:
1. **JPG/JPEG**: Photos, complex images (80-85% quality)
2. **WebP**: All images (75-80% quality, saves 25-35%)
3. **AVIF**: Modern browsers (70-75% quality, saves 50%+)
4. **SVG**: Icons, logos (unlimited quality)
5. **PNG**: When transparency needed

### Image Sizes Guide:
| Type | Width | Height | JPEG Quality | WebP |
|------|-------|--------|--------------|------|
| Hero | 1920 | 600 | 75% | Yes |
| Product (Main) | 800 | 800 | 80% | Yes |
| Product (Thumb) | 200 | 200 | 80% | Yes |
| Category Banner | 600 | 400 | 75% | Yes |
| Review Avatar | 64 | 64 | 85% | Yes |
| Icon | 24-48 | 24-48 | N/A | SVG |

---

## Part 10: Testing & Verification

### Check CDN Performance:
```bash
# Test image loading
curl -I https://cdn.yourdomain.com/products/laptop-001.webp

# Check cache headers
curl -i https://cdn.yourdomain.com/products/laptop-001.webp | grep -i cache
```

### Lighthouse Audit:
1. Run `npm run build && npm run start`
2. Open Chrome DevTools → Lighthouse
3. Run Performance audit
4. Check:
   - Image optimization score
   - Largest Contentful Paint (LCP)
   - Cumulative Layout Shift (CLS)

### Next.js Image Optimization Report:
```bash
cd frontend
npm run build

# Check optimized image summary
# Look for: "output" under next/image
```

---

## Part 11: Troubleshooting

### Images Not Loading
**Issue**: 403 Forbidden
- ✅ Check bucket CORS settings
- ✅ Verify API token permissions
- ✅ Check custom domain DNS

**Issue**: 404 Not Found
- ✅ Verify image path spelling
- ✅ Check R2 bucket prefix
- ✅ Test direct R2 URL

### Slow Loading
**Issue**: Images serve slowly
- ✅ Enable Cloudflare caching
- ✅ Use WebP/AVIF format
- ✅ Check image dimensions
- ✅ Verify quality setting (75-80%)

### Build Errors
**Issue**: "Cannot find module" or image domain errors
- ✅ Update `next.config.js` remotePatterns
- ✅ Restart Next.js dev server
- ✅ Clear `.next` build cache

---

## Monitoring & Analytics

### Cloudflare Dashboard Metrics:
1. **Images Analytics** → View requests, bandwidth, cache hit rate
2. **Performance** → RUM metrics, LCP, FCP
3. **Analytics** → Geographic distribution, device types

### Next.js App Router Analytics:
- Use `useReportWebVitals` in layout.tsx
- Send metrics to external service (Posthog, Vercel Analytics, etc.)

---

## Security Best Practices

### 1. Signed URLs (for private content):
```typescript
// Generate signed URL with 1-hour expiry
const signedUrl = generateSignedUrl(imageKey, 3600);
```

### 2. API Token Security:
- Store in `.env.local` (never in git)
- Use `.env.local.example` for documentation
- Rotate tokens regularly
- Use minimal permissions

### 3. Rate Limiting:
- Set up Cloudflare rate limiting rules
- Limit to 100 req/min per IP for /upload endpoints

### 4. Access Control:
- Configure bucket policy to allow only your domain
- Use signed URLs for sensitive content
- Enable WAF rules for image endpoints

---

## Migration from Local Images

### Step 1: Export Local Images
```bash
cd frontend/public/images
find . -type f \( -name "*.jpg" -o -name "*.png" -o -name "*.webp" \) > images_list.txt
```

### Step 2: Convert to WebP (Optional but recommended)
```bash
# Install cwebp tool
brew install webp

# Convert images
for img in *.{jpg,png}; do 
  cwebp -q 80 "$img" -o "${img%.*}.webp"
done
```

### Step 3: Batch Upload to R2
```bash
# Use rclone for easy upload
rclone copy ./images remote:ecommerce-images/
```

### Step 4: Update Image URLs
Replace local URLs:
```typescript
// Before
<Image src="/images/product-001.jpg" />

// After
<Image src="https://cdn.yourdomain.com/products/product-001.webp" />
```

---

## Conclusion

Your Next.js ecommerce site is now optimized with Cloudflare CDN! 

**Key Takeaways:**
- ✅ Images served globally from edge locations
- ✅ Automatic format conversion (WebP/AVIF)
- ✅ Browser caching for returning visitors
- ✅ Responsive images with Next.js Image component
- ✅ SEO-optimized with proper alt text and naming
- ✅ Measurable performance improvements

**Next Steps:**
1. Set up monitoring in Cloudflare dashboard
2. Track metrics with web vitals
3. Adjust cache TTLs based on usage patterns
4. Plan quarterly image optimization reviews

For questions, refer to:
- [Cloudflare Images Docs](https://developers.cloudflare.com/images/)
- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)

