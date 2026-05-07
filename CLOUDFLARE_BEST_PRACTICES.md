# Cloudflare CDN - Best Practices Guide

## Performance Optimization

### 1. Image Format Strategy

#### Format Selection by Use Case:

| Use Case | Format | Quality | Benefits |
|----------|--------|---------|----------|
| Photos/Complex | WebP | 75-80% | 25-35% smaller than JPEG |
| Modern Browsers | AVIF | 70-75% | 50%+ smaller (use as fallback) |
| Legacy Support | JPEG | 80-85% | Maximum compatibility |
| Graphics/Icons | SVG | N/A | Scalable, smallest file size |
| Transparency | PNG | Lossless | Necessary when alpha needed |

#### Implementation:
```typescript
// Let browser auto-select
const imageUrl = getOptimizedImageUrl('products/laptop.webp', {
  format: 'auto', // Uses WebP, AVIF, or JPEG based on browser
  quality: 80,
});
```

### 2. Responsive Image Sizing

#### Guidelines:
- **Mobile (< 768px)**: 640px max width
- **Tablet (768-1024px)**: 1024px max width
- **Desktop (> 1024px)**: 1920px max width

#### Example:
```typescript
<CdnImage
  src="products/laptop-001.webp"
  alt="Premium laptop with specifications"
  type="product"
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
  width={800}
  height={600}
  quality={80}
/>
```

### 3. Caching Strategy

#### Browser Cache:
```
Static Assets (icons, logos):   1 year (365 days)
Product Images:                 30 days
Hero/Banner Images:             7 days (frequently updated)
User-Uploaded Content:          1 day
```

#### Cloudflare Edge Cache:
1. Dashboard → Caching → Cache Rules
2. Create Rules:
   ```
   Path: /products/* 
   → Cache Level: Cache Everything
   → Edge TTL: 30 days
   → Browser TTL: 30 days
   ```

### 4. Lazy Loading

#### Automatic with Next.js Image:
```typescript
// Lazy loading enabled by default
<CdnImage
  src="products/laptop-001.webp"
  priority={false} // Set true only for LCP images
/>
```

#### Optimize LCP (Largest Contentful Paint):
- Only set `priority={true}` for above-the-fold images
- Typically hero images and products on first page load

### 5. Image Dimensions & Aspect Ratios

#### Recommended Sizes:

| Component | Width | Height | Aspect | Format |
|-----------|-------|--------|--------|--------|
| Hero Banner | 1920 | 600 | 16:5 | WebP 75% |
| Product Main | 800 | 800 | 1:1 | WebP 80% |
| Product Thumbnail | 200 | 200 | 1:1 | WebP 80% |
| Category Banner | 600 | 400 | 3:2 | WebP 75% |
| Review Avatar | 64 | 64 | 1:1 | WebP 85% |
| Icon | 24-48 | 24-48 | 1:1 | SVG |

### 6. Blur Placeholder (LQIP)

#### Benefits:
- Reduces Cumulative Layout Shift (CLS)
- Improves perceived performance
- Better user experience during load

#### Implementation:
```typescript
<CdnImage
  src="products/laptop-001.webp"
  showPlaceholder={true}
  // Automatically generates blur placeholder
/>
```

---

## SEO Best Practices

### 1. Alt Text Strategy

#### Guidelines:
- **Descriptive**: Include product name, key features
- **Specific**: Not just "product image"
- **Concise**: 100-125 characters max

#### Examples:
```typescript
// ❌ Bad
alt="image"
alt="product"

// ✅ Good
alt="Premium laptop with 16GB RAM and 512GB SSD storage"
alt="Nike Air Jordan black sneakers - size 10"
alt="Blue ceramic dinner plate with embossed pattern"
```

### 2. Filename Strategy (SEO-Friendly)

#### Format:
```
{type}-{product-name}-{variant}-{version}.{format}

Examples:
product-wireless-earbuds-black-001.webp
hero-summer-sale-2024-en.webp
category-electronics-banner.webp
icon-star-rating.svg
```

#### Naming Tips:
- Use hyphens (not underscores) for URL-friendly names
- Include product-specific keywords
- Versioning helps with cache invalidation
- Language suffix for multi-language sites

### 3. Image Metadata

#### Include in Upload:
```typescript
await r2Service.uploadFile(buffer, filename, {
  metadata: {
    'product-id': '12345',
    'category': 'electronics',
    'language': 'en',
    'seo-title': 'Premium Wireless Earbuds',
    'seo-description': 'High-quality audio with ANC',
  },
});
```

### 4. Structured Data

#### Add to Page (HTML/Schema):
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "image": [
    "https://cdn.yourdomain.com/products/laptop-001.webp",
    "https://cdn.yourdomain.com/products/laptop-001-alt1.webp"
  ],
  "name": "Premium Laptop",
  "description": "High-performance laptop with latest specs"
}
</script>
```

---

## Security Best Practices

### 1. Access Control

#### Bucket Policies:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::ecommerce-images/products/*"
    }
  ]
}
```

### 2. CORS Configuration

```json
[{
  "AllowedOrigins": ["https://yourdomain.com"],
  "AllowedMethods": ["GET"],
  "AllowedHeaders": ["*"],
  "MaxAgeSeconds": 86400
}]
```

### 3. Signed URLs (Private Content)

```typescript
// For protected/private content
const signedUrl = generateSignedUrl(imageKey, expirySeconds);
// URL expires after specified time
```

### 4. API Token Security

- ✅ Store in `.env.local` (never in git)
- ✅ Use minimal permissions (read-only where possible)
- ✅ Rotate tokens quarterly
- ✅ Use service account tokens (not personal)
- ✅ Enable rate limiting on upload endpoints

---

## Monitoring & Analytics

### 1. Cloudflare Dashboard Metrics

Track in **Analytics & Logs**:
- Total requests
- Cache hit ratio
- Bandwidth usage
- Error rates
- Geographic distribution

### 2. Performance Metrics (Web Vitals)

```typescript
// Add to layout.tsx
import { useReportWebVitals } from 'next/web-vitals';

useReportWebVitals((metric) => {
  // Track LCP, FID, CLS, etc.
  console.log(metric);
  
  // Send to analytics
  analytics.track('web-vital', metric);
});
```

### 3. Image-Specific Metrics

Track:
- Total images served
- Average image size
- Format distribution (WebP vs JPEG)
- CDN hit rate
- Load time by region

---

## Troubleshooting

### Issue: Images Not Loading

**Check:**
1. CORS settings in R2 bucket
2. API token permissions
3. Custom domain DNS configuration
4. Image file exists in bucket

**Solution:**
```bash
# Test direct R2 URL
curl -I https://bucket.r2.cloudflarestorage.com/products/image.webp

# Test custom domain
curl -I https://cdn.yourdomain.com/products/image.webp

# Check DNS
nslookup cdn.yourdomain.com
```

### Issue: Slow Image Loading

**Check:**
1. Image file size (optimize further)
2. Cloudflare cache settings expired
3. Image quality setting too high
4. Network latency

**Solution:**
```typescript
// Reduce quality further
getOptimizedImageUrl(path, { quality: 75 }); // 75 instead of 80

// Verify cache headers
curl -I url | grep -i cache-control
```

### Issue: High Bandwidth Usage

**Causes:**
- Unoptimized images (reduce quality)
- Missing cache headers
- Inefficient lazy loading

**Solution:**
- ✅ Implement caching properly
- ✅ Use WebP instead of JPEG
- ✅ Reduce dimensions for thumbnails
- ✅ Enable Cloudflare compression

---

## Migration Checklist

- [ ] Set up Cloudflare R2 bucket
- [ ] Create API tokens with appropriate permissions
- [ ] Update `.env.local` with credentials
- [ ] Install dependencies (`sharp`, `@aws-sdk/client-s3`)
- [ ] Test upload service locally
- [ ] Configure cache rules in Cloudflare
- [ ] Set up custom domain (optional but recommended)
- [ ] Enable CORS
- [ ] Update `next.config.js` remotePatterns
- [ ] Replace local image paths with CDN URLs
- [ ] Test image loading in all browsers
- [ ] Run Lighthouse audit
- [ ] Set up monitoring/analytics
- [ ] Document for team

---

## Example: Full Integration

### Backend Upload Endpoint:
```typescript
const result = await r2Service.uploadFile(buffer, filename, {
  folder: 'products',
  metadata: { productId: '12345' },
});
```

### Frontend Display:
```typescript
<CdnImage
  src="products/product-001.webp"
  alt="Premium product with features"
  type="product"
  quality={80}
  priority={false}
  sizes="(max-width: 640px) 100vw, 50vw"
/>
```

### Expected Output:
- ✅ Image served from CDN (fast)
- ✅ Auto-formatted (WebP/AVIF)
- ✅ Responsive sizes
- ✅ Lazy loaded
- ✅ Cached globally
- ✅ SEO optimized

---

## Resources

- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [Cloudflare Images Documentation](https://developers.cloudflare.com/images/)
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Web Vitals Guide](https://web.dev/vitals/)
- [WebP Format Guide](https://developers.google.com/speed/webp)
- [Image Optimization Guide](https://web.dev/optimize-images/)

